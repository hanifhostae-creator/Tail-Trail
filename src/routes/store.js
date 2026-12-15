const express = require('express');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const { q, tx, json, getSetting, allSettings } = require('../db');
const { TAX, US_STATES, totals, shippingOptions, unitPrice } = require('../pricing');
const { getOrder, publicView, markPaid, confirmCod } = require('../orders');
const analytics = require('../analytics');
const chat = require('../chat');
const pay = require('../payments');
const mail = require('../mail');
const config = require('../config');

const router = express.Router();
const baseUrl = req => config.appUrl || `${req.protocol}://${req.get('host')}`;
const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function productOut(p) {
  return {
    id: p.id, n: p.name, cat: p.category, pet: p.pet, d: p.description || '', f: json(p.features, []),
    sz: json(p.sizes, null), p: p.price, was: p.compare_at || null, stock: p.stock, tag: p.tag || null,
    art: p.art, c: [p.color1, p.color2], img: p.image_url || null, imgs: json(p.images, []), alt: p.image_alt || '',
    slug: p.slug, sku: p.sku || '', brand: p.brand || 'Tail Trail', low: p.low_stock, w: p.weight_g || null,
  };
}

// Settings that are safe to show in the browser.
async function publicSettings() {
  const s = await allSettings();
  const st = s.store, seo = s.seo;
  return {
    s,
    out: {
      categories: s.categories.filter(c => c.on).map(({ k, name, icon, blurb }) => ({ k, name, icon, blurb })),
      shipping: { freeCA: s.shipping.freeCA, freeUS: s.shipping.freeUS, note: s.shipping.handlingNote, methods: s.shipping.methods.filter(m => m.on).map(({ id, name, country, eta, price, free, carrier }) => ({ id, name, country, eta, price, free, carrier })) },
      store: st,
      seo: { gaId: seo.gaId, pixelId: seo.pixelId },
      inventory: { lowDefault: s.inventory.lowDefault, showLowBadge: s.inventory.showLowBadge },
      chat: { on: s.chat.on, botName: s.chat.botName, greeting: s.chat.greeting, whatsapp: s.chat.whatsappButton ? st.whatsapp.replace(/\D/g, '') : '' },
    },
  };
}

async function paymentOptions() {
  const p = await getSetting('payments');
  return {
    card: !!p.card && pay.stripeReady(),
    paypal: !!p.paypal && pay.paypalReady(),
    etransfer: !!p.etransfer && !!p.etransferEmail,
    etransferEmail: p.etransfer ? p.etransferEmail : '',
    etransferNote: p.etransferNote,
    cod: !!p.cod, codFee: Math.max(0, Number(p.codFee) || 0), codUS: !!p.codUS, codNote: p.codNote,
  };
}

router.get('/store', async (req, res) => {
  const [rows, { s, out }] = await Promise.all([q('SELECT * FROM products WHERE active=1 ORDER BY sort_order, id'), publicSettings()]);
  const list = s.inventory.hideOutOfStock ? rows.filter(p => p.stock > 0) : rows;
  res.set('Cache-Control', 'no-store');
  res.json({ products: list.map(productOut), ...out, payments: await paymentOptions() });
});

const tLimit = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: false, legacyHeaders: false });
router.post('/t', tLimit, async (req, res) => {
  await analytics.record(req, req.body || {});
  res.status(204).end();
});

const chatLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many messages. Please wait a few minutes.' } });
router.post('/chat', chatLimit, async (req, res) => {
  res.json(await chat.answer(req, req.body || {}));
});

router.post('/discount', async (req, res) => {
  const code = str(req.body.code, 40).toUpperCase();
  const [d] = await q('SELECT code, percent FROM discount_codes WHERE code=? AND active=1', [code]);
  if (!d) return res.status(404).json({ error: 'That code isn’t valid' });
  res.json(d);
});

router.post('/newsletter', async (req, res) => {
  const email = str(req.body.email, 190).toLowerCase();
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email address' });
  await q('INSERT IGNORE INTO subscribers (email) VALUES (?)', [email]);
  res.json({ ok: true });
});

const checkoutLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

