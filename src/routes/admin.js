const express = require('express');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const { q, json, allSettings, setSetting } = require('../db');
const { STATUSES, PAY_LABEL, getOrder, markPaid } = require('../orders');
const { trackingUrl } = require('../pricing');
const pay = require('../payments');
const mail = require('../mail');
const config = require('../config');

const router = express.Router();
const COOKIE = 'tt_admin';
const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const baseUrl = req => config.appUrl || `${req.protocol}://${req.get('host')}`;

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in 15 minutes.' } });

router.post('/login', loginLimit, async (req, res) => {
  const [a] = await q('SELECT * FROM admins WHERE email=?', [str(req.body.email, 190).toLowerCase()]);
  if (!a || !(await bcrypt.compare(String(req.body.password || ''), a.password_hash))) return res.status(401).json({ error: 'Wrong email or password' });
  await q('UPDATE admins SET last_login_at=NOW() WHERE id=?', [a.id]);
  const token = jwt.sign({ id: a.id }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: 7 * 864e5, path: '/' });
  res.json({ email: a.email, name: a.name });
});

router.post('/logout', (req, res) => { res.clearCookie(COOKIE, { path: '/' }); res.json({ ok: true }); });

// Everything below needs a signed-in admin.
router.use(async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.cookies[COOKIE] || '', config.jwtSecret);
    const [a] = await q('SELECT id, email, name FROM admins WHERE id=?', [id]);
    if (!a) throw new Error('gone');
    req.admin = a;
    next();
  } catch { res.status(401).json({ error: 'Please sign in' }); }
});

router.get('/me', (req, res) => res.json(req.admin));

router.post('/password', async (req, res) => {
  const [a] = await q('SELECT password_hash FROM admins WHERE id=?', [req.admin.id]);
  if (!(await bcrypt.compare(String(req.body.current || ''), a.password_hash))) return res.status(400).json({ error: 'Current password is wrong' });
  const pw = String(req.body.next || '');
  if (pw.length < 10) return res.status(400).json({ error: 'Use at least 10 characters' });
  await q('UPDATE admins SET password_hash=? WHERE id=?', [await bcrypt.hash(pw, 12), req.admin.id]);
  res.json({ ok: true });
});

router.post('/admins', async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase(), pw = String(req.body.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || pw.length < 10) return res.status(400).json({ error: 'Valid email and a password of 10+ characters needed' });
  await q('INSERT INTO admins (email, name, password_hash) VALUES (?,?,?)', [email, str(req.body.name, 120), await bcrypt.hash(pw, 12)]);
  res.json({ ok: true });
});
router.get('/admins', async (req, res) => res.json(await q('SELECT id, email, name, created_at, last_login_at FROM admins ORDER BY id')));

/* dashboard */
router.get('/stats', async (req, res) => {
  const paid = "payment_status='paid' AND status NOT IN ('Refunded','Cancelled')";
  const [[k], days, statuses, recent, low, [toShip]] = await Promise.all([
    q(`SELECT COALESCE(SUM(total),0) revenue, COUNT(*) orders FROM orders WHERE ${paid} AND created_at >= NOW() - INTERVAL 30 DAY`),
    q(`SELECT DATE(created_at) d, SUM(total) revenue, COUNT(*) orders FROM orders WHERE ${paid} AND created_at >= CURDATE() - INTERVAL 13 DAY GROUP BY DATE(created_at)`),
    q('SELECT status, COUNT(*) n FROM orders GROUP BY status'),
    q('SELECT order_no, created_at, first_name, last_name, city, province, total, status, payment_method FROM orders ORDER BY id DESC LIMIT 8'),
    q('SELECT id, name, stock FROM products WHERE active=1 AND stock < 10 ORDER BY stock'),
    q("SELECT COUNT(*) n FROM orders WHERE status IN ('Paid','Packed')"),
  ]);
  res.json({ revenue: k.revenue, orders: k.orders, aov: k.orders ? k.revenue / k.orders : 0, toShip: toShip.n, days, statuses, recent, low });
});

