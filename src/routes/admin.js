const express = require('express');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const { q, json, allSettings, setSetting, uniqueSlug, slugify, adjustStock } = require('../db');
const { STATUSES, PAY_LABEL, getOrder, markPaid, returnStock } = require('../orders');
const analytics = require('../analytics');
const chat = require('../chat');
const { trackingUrl, CARRIERS } = require('../pricing');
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
    q('SELECT id, name, stock FROM products WHERE active=1 AND stock <= COALESCE(low_stock, ?) ORDER BY stock', [(await allSettings()).inventory.lowDefault]),
    q("SELECT COUNT(*) n FROM orders WHERE status IN ('Paid','Packed','Cash on delivery')"),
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
  res.json({ ...o, items: found.items, payment_label: PAY_LABEL[o.payment_method], tracking_url: trackingUrl(o.carrier, o.tracking_number), statuses: STATUSES, carriers: CARRIERS });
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
  if (tracking && !o.tracking_number && ['Paid', 'Packed', 'Cash on delivery'].includes(status)) status = 'Shipped';
  // A cash-on-delivery order counts as paid once it is delivered.
  if (o.payment_method === 'cod' && status === 'Delivered' && o.payment_status !== 'paid') await markPaid(no, 'cod:' + req.admin.email, base);

  if (status === 'Paid' && o.payment_status !== 'paid') await markPaid(no, b.payment_ref ? str(b.payment_ref, 120) : 'manual:' + req.admin.email, base);
  await q(`UPDATE orders SET status=?, tracking_number=?, carrier=?, notes=?, shipped_at=IF(?='Shipped' AND shipped_at IS NULL, NOW(), shipped_at),
    payment_status=IF(?='Refunded','refunded',payment_status) WHERE order_no=?`,
  [status, tracking, carrier, b.notes !== undefined ? str(b.notes, 2000) : o.notes, status, status, no]);

  if (['Cancelled', 'Refunded'].includes(status) && !['Cancelled', 'Refunded'].includes(o.status)) await returnStock(no, req.admin.email);
  let emailed = false;
  if (b.notify && status === 'Shipped' && tracking) emailed = await mail.shipped(base, { ...o, status, tracking_number: tracking, carrier });
  res.json({ ok: true, status, emailed });
});

/* products */
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
const intOrNull = v => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Math.max(0, parseInt(v, 10)));
const productIn = b => {
  const sizes = Array.isArray(b.sizes) ? b.sizes.filter(s => s && str(s[0], 40) && Number(s[1]) >= 0).map(s => [str(s[0], 40), Math.round(num(s[1]) * 100) / 100]).slice(0, 12) : [];
  const images = (Array.isArray(b.images) ? b.images : []).map(u => str(u, 500)).filter(u => /^(\/uploads\/|https:\/\/)/.test(u)).slice(0, 8);
  return {
    name: str(b.name), category: str(b.category, 40) || 'food', pet: ['dog', 'cat', 'both'].includes(b.pet) ? b.pet : 'both',
    description: str(b.description, 5000), features: JSON.stringify((Array.isArray(b.features) ? b.features : []).map(f => str(f, 200)).filter(Boolean).slice(0, 12)),
    sizes: sizes.length ? JSON.stringify(sizes) : null, price: sizes.length ? sizes[0][1] : Math.max(0, num(b.price)),
    compare_at: num(b.compare_at) > 0 ? num(b.compare_at) : null, stock: Math.max(0, parseInt(b.stock, 10) || 0),
    tag: str(b.tag, 40) || null, art: str(b.art, 20) || 'bag', color1: hex(b.color1, '#0e4f54'), color2: hex(b.color2, '#ffc845'),
    image_url: str(b.image_url, 500) || null, images: JSON.stringify(images),
    active: b.active === false || b.active === 0 ? 0 : 1, sort_order: parseInt(b.sort_order, 10) || 0,
    sku: str(b.sku, 60) || null, barcode: str(b.barcode, 60) || null, brand: str(b.brand, 80) || null,
    weight_g: intOrNull(b.weight_g), cost: num(b.cost) > 0 ? num(b.cost) : null, low_stock: intOrNull(b.low_stock),
    meta_title: str(b.meta_title, 160) || null, meta_description: str(b.meta_description, 320) || null,
    keywords: str(b.keywords, 300) || null, image_alt: str(b.image_alt, 200) || null,
  };
};
const productOut = p => ({ ...p, features: json(p.features, []), sizes: json(p.sizes, null), images: json(p.images, []) });