router.post('/checkout', checkoutLimit, async (req, res) => {
  const b = req.body || {};
  const c = {
    email: str(b.email, 190).toLowerCase(), first_name: str(b.firstName, 80), last_name: str(b.lastName, 80),
    phone: str(b.phone, 40), address1: str(b.address1), address2: str(b.address2), city: str(b.city, 100),
    province: str(b.province, 4).toUpperCase(), postal: str(b.postal, 12).toUpperCase(), country: str(b.country, 2).toUpperCase(),
  };
  const method = str(b.payment, 20);
  const errors = [];
  if (!EMAIL.test(c.email)) errors.push('email');
  for (const k of ['first_name', 'last_name', 'address1', 'city']) if (!c[k]) errors.push(k);
  if (c.country === 'CA') {
    if (!TAX[c.province]) errors.push('province');
    if (!/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(c.postal)) errors.push('postal');
  } else if (c.country === 'US') {
    if (!US_STATES.includes(c.province)) errors.push('province');
    if (!/^\d{5}(-\d{4})?$/.test(c.postal)) errors.push('postal');
  } else errors.push('country');
  if (errors.length) return res.status(400).json({ error: 'Please check: ' + errors.join(', ').replace(/_/g, ' '), fields: errors });

  const lines = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
  if (!lines.length) return res.status(400).json({ error: 'Your cart is empty' });
  const ids = [...new Set(lines.map(l => Number(l.id)).filter(Boolean))];
  const prods = ids.length ? await q('SELECT * FROM products WHERE active=1 AND id IN (?)', [ids]) : [];
  const items = [];
  for (const l of lines) {
    const p = prods.find(x => x.id === Number(l.id));
    const qty = Math.min(99, Math.max(1, parseInt(l.qty, 10) || 1));
    if (!p) return res.status(409).json({ error: 'An item in your cart is no longer available. Please remove it and try again.' });
    const sizes = json(p.sizes, null);
    const size = sizes ? str(l.size, 40) : null;
    const price = unitPrice({ sizes, price: p.price }, size);
    if (price == null) return res.status(409).json({ error: `Please choose a size for ${p.name}` });
    if (p.stock < qty) return res.status(409).json({ error: p.stock ? `Only ${p.stock} left of ${p.name}` : `${p.name} is out of stock` });
    items.push({ product_id: p.id, name: p.name, size, unit_price: price, qty });
  }

  const payments = await paymentOptions();
  if (!['card', 'paypal', 'etransfer', 'cod'].includes(method) || !payments[method] || (method === 'cod' && c.country === 'US' && !payments.codUS)) return res.status(400).json({ error: 'That payment method isn’t available right now' });
  const codFee = method === 'cod' ? payments.codFee : 0;

  let discountPct = 0, code = null;
  if (b.code) {
    const [d] = await q('SELECT code, percent FROM discount_codes WHERE code=? AND active=1', [str(b.code, 40).toUpperCase()]);
    if (d) { discountPct = Number(d.percent); code = d.code; }
  }
  const sub = items.reduce((s, i) => s + i.unit_price * i.qty, 0);
  const ship = shippingOptions(await getSetting('shipping'), c.country, sub).find(m => m.id === str(b.shippingMethod, 40));
  if (!ship) return res.status(400).json({ error: 'Choose a shipping method' });
  const t = totals({ items, country: c.country, province: c.province, shipping: ship.cost + codFee, discountPct });

  const order = await tx(async run => {
    const key = crypto.randomBytes(16).toString('hex');
    const r = await run(`INSERT INTO orders (access_key, email, first_name, last_name, phone, address1, address2, city, province, postal, country,
      subtotal, discount, discount_code, shipping, tax, tax_lines, total, shipping_method_id, shipping_method, carrier, payment_method, status, newsletter, cod_fee)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [key, c.email, c.first_name, c.last_name, c.phone, c.address1, c.address2, c.city, c.province, c.postal, c.country,
      t.subtotal, t.discount, code, t.shipping, t.tax, JSON.stringify(t.taxLines), t.total, ship.id, ship.name, ship.carrier || '',
      method, { etransfer: 'Awaiting e-Transfer', cod: 'Cash on delivery' }[method] || 'Pending payment', b.newsletter ? 1 : 0, codFee]);
    const no = 'TT-' + (10000 + r.insertId);
    await run('UPDATE orders SET order_no=? WHERE id=?', [no, r.insertId]);
    for (const i of items) await run('INSERT INTO order_items (order_id, product_id, name, size, unit_price, qty) VALUES (?,?,?,?,?,?)', [r.insertId, i.product_id, i.name, i.size, i.unit_price, i.qty]);
    return { ...c, order_no: no, access_key: key, ...t, tax_lines: t.taxLines, shipping_method: ship.name };
  });
  if (b.newsletter) await q('INSERT IGNORE INTO subscribers (email) VALUES (?)', [c.email]);

  const base = baseUrl(req);
  const thanks = `${base}/thanks?order=${encodeURIComponent(order.order_no)}&k=${order.access_key}`;
  try {
    if (method === 'card') return res.json({ redirect: await pay.stripeCheckout({ base, order, items }), order: order.order_no });
    if (method === 'paypal') {
      const p = await pay.paypalCheckout({ base, order });
      await q('UPDATE orders SET payment_ref=? WHERE order_no=?', [p.id, order.order_no]);
      return res.json({ redirect: p.url, order: order.order_no });
    }
    if (method === 'cod') await confirmCod(order.order_no, base);
    else mail.etransferInstructions(base, order, items, await getSetting('payments'));
    return res.json({ redirect: thanks, order: order.order_no });
  } catch (e) {
    console.error('Payment start failed', order.order_no, e.message);
    await q("UPDATE orders SET status='Cancelled', payment_status='failed', notes=? WHERE order_no=?", ['Payment could not start: ' + e.message.slice(0, 200), order.order_no]);
    return res.status(502).json({ error: 'We couldn’t reach the payment provider. Please try again or choose another payment method.' });
  }
});

router.get('/pay/stripe/return', async (req, res) => {
  const base = baseUrl(req);
  try {
    const v = await pay.stripeVerify(str(req.query.session_id, 200));
    const found = v.orderNo && await getOrder(v.orderNo);
    if (!found) return res.redirect(base + '/checkout');
    if (v.paid && v.amount === Math.round(found.order.total * 100)) await markPaid(v.orderNo, v.ref, base);
    res.redirect(`${base}/thanks?order=${encodeURIComponent(v.orderNo)}&k=${found.order.access_key}`);
  } catch (e) {
    console.error('Stripe return failed', e.message);
    res.redirect(base + '/checkout');
  }
});

router.get('/pay/paypal/return', async (req, res) => {
  const base = baseUrl(req);
  const no = str(req.query.order, 20);
  const found = await getOrder(no);
  if (!found) return res.redirect(base + '/checkout');
  try {
    if (found.order.payment_status !== 'paid') {
      const cap = await pay.paypalCapture(str(req.query.token, 60) || found.order.payment_ref);
      if (cap.paid && cap.orderNo === no && Math.abs(cap.amount - found.order.total) < 0.01) await markPaid(no, cap.ref, base);
    }
  } catch (e) { console.error('PayPal capture failed', no, e.message); }
  res.redirect(`${base}/thanks?order=${encodeURIComponent(no)}&k=${found.order.access_key}`);
});

// Stripe webhook (raw body is attached in server.js). Backs up the browser return in case the customer closes the tab.
router.post('/webhooks/stripe', async (req, res) => {
  if (!pay.stripe || !config.stripe.webhookSecret) return res.status(400).send('Webhook not configured');
  let event;
  try {
    event = pay.stripe.webhooks.constructEvent(req.rawBody, req.get('stripe-signature'), config.stripe.webhookSecret);
  } catch (e) { return res.status(400).send('Bad signature'); }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object;
    const no = s.metadata?.order_no;
    const found = no && await getOrder(no);
    if (found && s.payment_status === 'paid' && s.amount_total === Math.round(found.order.total * 100)) await markPaid(no, s.payment_intent || s.id, baseUrl(req));
  }
  res.json({ received: true });
});

router.get('/orders/:no', async (req, res) => {
  const found = await getOrder(str(req.params.no, 20));
  const k = str(req.query.k, 64);
  if (!found || !k || k.length !== found.order.access_key.length || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(found.order.access_key))) return res.status(404).json({ error: 'Order not found' });
  const view = publicView(found);
  if (found.order.payment_method === 'cod') view.cod = (await paymentOptions()).codNote;
  if (found.order.status === 'Awaiting e-Transfer') view.etransfer = await paymentOptions().then(p => ({ email: p.etransferEmail, note: p.etransferNote }));
  res.json(view);
});

const trackLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 40 });
router.get('/track', trackLimit, async (req, res) => {
  const found = await getOrder(str(req.query.no, 20).toUpperCase());
  if (!found || found.order.email !== str(req.query.email, 190).toLowerCase()) return res.status(404).json({ error: 'We couldn’t find an order with that number and email' });
  res.json(publicView(found));
});

module.exports = router;
module.exports.productOut = productOut;
module.exports.publicSettings = publicSettings;