/* orders */
router.get('/orders', async (req, res) => {
  const where = [], args = [];
  const s = str(req.query.q, 100);
  if (s) { where.push('(order_no LIKE ? OR email LIKE ? OR CONCAT(first_name," ",last_name) LIKE ? OR city LIKE ?)'); args.push(...Array(4).fill(`%${s}%`)); }
  if (req.query.status && req.query.status !== 'all') { where.push('status=?'); args.push(str(req.query.status, 30)); }
  const page = Math.max(1, parseInt(req.query.page, 10) || 1), per = 25;
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const [[{ n }], rows] = await Promise.all([
    q(`SELECT COUNT(*) n FROM orders ${w}`, args),
    q(`SELECT o.order_no, o.created_at, o.first_name, o.last_name, o.email, o.city, o.province, o.country, o.total, o.status, o.payment_status, o.payment_method, o.shipping_method, o.tracking_number,
       (SELECT SUM(qty) FROM order_items WHERE order_id=o.id) items FROM orders o ${w} ORDER BY o.id DESC LIMIT ? OFFSET ?`, [...args, per, (page - 1) * per]),
  ]);
  res.json({ total: n, page, pages: Math.max(1, Math.ceil(n / per)), rows: rows.map(r => ({ ...r, payment_label: PAY_LABEL[r.payment_method] })), statuses: STATUSES });
});

router.get('/orders/:no', async (req, res) => {
  const found = await getOrder(str(req.params.no, 20));
  if (!found) return res.status(404).json({ error: 'Not found' });
  const { access_key, ...o } = found.order;
  res.json({ ...o, items: found.items, payment_label: PAY_LABEL[o.payment_method], tracking_url: trackingUrl(o.carrier, o.tracking_number), statuses: STATUSES });
});

router.patch('/orders/:no', async (req, res) => {
  const no = str(req.params.no, 20);
  const found = await getOrder(no);
  if (!found) return res.status(404).json({ error: 'Not found' });
  const o = found.order, b = req.body || {};
  const base = baseUrl(req);
  let status = b.status && STATUSES.includes(b.status) ? b.status : o.status;
  const tracking = b.tracking_number !== undefined ? str(b.tracking_number, 80) : o.tracking_number;
  const carrier = b.carrier !== undefined ? str(b.carrier, 20) : o.carrier;
  if (tracking && !o.tracking_number && ['Paid', 'Packed'].includes(status)) status = 'Shipped';

  if (status === 'Paid' && o.payment_status !== 'paid') await markPaid(no, b.payment_ref ? str(b.payment_ref, 120) : 'manual:' + req.admin.email, base);
  await q(`UPDATE orders SET status=?, tracking_number=?, carrier=?, notes=?, shipped_at=IF(?='Shipped' AND shipped_at IS NULL, NOW(), shipped_at),
    payment_status=IF(?='Refunded','refunded',payment_status) WHERE order_no=?`,
  [status, tracking, carrier, b.notes !== undefined ? str(b.notes, 2000) : o.notes, status, status, no]);

  let emailed = false;
  if (b.notify && status === 'Shipped' && tracking) emailed = await mail.shipped(base, { ...o, status, tracking_number: tracking, carrier });
  res.json({ ok: true, status, emailed });
});

/* products */
const productIn = b => {
  const sizes = Array.isArray(b.sizes) ? b.sizes.filter(s => s && str(s[0], 40) && Number(s[1]) >= 0).map(s => [str(s[0], 40), Math.round(num(s[1]) * 100) / 100]).slice(0, 12) : [];
  return {
    name: str(b.name), category: str(b.category, 40) || 'food', pet: ['dog', 'cat', 'both'].includes(b.pet) ? b.pet : 'both',
    description: str(b.description, 5000), features: JSON.stringify((Array.isArray(b.features) ? b.features : []).map(f => str(f, 200)).filter(Boolean).slice(0, 12)),
    sizes: sizes.length ? JSON.stringify(sizes) : null, price: sizes.length ? sizes[0][1] : Math.max(0, num(b.price)),
    compare_at: num(b.compare_at) > 0 ? num(b.compare_at) : null, stock: Math.max(0, parseInt(b.stock, 10) || 0),
    tag: str(b.tag, 40) || null, art: str(b.art, 20) || 'bag', color1: /^#[0-9a-f]{6}$/i.test(b.color1) ? b.color1 : '#0e4f54',
    color2: /^#[0-9a-f]{6}$/i.test(b.color2) ? b.color2 : '#ffc845', image_url: str(b.image_url, 500) || null,
    active: b.active === false || b.active === 0 ? 0 : 1, sort_order: parseInt(b.sort_order, 10) || 0,
  };
};
const productOut = p => ({ ...p, features: json(p.features, []), sizes: json(p.sizes, null) });

