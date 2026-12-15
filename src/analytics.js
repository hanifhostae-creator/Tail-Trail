// First-party, cookie-free visit counting. A visitor is a daily hash of IP + browser, so no
// personal data is stored and the same person counts once per day.
const crypto = require('crypto');
const { q } = require('./db');
const config = require('./config');

const TYPES = ['view', 'product', 'cart', 'checkout', 'search'];
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios/i;

function visitorId(req) {
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHash('sha256').update(`${req.ip}|${req.get('user-agent') || ''}|${day}|${config.jwtSecret}`).digest('hex').slice(0, 16);
}
const device = ua => (/ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop');
function refHost(ref, host) {
  try {
    const h = new URL(ref).hostname.replace(/^www\./, '');
    return h && h !== String(host).split(':')[0].replace(/^www\./, '') ? h.slice(0, 120) : '';
  } catch { return ''; }
}

async function record(req, b) {
  const ua = req.get('user-agent') || '';
  if (!TYPES.includes(b.type) || BOT.test(ua)) return;
  const path = String(b.path || '').slice(0, 200);
  const pid = Number.isInteger(b.pid) && b.pid > 0 ? b.pid : null;
  try {
    await q('INSERT INTO events (type, path, product_id, visitor, referrer, device) VALUES (?,?,?,?,?,?)',
      [b.type, path, pid, visitorId(req), refHost(b.ref, req.get('host')), device(ua)]);
  } catch (e) { /* analytics must never break the store */ }
}

// Numbers for the admin Analytics page, for the last `days` days.
async function report(days) {
  days = [7, 30, 90, 365].includes(days) ? days : 30;
  const since = `NOW() - INTERVAL ${days} DAY`;
  const paid = `payment_status='paid' AND status NOT IN ('Refunded','Cancelled') AND created_at >= ${since}`;
  const [[tot], daily, sales, pages, viewed, sold, refs, devices, provinces, funnel, searches, chats] = await Promise.all([
    q(`SELECT COUNT(DISTINCT visitor) visitors, SUM(type='view') views FROM events WHERE created_at >= ${since}`),
    q(`SELECT DATE(created_at) d, COUNT(DISTINCT visitor) visitors, SUM(type='view') views FROM events WHERE created_at >= ${since} GROUP BY DATE(created_at) ORDER BY d`),
    q(`SELECT DATE(created_at) d, SUM(total) revenue, COUNT(*) orders FROM orders WHERE ${paid} GROUP BY DATE(created_at) ORDER BY d`),
    q(`SELECT path, COUNT(*) n FROM events WHERE type='view' AND created_at >= ${since} GROUP BY path ORDER BY n DESC LIMIT 10`),
    q(`SELECT p.id, p.name, COUNT(*) n FROM events e JOIN products p ON p.id=e.product_id WHERE e.type='product' AND e.created_at >= ${since} GROUP BY p.id, p.name ORDER BY n DESC LIMIT 10`),
    q(`SELECT i.name, SUM(i.qty) qty, SUM(i.qty*i.unit_price) revenue FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.payment_status='paid' AND o.status NOT IN ('Refunded','Cancelled') AND o.created_at >= ${since} GROUP BY i.name ORDER BY revenue DESC LIMIT 10`),
    q(`SELECT referrer, COUNT(DISTINCT visitor) n FROM events WHERE referrer<>'' AND created_at >= ${since} GROUP BY referrer ORDER BY n DESC LIMIT 8`),
    q(`SELECT device, COUNT(DISTINCT visitor) n FROM events WHERE created_at >= ${since} GROUP BY device ORDER BY n DESC`),
    q(`SELECT province, country, COUNT(*) orders, SUM(total) revenue FROM orders WHERE ${paid} GROUP BY province, country ORDER BY revenue DESC LIMIT 12`),
    q(`SELECT type, COUNT(DISTINCT visitor) n FROM events WHERE created_at >= ${since} GROUP BY type`),
    q(`SELECT path, COUNT(*) n FROM events WHERE type='search' AND created_at >= ${since} GROUP BY path ORDER BY n DESC LIMIT 10`),
    q(`SELECT question, source, created_at FROM chats ORDER BY id DESC LIMIT 15`),
  ]);
  const f = Object.fromEntries(funnel.map(r => [r.type, r.n]));
  const [o] = await q(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue FROM orders WHERE ${paid}`);
  return {
    days, visitors: tot.visitors || 0, views: Number(tot.views) || 0, orders: o.orders, revenue: o.revenue,
    conversion: tot.visitors ? o.orders / tot.visitors * 100 : 0, aov: o.orders ? o.revenue / o.orders : 0,
    daily, sales, pages, viewed, sold, refs, devices, provinces, searches, chats,
    funnel: { visitors: f.view || 0, product: f.product || 0, cart: f.cart || 0, checkout: f.checkout || 0, orders: o.orders },
  };
}

module.exports = { record, report, visitorId };
