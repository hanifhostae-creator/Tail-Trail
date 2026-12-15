const nodemailer = require('nodemailer');
const config = require('./config');
const { trackingUrl } = require('./pricing');

// Made again whenever the email settings change (they can be edited in the admin panel).
let _transport = null, _sig = '';
function transport() {
  const c = config.smtp;
  if (!c.host || !c.user) return null;
  const sig = JSON.stringify(c);
  if (sig !== _sig) {
    _transport = nodemailer.createTransport({ host: c.host, port: c.port, secure: c.port === 465, auth: { user: c.user, pass: c.password } });
    _sig = sig;
  }
  return _transport;
}
const enabled = () => !!transport();

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Number(n || 0).toFixed(2);

function layout(title, body) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f3f7f6;font-family:Arial,Helvetica,sans-serif;color:#13232a">
  <div style="max-width:600px;margin:0 auto;padding:24px">
  <div style="background:#0e4f54;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0;font-size:22px;font-weight:bold">Tail Trail</div>
  <div style="background:#fff;padding:24px;border-radius:0 0 14px 14px">
  <h1 style="font-size:22px;margin:0 0 12px">${esc(title)}</h1>${body}</div>
  <p style="font-size:12px;color:#5a6b70;text-align:center;margin-top:16px">Tail Trail® is a registered trademark in Canada, Reg. No. TMA 1,376,011</p>
  </div></body></html>`;
}

function itemsTable(order, items) {
  const rows = items.map(i => `<tr><td style="padding:6px 0">${i.qty} × ${esc(i.name)}${i.size ? ' · ' + esc(i.size) : ''}</td><td style="text-align:right">${money(i.unit_price * i.qty)}</td></tr>`).join('');
  const taxes = (order.tax_lines || []).map(l => `<tr><td>${esc(l[0])}</td><td style="text-align:right">${money(l[1])}</td></tr>`).join('');
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
  <tr><td colspan="2"><hr style="border:0;border-top:1px solid #e1e8e7"></td></tr>
  <tr><td>Subtotal</td><td style="text-align:right">${money(order.subtotal)}</td></tr>
  ${order.discount > 0 ? `<tr><td>Discount</td><td style="text-align:right">−${money(order.discount)}</td></tr>` : ''}
  <tr><td>Shipping (${esc(order.shipping_method)})</td><td style="text-align:right">${order.shipping ? money(order.shipping) : 'Free'}</td></tr>${taxes}
  <tr><td style="font-weight:bold;padding-top:8px">Total</td><td style="text-align:right;font-weight:bold;padding-top:8px">${money(order.total)} CAD</td></tr></table>`;
}

async function send(to, subject, html) {
  if (!enabled() || !to) return false;
  try {
    await transport().sendMail({ from: `Tail Trail <${config.smtp.from}>`, to, subject, html });
    return true;
  } catch (e) {
    console.error('Email failed:', e.message);
    return false;
  }
}

const orderUrl = (base, o) => `${base}/?order=${encodeURIComponent(o.order_no)}&k=${o.access_key}#thanks`;

module.exports = {
  enabled,
  sendTest(to) {
    return send(to, 'Tail Trail test email', layout('Email is working', '<p>Your store can now send order emails.</p>'));
  },
  orderConfirmed(base, o, items) {
    return send(o.email, `Order ${o.order_no} confirmed`, layout(`Thank you, ${o.first_name}!`,
      `<p>Your order <b>${esc(o.order_no)}</b> is confirmed. We'll email you the tracking number when it ships.</p>
      ${itemsTable(o, items)}
      <p style="margin-top:16px"><b>Ship to:</b><br>${esc(o.first_name)} ${esc(o.last_name)}<br>${esc(o.address1)} ${esc(o.address2)}<br>${esc(o.city)}, ${esc(o.province)} ${esc(o.postal)}, ${esc(o.country)}</p>
      <p><a href="${orderUrl(base, o)}" style="background:#ef4b3f;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">View your order</a></p>`));
  },
  etransferInstructions(base, o, items, payments) {
    return send(o.email, `Order ${o.order_no}: complete your Interac e-Transfer`, layout('Almost done: send your e-Transfer',
      `<p>Please send an Interac e-Transfer of <b>${money(o.total)} CAD</b> to <b>${esc(payments.etransferEmail)}</b> and put <b>${esc(o.order_no)}</b> in the message.</p>
      <p>${esc(payments.etransferNote)}</p>${itemsTable(o, items)}
      <p><a href="${orderUrl(base, o)}">View your order</a></p>`));
  },
  shipped(base, o) {
    const url = trackingUrl(o.carrier, o.tracking_number);
    return send(o.email, `Your Tail Trail order ${o.order_no} has shipped`, layout('Your order is on its way',
      `<p>Order <b>${esc(o.order_no)}</b> was handed to <b>${esc(o.shipping_method)}</b>.</p>
      <p>Tracking number: <b>${esc(o.tracking_number)}</b></p>
      ${url ? `<p><a href="${url}" style="background:#0e4f54;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Track your parcel</a></p>` : ''}`));
  },
  newOrderAlert(base, o, items, to) {
    return send(to, `New order ${o.order_no} · ${money(o.total)}`, layout(`New order ${o.order_no}`,
      `<p>${esc(o.first_name)} ${esc(o.last_name)} (${esc(o.email)}) · ${esc(o.city)}, ${esc(o.province)} · paid by ${esc(o.payment_method)}</p>${itemsTable(o, items)}
      <p><a href="${base}/admin/">Open the admin panel</a></p>`));
  },
};