router.get('/products', async (req, res) => res.json((await q('SELECT * FROM products ORDER BY sort_order, id')).map(productOut)));
router.post('/products', async (req, res) => {
  const p = productIn(req.body || {});
  if (!p.name) return res.status(400).json({ error: 'Name is required' });
  p.slug = await uniqueSlug(str(req.body.slug) || p.name);
  const r = await q('INSERT INTO products SET ?', [p]);
  if (!p.sku) await q("UPDATE products SET sku=CONCAT('TT-', LPAD(id, 4, '0')) WHERE id=?", [r.insertId]);
  if (p.stock) await q('INSERT INTO stock_log (product_id, delta, stock_after, reason, who) VALUES (?,?,?,?,?)', [r.insertId, p.stock, p.stock, 'Opening stock', req.admin.email]);
  res.json({ id: r.insertId, slug: p.slug });
});
router.put('/products/:id', async (req, res) => {
  const id = num(req.params.id), p = productIn(req.body || {});
  if (!p.name) return res.status(400).json({ error: 'Name is required' });
  const [old] = await q('SELECT stock FROM products WHERE id=?', [id]);
  if (!old) return res.status(404).json({ error: 'Not found' });
  p.slug = await uniqueSlug(str(req.body.slug) || p.name, id);
  const newStock = p.stock; delete p.stock;
  await q('UPDATE products SET ? WHERE id=?', [p, id]);
  if (newStock !== old.stock) await adjustStock(id, newStock - old.stock, 'Edited in product form', req.admin.email);
  res.json({ ok: true, slug: p.slug });
});
router.patch('/products/:id', async (req, res) => {
  const id = num(req.params.id), b = req.body || {}, set = {};
  if (b.price !== undefined) set.price = Math.max(0, num(b.price));
  if (b.active !== undefined) set.active = b.active ? 1 : 0;
  if (b.low_stock !== undefined) set.low_stock = intOrNull(b.low_stock);
  if (Object.keys(set).length) await q('UPDATE products SET ? WHERE id=?', [set, id]);
  if (b.stock !== undefined) {
    const [p] = await q('SELECT stock FROM products WHERE id=?', [id]);
    if (p) await adjustStock(id, Math.max(0, parseInt(b.stock, 10) || 0) - p.stock, str(b.reason, 160) || 'Stock count', req.admin.email);
  } else if (!Object.keys(set).length) return res.status(400).json({ error: 'Nothing to change' });
  res.json({ ok: true });
});
router.delete('/products/:id', async (req, res) => {
  await q('DELETE FROM products WHERE id=?', [num(req.params.id)]);
  res.json({ ok: true });
});
router.post('/products/bulk', async (req, res) => {
  const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).map(Number).filter(Boolean).slice(0, 500);
  if (!ids.length) return res.status(400).json({ error: 'Select at least one product' });
  const a = str(req.body.action, 20), v = req.body.value;
  if (a === 'show' || a === 'hide') await q('UPDATE products SET active=? WHERE id IN (?)', [a === 'show' ? 1 : 0, ids]);
  else if (a === 'category') await q('UPDATE products SET category=? WHERE id IN (?)', [str(v, 40), ids]);
  else if (a === 'tag') await q('UPDATE products SET tag=? WHERE id IN (?)', [str(v, 40) || null, ids]);
  else if (a === 'price') {
    const pct = num(v);
    if (!pct || pct < -90 || pct > 300) return res.status(400).json({ error: 'Enter a percent between -90 and 300' });
    for (const p of await q('SELECT id, price, sizes FROM products WHERE id IN (?)', [ids])) {
      const f = x => Math.round(x * (1 + pct / 100) * 100) / 100, sz = json(p.sizes, null);
      await q('UPDATE products SET price=?, sizes=? WHERE id=?', [f(p.price), sz ? JSON.stringify(sz.map(z => [z[0], f(z[1])])) : null, p.id]);
    }
  } else if (a === 'delete') await q('DELETE FROM products WHERE id IN (?)', [ids]);
  else return res.status(400).json({ error: 'Unknown action' });
  res.json({ ok: true, count: ids.length });
});
router.get('/seo-check', async (req, res) => {
  // Quick SEO health list for the admin: what each product is missing.
  const rows = await q('SELECT id, name, slug, description, meta_title, meta_description, image_url, image_alt, keywords FROM products WHERE active=1 ORDER BY sort_order, id');
  res.json(rows.map(p => {
    const issues = [];
    const title = p.meta_title || p.name, desc = p.meta_description || p.description || '';
    if (title.length > 60) issues.push('Title over 60 characters');
    if (!p.meta_description) issues.push('No meta description (uses the product description)');
    else if (p.meta_description.length < 70 || p.meta_description.length > 160) issues.push('Meta description should be 70–160 characters');
    if ((p.description || '').length < 120) issues.push('Description is short (under 120 characters)');
    if (!p.image_url) issues.push('No photo (uses the illustration)');
    else if (!p.image_alt) issues.push('Photo has no alt text');
    if (!p.keywords) issues.push('No focus keywords');
    return { id: p.id, name: p.name, slug: p.slug, score: Math.max(0, 100 - issues.length * 17), issues };
  }));
});

