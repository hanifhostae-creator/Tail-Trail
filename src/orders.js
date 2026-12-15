const { q, tx, json, getSetting } = require('./db');
const { trackingUrl } = require('./pricing');
const mail = require('./mail');
const config = require('./config');

const STATUSES = ['Pending payment', 'Awaiting e-Transfer', 'Paid', 'Packed', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled', 'Refunded'];
const PAY_LABEL = { card: 'Card (Stripe)', paypal: 'PayPal', etransfer: 'Interac e-Transfer' };

function rowToOrder(r) {
  return r && { ...r, tax_lines: json(r.tax_lines, []) };
}

async function getOrder(no) {
  const [o] = await q('SELECT * FROM orders WHERE order_no=?', [no]);
  if (!o) return null;
  const items = await q('SELECT product_id, name, size, unit_price, qty FROM order_items WHERE order_id=? ORDER BY id', [o.id]);
  return { order: rowToOrder(o), items };
}

function publicView({ order: o, items }) {
  return {
    no: o.order_no, created_at: o.created_at, status: o.status, payment_status: o.payment_status,
    payment_method: PAY_LABEL[o.payment_method] || o.payment_method,
    first_name: o.first_name, email: o.email, city: o.city, province: o.province, country: o.country,
    items: items.map(i => ({ name: i.name, size: i.size, qty: i.qty, unit_price: i.unit_price })),
    subtotal: o.subtotal, discount: o.discount, shipping: o.shipping, tax_lines: o.tax_lines, total: o.total,
    shipping_method: o.shipping_method, tracking_number: o.tracking_number,
    tracking_url: trackingUrl(o.carrier, o.tracking_number),
  };
}

// Marks an order paid exactly once: takes stock, counts the discount use and sends emails.
async function markPaid(no, ref, base) {
  const changed = await tx(async run => {
    const [o] = await run('SELECT * FROM orders WHERE order_no=? FOR UPDATE', [no]);
    if (!o || o.payment_status === 'paid') return false;
    await run("UPDATE orders SET payment_status='paid', payment_ref=?, status=IF(status IN ('Pending payment','Awaiting e-Transfer'),'Paid',status), paid_at=NOW() WHERE id=?", [ref || '', o.id]);
    const items = await run('SELECT product_id, qty FROM order_items WHERE order_id=?', [o.id]);
    for (const i of items) if (i.product_id) await run('UPDATE products SET stock=GREATEST(0, stock-?) WHERE id=?', [i.qty, i.product_id]);
    if (o.discount_code) await run('UPDATE discount_codes SET uses=uses+1 WHERE code=?', [o.discount_code]);
    return true;
  });
  if (changed) {
    const full = await getOrder(no);
    const store = await getSetting('store');
    mail.orderConfirmed(base, full.order, full.items);
    const to = config.notifyEmail || store.email;
    if (to) mail.newOrderAlert(base, full.order, full.items, to);
  }
  return changed;
}

module.exports = { STATUSES, PAY_LABEL, getOrder, publicView, markPaid };
