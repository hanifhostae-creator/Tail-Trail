const config = require('./config');

// Made again whenever the secret key changes (it can be edited in the admin panel).
let _stripe = null, _stripeKey = '';
function getStripe() {
  const key = config.stripe.secret;
  if (!key) return null;
  if (key !== _stripeKey) { _stripe = require('stripe')(key); _stripeKey = key; }
  return _stripe;
}
const cents = n => Math.round(Number(n) * 100);

async function stripeCheckout({ base, order, items }) {
  const line = (name, amount, qty = 1) => ({ quantity: qty, price_data: { currency: 'cad', unit_amount: amount, product_data: { name } } });
  let line_items;
  if (order.discount > 0) {
    // Stripe line items can't be negative, so a discounted order is charged as one line.
    line_items = [line(`Tail Trail order ${order.order_no} (${items.reduce((s, i) => s + i.qty, 0)} items, incl. shipping & tax)`, cents(order.total))];
  } else {
    line_items = items.map(i => line(i.name + (i.size ? ` · ${i.size}` : ''), cents(i.unit_price), i.qty));
    if (order.shipping > 0) line_items.push(line(`Shipping · ${order.shipping_method}`, cents(order.shipping)));
    for (const [label, amt] of order.tax_lines) if (amt > 0) line_items.push(line(label, cents(amt)));
  }
  const session = await getStripe().checkout.sessions.create({
    mode: 'payment',
    customer_email: order.email,
    client_reference_id: order.order_no,
    metadata: { order_no: order.order_no },
    payment_intent_data: { metadata: { order_no: order.order_no }, description: `Tail Trail ${order.order_no}` },
    line_items,
    success_url: `${base}/api/pay/stripe/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/?cancelled=${encodeURIComponent(order.order_no)}#checkout`,
  });
  return session.url;
}

async function stripeVerify(sessionId) {
  const s = await getStripe().checkout.sessions.retrieve(sessionId);
  return { paid: s.payment_status === 'paid', orderNo: s.metadata?.order_no, ref: s.payment_intent || s.id, amount: s.amount_total };
}

const paypalBase = () => (config.paypal.mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com');
async function paypalToken() {
  const r = await fetch(paypalBase() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${config.paypal.clientId}:${config.paypal.secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!r.ok) throw new Error('PayPal sign-in failed: ' + r.status);
  return (await r.json()).access_token;
}
async function paypalCheckout({ base, order }) {
  const token = await paypalToken();
  const r = await fetch(paypalBase() + '/v2/checkout/orders', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{ reference_id: order.order_no, custom_id: order.order_no, description: `Tail Trail order ${order.order_no}`, amount: { currency_code: 'CAD', value: order.total.toFixed(2) } }],
      application_context: {
        brand_name: 'Tail Trail', user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING',
        return_url: `${base}/api/pay/paypal/return?order=${encodeURIComponent(order.order_no)}`,
        cancel_url: `${base}/?cancelled=${encodeURIComponent(order.order_no)}#checkout`,
      },
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error('PayPal order failed: ' + (data.message || r.status));
  const link = (data.links || []).find(l => l.rel === 'approve' || l.rel === 'payer-action');
  return { url: link.href, id: data.id };
}
async function paypalCapture(paypalOrderId) {
  const token = await paypalToken();
  const r = await fetch(`${paypalBase()}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  });
  const data = await r.json();
  const cap = data.purchase_units?.[0]?.payments?.captures?.[0];
  return {
    paid: data.status === 'COMPLETED' && cap?.status === 'COMPLETED',
    orderNo: data.purchase_units?.[0]?.reference_id,
    amount: cap ? Number(cap.amount.value) : 0,
    ref: cap?.id || data.id,
  };
}

module.exports = {
  get stripe() { return getStripe(); },
  stripeReady: () => !!config.stripe.secret,
  paypalReady: () => !!(config.paypal.clientId && config.paypal.secret),
  stripeCheckout, stripeVerify, paypalCheckout, paypalCapture,
};