/* inventory */
router.get('/inventory', async (req, res) => {
  const s = await allSettings();
  const rows = await q(`SELECT p.id, p.name, p.sku, p.barcode, p.category, p.stock, p.low_stock, p.cost, p.price, p.active, p.image_url, p.art, p.color1, p.color2,
    COALESCE((SELECT SUM(i.qty) FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.product_id=p.id AND o.payment_status='paid' AND o.created_at >= NOW() - INTERVAL 30 DAY),0) sold30
    FROM products p ORDER BY p.sort_order, p.id`);
  const low = s.inventory.lowDefault;
  const out = rows.map(r => {
    const th = r.low_stock ?? low, perDay = r.sold30 / 30;
    return { ...r, threshold: th, status: r.stock <= 0 ? 'out' : r.stock <= th ? 'low' : 'ok', daysLeft: perDay > 0 ? Math.floor(r.stock / perDay) : null };
  });
  res.json({
    rows: out, lowDefault: low,
    totals: { units: out.reduce((a, r) => a + r.stock, 0), retail: out.reduce((a, r) => a + r.stock * r.price, 0), cost: out.reduce((a, r) => a + r.stock * (r.cost || 0), 0),
      out: out.filter(r => r.status === 'out').length, low: out.filter(r => r.status === 'low').length },
  });
});
router.get('/inventory/:id/log', async (req, res) => res.json(await q('SELECT delta, stock_after, reason, who, created_at FROM stock_log WHERE product_id=? ORDER BY id DESC LIMIT 100', [num(req.params.id)])));
router.post('/inventory/:id/adjust', async (req, res) => {
  const delta = parseInt(req.body.delta, 10);
  if (!delta || Math.abs(delta) > 100000) return res.status(400).json({ error: 'Enter a number to add or remove' });
  await adjustStock(num(req.params.id), delta, str(req.body.reason, 160) || (delta > 0 ? 'Stock received' : 'Stock removed'), req.admin.email);
  const [p] = await q('SELECT stock FROM products WHERE id=?', [num(req.params.id)]);
  res.json({ ok: true, stock: p ? p.stock : 0 });
});