router.get('/products', async (req, res) => res.json((await q('SELECT * FROM products ORDER BY sort_order, id')).map(productOut)));
router.post('/products', async (req, res) => {
  const p = productIn(req.body || {});
  if (!p.name) return res.status(400).json({ error: 'Name is required' });
  const r = await q('INSERT INTO products SET ?', [p]);
  res.json({ id: r.insertId });
});
router.put('/products/:id', async (req, res) => {
  const p = productIn(req.body || {});
  if (!p.name) return res.status(400).json({ error: 'Name is required' });
  await q('UPDATE products SET ? WHERE id=?', [p, num(req.params.id)]);
  res.json({ ok: true });
});
router.patch('/products/:id', async (req, res) => {
  const b = req.body || {}, set = {};
  if (b.stock !== undefined) set.stock = Math.max(0, parseInt(b.stock, 10) || 0);
  if (b.price !== undefined) set.price = Math.max(0, num(b.price));
  if (b.active !== undefined) set.active = b.active ? 1 : 0;
  if (!Object.keys(set).length) return res.status(400).json({ error: 'Nothing to change' });
  await q('UPDATE products SET ? WHERE id=?', [set, num(req.params.id)]);
  res.json({ ok: true });
});
router.delete('/products/:id', async (req, res) => {
  await q('DELETE FROM products WHERE id=?', [num(req.params.id)]);
  res.json({ ok: true });
});

const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (req, f, cb) => cb(null, Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex') + (path.extname(f.originalname).toLowerCase().match(/^\.(jpe?g|png|webp|gif)$/) ? path.extname(f.originalname).toLowerCase() : '.jpg')),
  }),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, f, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(f.mimetype)),
});
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a JPG, PNG, WebP or GIF under 4 MB' });
  res.json({ url: '/uploads/' + req.file.filename });
});

/* customers & subscribers */
router.get('/customers', async (req, res) => res.json(await q(`SELECT email, MAX(CONCAT(first_name,' ',last_name)) name, MAX(city) city, MAX(province) province, COUNT(*) orders,
  SUM(IF(payment_status='paid', total, 0)) spent, MAX(created_at) last_order FROM orders GROUP BY email ORDER BY last_order DESC LIMIT 500`)));
router.get('/subscribers', async (req, res) => res.json(await q('SELECT email, created_at FROM subscribers ORDER BY id DESC')));

/* discounts */
router.get('/discounts', async (req, res) => res.json(await q('SELECT * FROM discount_codes ORDER BY id DESC')));
router.post('/discounts', async (req, res) => {
  const code = str(req.body.code, 40).toUpperCase().replace(/[^A-Z0-9_-]/g, ''), pct = num(req.body.percent);
  if (!code || pct <= 0 || pct > 100) return res.status(400).json({ error: 'Enter a code and a percent between 1 and 100' });
  await q('INSERT INTO discount_codes (code, percent) VALUES (?,?) ON DUPLICATE KEY UPDATE percent=VALUES(percent), active=1', [code, pct]);
  res.json({ ok: true });
});
router.patch('/discounts/:id', async (req, res) => { await q('UPDATE discount_codes SET active=? WHERE id=?', [req.body.active ? 1 : 0, num(req.params.id)]); res.json({ ok: true }); });
router.delete('/discounts/:id', async (req, res) => { await q('DELETE FROM discount_codes WHERE id=?', [num(req.params.id)]); res.json({ ok: true }); });

/* settings */
router.get('/settings', async (req, res) => {
  res.json({
    ...(await allSettings()),
    integrations: {
      stripe: pay.stripeReady(), stripeMode: config.stripe.secret.startsWith('sk_live') ? 'live' : config.stripe.secret ? 'test' : '',
      stripeWebhook: !!config.stripe.webhookSecret, paypal: pay.paypalReady(), paypalMode: config.paypal.mode,
      email: mail.enabled(), appUrl: baseUrl(req),
    },
  });
});
router.put('/settings/:key', async (req, res) => {
  const k = req.params.key, b = req.body || {};
  if (k === 'shipping') {
    const methods = (Array.isArray(b.methods) ? b.methods : []).slice(0, 20).map(m => ({
      id: str(m.id, 40) || 'm' + crypto.randomBytes(3).toString('hex'), name: str(m.name, 120), country: m.country === 'US' ? 'US' : 'CA',
      carrier: str(m.carrier, 20), eta: str(m.eta, 80), price: Math.max(0, num(m.price)), free: !!m.free, on: !!m.on,
    })).filter(m => m.name);
    await setSetting('shipping', { freeCA: Math.max(0, num(b.freeCA)), freeUS: Math.max(0, num(b.freeUS)), handlingNote: str(b.handlingNote, 300), methods });
  } else if (k === 'store') {
    const f = ['name', 'email', 'phone', 'address', 'trademark', 'application', 'registered', 'announcement'];
    await setSetting('store', Object.fromEntries(f.map(x => [x, str(b[x], 300)])));
  } else if (k === 'payments') {
    await setSetting('payments', { card: !!b.card, paypal: !!b.paypal, etransfer: !!b.etransfer, etransferEmail: str(b.etransferEmail, 190), etransferNote: str(b.etransferNote, 500) });
  } else return res.status(404).json({ error: 'Unknown setting' });
  res.json({ ok: true });
});

