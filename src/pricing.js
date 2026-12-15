// Prices, Canadian sales tax and shipping. The server is the only place totals are decided.

// [name, GST or HST %, PST/QST %, isHST]
const TAX = {
  AB: ['Alberta', 5, 0], BC: ['British Columbia', 5, 7], MB: ['Manitoba', 5, 7],
  NB: ['New Brunswick', 15, 0, 1], NL: ['Newfoundland and Labrador', 15, 0, 1], NS: ['Nova Scotia', 14, 0, 1],
  NT: ['Northwest Territories', 5, 0], NU: ['Nunavut', 5, 0], ON: ['Ontario', 13, 0, 1],
  PE: ['Prince Edward Island', 15, 0, 1], QC: ['Quebec', 5, 9.975], SK: ['Saskatchewan', 5, 6], YT: ['Yukon', 5, 0],
};
const US_STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

function taxLines(country, province, net, shipping) {
  const t = country === 'CA' && TAX[province];
  if (!t) return [];
  if (t[3]) return [[`HST ${t[1]}%`, r2((net + shipping) * t[1] / 100)]];
  const lines = [[`GST ${t[1]}%`, r2((net + shipping) * t[1] / 100)]];
  if (t[2]) lines.push([`${province === 'QC' ? 'QST' : 'PST'} ${t[2]}%`, r2(net * t[2] / 100)]);
  return lines;
}

function totals({ items, country, province, shipping, discountPct = 0 }) {
  const subtotal = r2(items.reduce((s, i) => s + i.unit_price * i.qty, 0));
  const discount = r2(subtotal * discountPct / 100);
  const net = r2(subtotal - discount);
  const lines = taxLines(country, province, net, shipping);
  const tax = r2(lines.reduce((s, l) => s + l[1], 0));
  return { subtotal, discount, shipping: r2(shipping), taxLines: lines, tax, total: r2(net + shipping + tax) };
}

function shippingOptions(shippingSettings, country, subtotal) {
  const threshold = country === 'CA' ? shippingSettings.freeCA : shippingSettings.freeUS;
  return shippingSettings.methods
    .filter(m => m.on && m.country === country)
    .map(m => ({ ...m, cost: m.free && threshold > 0 && subtotal >= threshold ? 0 : r2(Number(m.price)) }));
}

function unitPrice(product, size) {
  if (product.sizes && product.sizes.length) {
    const s = product.sizes.find(x => x[0] === size);
    return s ? r2(Number(s[1])) : null;
  }
  return r2(Number(product.price));
}

const TRACK_URL = {
  canadapost: n => `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor=${encodeURIComponent(n)}`,
  purolator: n => `https://www.purolator.com/en/shipping/tracker?pin=${encodeURIComponent(n)}`,
  ups: n => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  usps: n => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`,
  fedex: n => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
  canpar: n => `https://www.canpar.com/en/tracking/track.htm?barcode=${encodeURIComponent(n)}`,
  dhl: n => `https://www.dhl.com/ca-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
  intelcom: n => `https://intelcomexpress.com/en/tracking?tracking-id=${encodeURIComponent(n)}`,
};
const CARRIERS = { canadapost: 'Canada Post', purolator: 'Purolator', ups: 'UPS', fedex: 'FedEx', canpar: 'Canpar', dhl: 'DHL Express', intelcom: 'Intelcom', usps: 'USPS' };
const trackingUrl = (carrier, number) => (number && TRACK_URL[carrier] ? TRACK_URL[carrier](number) : '');

module.exports = { TAX, US_STATES, r2, totals, shippingOptions, unitPrice, trackingUrl, CARRIERS };