/* exports */
const csv = rows => {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const cell = v => { const t = v instanceof Date ? v.toISOString() : String(v ?? ''); return /[",\n]/.test(t) || /^[=+\-@]/.test(t) ? `"${(/^[=+\-@]/.test(t) ? "'" : '') + t.replace(/"/g, '""')}"` : t; };
  return [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n');
};
router.get('/export/:what.csv', async (req, res) => {
  const w = req.params.what;
  const sql = {
    orders: "SELECT order_no, created_at, status, payment_method, payment_status, email, first_name, last_name, phone, address1, address2, city, province, postal, country, subtotal, discount, discount_code, shipping, tax, total, shipping_method, carrier, tracking_number FROM orders ORDER BY id DESC",
    products: 'SELECT id, sku, barcode, name, slug, category, pet, price, compare_at, cost, stock, low_stock, active, brand, weight_g, meta_title, meta_description FROM products ORDER BY sort_order, id',
    customers: "SELECT email, MAX(CONCAT(first_name,' ',last_name)) name, MAX(phone) phone, MAX(city) city, MAX(province) province, COUNT(*) orders, SUM(IF(payment_status='paid', total, 0)) spent, MAX(created_at) last_order FROM orders GROUP BY email ORDER BY spent DESC",
    subscribers: 'SELECT email, created_at FROM subscribers ORDER BY id DESC',
    stock: 'SELECT l.created_at, p.sku, p.name, l.delta, l.stock_after, l.reason, l.who FROM stock_log l JOIN products p ON p.id=l.product_id ORDER BY l.id DESC LIMIT 5000',
  }[w];
  if (!sql) return res.status(404).json({ error: 'Unknown export' });
  res.set('Content-Disposition', `attachment; filename="tailtrail-${w}-${new Date().toISOString().slice(0, 10)}.csv"`).type('text/csv').send(csv(await q(sql)));
});

/* analytics */
router.get('/analytics', async (req, res) => res.json(await analytics.report(parseInt(req.query.days, 10) || 30)));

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
      email: mail.enabled(), appUrl: baseUrl(req), ai: chat.aiReady(),
      carrierKeys: Object.fromEntries(Object.entries(config.carrierKeys).map(([k, v]) => [k, Object.values(v || {}).some(Boolean)])),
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
    const f = ['name', 'email', 'phone', 'address', 'trademark', 'application', 'registered', 'announcement', 'tagline', 'infoEmail', 'salesEmail', 'supportEmail', 'whatsapp', 'hours', 'instagram', 'facebook', 'tiktok', 'youtube', 'x'];
    const v = Object.fromEntries(f.map(x => [x, str(b[x], 300)]));
    for (const x of ['instagram', 'facebook', 'tiktok', 'youtube', 'x']) if (v[x] && !/^https:\/\//.test(v[x])) return res.status(400).json({ error: `The ${x} link must start with https://` });
    await setSetting('store', v);
  } else if (k === 'payments') {
    await setSetting('payments', { card: !!b.card, paypal: !!b.paypal, etransfer: !!b.etransfer, etransferEmail: str(b.etransferEmail, 190), etransferNote: str(b.etransferNote, 500),
      cod: !!b.cod, codUS: !!b.codUS, codFee: Math.max(0, Math.min(100, num(b.codFee))), codNote: str(b.codNote, 400) });
  } else if (k === 'seo') {
    const v = Object.fromEntries(['homeTitle', 'homeDescription', 'ogImage', 'googleVerify', 'bingVerify'].map(x => [x, str(b[x], 320)]));
    v.gaId = /^G-[A-Z0-9]{4,20}$/i.test(str(b.gaId, 30)) ? str(b.gaId, 30).toUpperCase() : '';
    v.pixelId = /^\d{6,20}$/.test(str(b.pixelId, 30)) ? str(b.pixelId, 30) : '';
    if (str(b.gaId) && !v.gaId) return res.status(400).json({ error: 'Google Analytics ID looks like G-XXXXXXXXXX' });
    if (str(b.pixelId) && !v.pixelId) return res.status(400).json({ error: 'Meta Pixel ID is a number' });
    await setSetting('seo', v);
  } else if (k === 'inventory') {
    await setSetting('inventory', { lowDefault: Math.max(0, parseInt(b.lowDefault, 10) || 0), hideOutOfStock: !!b.hideOutOfStock, showLowBadge: !!b.showLowBadge });
  } else if (k === 'chat') {
    await setSetting('chat', { on: !!b.on, ai: !!b.ai, whatsappButton: !!b.whatsappButton, botName: str(b.botName, 40) || 'Trail Buddy', greeting: str(b.greeting, 300) });
  } else if (k === 'categories') {
    const seen = new Set();
    const list = (Array.isArray(b.list) ? b.list : []).map(c => ({ k: slugify(str(c.k, 30) || str(c.name, 30)).slice(0, 30), name: str(c.name, 60), icon: str(c.icon, 20) || 'paw', on: !!c.on, blurb: str(c.blurb, 200) }))
      .filter(c => c.name && c.k && !seen.has(c.k) && seen.add(c.k)).slice(0, 40);
    if (!list.length) return res.status(400).json({ error: 'Keep at least one category' });
    await setSetting('categories', list);
  } else if (k === 'carriers') {
    const list = (Array.isArray(b.list) ? b.list : []).filter(c => CARRIERS[c.id]).map(c => ({ id: c.id, name: CARRIERS[c.id], on: !!c.on }));
    await setSetting('carriers', list);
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
  anthropicKey: ['ANTHROPIC_API_KEY', true],
};
const mask = v => (!v ? '' : (v.match(/^(sk_live_|sk_test_|rk_live_|rk_test_|whsec_)/)?.[0] || '') + '••••••' + (v.length >= 16 ? v.slice(-4) : ''));
const current = () => ({
  stripeSecret: config.stripe.secret, stripeWebhookSecret: config.stripe.webhookSecret, paypalClientId: config.paypal.clientId,
  paypalSecret: config.paypal.secret, paypalMode: config.paypal.mode, smtpHost: config.smtp.host, smtpPort: String(config.smtp.port),
  smtpUser: config.smtp.user, smtpPassword: config.smtp.password, mailFrom: config.smtp.from, notifyEmail: config.notifyEmail, appUrl: config.appUrl,
  anthropicKey: config.anthropicKey,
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
  if (patch.anthropicKey && !patch.anthropicKey.startsWith('sk-ant-')) return res.status(400).json({ error: 'The Anthropic API key starts with sk-ant-' });
  if (patch.appUrl) patch.appUrl = patch.appUrl.replace(/\/+$/, '');
  if (patch.appUrl && !/^https?:\/\/[^\s/]+$/.test(patch.appUrl)) return res.status(400).json({ error: 'Website address looks like https://tailtrail.co' });
  config.saveLocal(patch);
  res.json({ ok: true });
});

/* carrier account keys: saved privately, shown masked, blank keeps the saved value */
const CARRIER_FIELDS = {
  canadapost: [['user', 'API username', 0], ['password', 'API password', 1], ['customer', 'Customer number', 0], ['contract', 'Contract ID (optional)', 0]],
  purolator: [['key', 'Production key', 0], ['password', 'Key password', 1], ['account', 'Billing account', 0]],
  ups: [['clientId', 'Client ID', 0], ['clientSecret', 'Client secret', 1], ['account', 'Shipper number', 0]],
  fedex: [['apiKey', 'API key', 0], ['secret', 'Secret key', 1], ['account', 'Account number', 0]],
  canpar: [['user', 'User ID', 0], ['password', 'Password', 1], ['account', 'Shipper number', 0]],
  dhl: [['apiKey', 'API key', 0], ['secret', 'API secret', 1], ['account', 'Account number', 0]],
  intelcom: [['apiKey', 'API key', 1], ['account', 'Account ID', 0]],
  usps: [['clientId', 'Consumer key', 0], ['clientSecret', 'Consumer secret', 1]],
};
router.get('/carrier-keys', (req, res) => {
  const saved = config.carrierKeys;
  res.json(Object.fromEntries(Object.entries(CARRIER_FIELDS).map(([c, fields]) => [c, {
    name: CARRIERS[c], fields: fields.map(([k, label, secret]) => {
      const v = (saved[c] || {})[k] || '';
      return { k, label, secret: !!secret, value: secret ? '' : v, masked: secret ? mask(v) : '', set: !!v };
    }),
  }])));
});
router.put('/carrier-keys', (req, res) => {
  const b = req.body || {}, next = { ...config.carrierKeys };
  for (const [c, fields] of Object.entries(CARRIER_FIELDS)) {
    if (!b[c]) continue;
    const cur = { ...(next[c] || {}) };
    for (const [k, , secret] of fields) {
      if (!(k in b[c])) continue;
      const v = str(b[c][k], 300);
      if (secret && !v) continue;
      if (v) cur[k] = v; else delete cur[k];
    }
    next[c] = cur;
  }
  config.saveLocal({ carrierKeys: next });
  res.json({ ok: true });
});

router.post('/keys/test-email', async (req, res) => {
  if (!mail.enabled()) return res.status(400).json({ error: 'Save the email settings first' });
  const ok = await mail.sendTest(req.admin.email);
  res.status(ok ? 200 : 502).json(ok ? { ok: true } : { error: 'Could not send. Check the email host, user and password.' });
});

module.exports = router;