/* API keys (Stripe, PayPal, email). Saved in the private settings file on the server,
   never in the database, and only shown back masked. A blank field keeps the saved value. */
const KEY_FIELDS = {
  stripeSecret: ['STRIPE_SECRET_KEY', true], stripeWebhookSecret: ['STRIPE_WEBHOOK_SECRET', true],
  paypalClientId: ['PAYPAL_CLIENT_ID', false], paypalSecret: ['PAYPAL_CLIENT_SECRET', true], paypalMode: ['PAYPAL_MODE', false],
  smtpHost: ['SMTP_HOST', false], smtpPort: ['SMTP_PORT', false], smtpUser: ['SMTP_USER', false], smtpPassword: ['SMTP_PASSWORD', true],
  mailFrom: ['MAIL_FROM', false], notifyEmail: ['ORDER_NOTIFY_EMAIL', false], appUrl: ['APP_URL', false],
};
const mask = v => (!v ? '' : (v.match(/^(sk_live_|sk_test_|rk_live_|rk_test_|whsec_)/)?.[0] || '') + '••••••' + (v.length >= 16 ? v.slice(-4) : ''));
const current = () => ({
  stripeSecret: config.stripe.secret, stripeWebhookSecret: config.stripe.webhookSecret, paypalClientId: config.paypal.clientId,
  paypalSecret: config.paypal.secret, paypalMode: config.paypal.mode, smtpHost: config.smtp.host, smtpPort: String(config.smtp.port),
  smtpUser: config.smtp.user, smtpPassword: config.smtp.password, mailFrom: config.smtp.from, notifyEmail: config.notifyEmail, appUrl: config.appUrl,
});
router.get('/keys', (req, res) => {
  const cur = current(), out = {};
  for (const [k, [envName, secret]] of Object.entries(KEY_FIELDS)) {
    out[k] = { value: secret ? '' : cur[k], masked: secret ? mask(cur[k]) : '', set: !!cur[k], lockedByEnv: config.fromEnv(envName) };
  }
  res.json(out);
});
router.put('/keys', (req, res) => {
  const b = req.body || {}, patch = {};
  for (const [k, [envName, secret]] of Object.entries(KEY_FIELDS)) {
    if (!(k in b) || config.fromEnv(envName)) continue;
    const v = str(b[k], 300);
    if (secret && !v) { if (b[k + 'Clear']) patch[k] = null; continue; }
    patch[k] = v || null;
  }
  if (patch.paypalMode && !['live', 'sandbox'].includes(patch.paypalMode)) return res.status(400).json({ error: 'PayPal mode must be live or sandbox' });
  if (patch.stripeSecret && !/^(sk|rk)_(test|live)_/.test(patch.stripeSecret)) return res.status(400).json({ error: 'The Stripe secret key starts with sk_live_ or sk_test_' });
  if (patch.stripeWebhookSecret && !patch.stripeWebhookSecret.startsWith('whsec_')) return res.status(400).json({ error: 'The Stripe webhook secret starts with whsec_' });
  if (patch.smtpPort && !/^\d{2,5}$/.test(patch.smtpPort)) return res.status(400).json({ error: 'Email port must be a number, usually 465' });
  if (patch.appUrl) patch.appUrl = patch.appUrl.replace(/\/+$/, '');
  if (patch.appUrl && !/^https?:\/\/[^\s/]+$/.test(patch.appUrl)) return res.status(400).json({ error: 'Website address looks like https://tailtrail.co' });
  config.saveLocal(patch);
  res.json({ ok: true });
});

router.post('/keys/test-email', async (req, res) => {
  if (!mail.enabled()) return res.status(400).json({ error: 'Save the email settings first' });
  const ok = await mail.sendTest(req.admin.email);
  res.status(ok ? 200 : 502).json(ok ? { ok: true } : { error: 'Could not send. Check the email host, user and password.' });
});

module.exports = router;
