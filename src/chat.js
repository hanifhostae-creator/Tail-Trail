// Shop assistant. Answers from the store's own products and policies. When an Anthropic API key is
// saved in Admin → Payments → API keys and AI answers are switched on, Claude writes the reply using
// the same catalogue; otherwise (or if the call fails) the built-in rules answer.
const Anthropic = require('@anthropic-ai/sdk');
const { q, json, allSettings } = require('./db');
const config = require('./config');
const { visitorId } = require('./analytics');

const money = n => '$' + Number(n || 0).toFixed(2);
const STOP = new Set('a an the for my your our is are do does you i we me to of and or in on with what which how can have has any some need want looking buy get best good please hi hello hey there it this that be'.split(' '));
const words = t => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
const has = (t, list) => list.some(w => new RegExp(`\\b${w}`, 'i').test(t));

async function catalogue() {
  const rows = await q('SELECT id, name, slug, category, pet, description, features, sizes, price, compare_at, stock, image_url, art, color1, color2 FROM products WHERE active=1 ORDER BY sort_order, id');
  return rows.map(p => ({ ...p, features: json(p.features, []), sizes: json(p.sizes, null) }));
}
const card = p => ({ id: p.id, slug: p.slug, n: p.name, p: p.sizes ? p.sizes[0][1] : p.price, from: !!p.sizes, img: p.image_url || null, art: p.art, c: [p.color1, p.color2], stock: p.stock });

function search(products, text, cats) {
  const t = text.toLowerCase();
  const pet = /\b(cat|cats|kitten|kitty)\b/.test(t) ? 'cat' : /\b(dog|dogs|puppy|pup)\b/.test(t) ? 'dog' : '';
  const ws = words(text).map(w => w.replace(/(ies)$/, 'y').replace(/s$/, ''));
  const scored = products.map(p => {
    const name = p.name.toLowerCase(), cat = (cats[p.category] || p.category).toLowerCase(), body = `${p.description} ${p.features.join(' ')}`.toLowerCase();
    let s = 0;
    for (const w of ws) {
      if (w.length < 3 && !/^\d+$/.test(w)) continue;
      if (name.includes(w)) s += 4;
      if (cat.includes(w) || p.category.includes(w)) s += 3;
      if (body.includes(w)) s += 1;
    }
    if (pet && s) s += p.pet === pet ? 2 : p.pet === 'both' ? 1 : -5;
    if (/cheap|budget|under|less than/.test(t)) s += s ? 1 / (1 + p.price) : 0;
    return [s, p];
  }).filter(([s, p]) => s > 2 && p.stock > 0);
  const max = t.match(/(?:under|below|less than)\s*\$?(\d+)/);
  return scored.filter(([, p]) => !max || (p.sizes ? p.sizes[0][1] : p.price) <= Number(max[1])).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, p]) => p);
}

function rules(text, products, s, pay) {
  const t = text.toLowerCase(), st = s.store, sh = s.shipping;
  const contact = `Email ${st.supportEmail || st.email}${st.phone ? ` or call ${st.phone}` : ''}${st.whatsapp ? `, or message us on WhatsApp` : ''}. ${st.hours || ''}`.trim();
  const cats = Object.fromEntries(s.categories.map(c => [c.k, c.name]));
  if (/\btt-?\d{4,}/i.test(t) || has(t, ['track', 'where is my', 'where’s my', 'order status', 'my order', 'parcel', 'package'])) {
    return { reply: 'You can follow any order on our tracking page with the order number and the email you ordered with. When it ships you also get an email with the carrier’s tracking link.', links: [{ label: 'Track my order', href: '/track' }] };
  }
  if (has(t, ['return', 'refund', 'exchange'])) return { reply: 'Unopened items can be returned within 30 days of delivery for a full refund. If your pet won’t eat an opened bag of food, contact us and we’ll exchange it for another recipe. ' + contact, links: [{ label: 'Returns policy', href: '/help#returns' }] };
  if (has(t, ['cash on delivery', 'cod', 'cash'])) return { reply: pay.cod ? `Yes, cash on delivery is available${pay.codUS ? '' : ' in Canada'}${pay.codFee ? ` for a ${money(pay.codFee)} fee` : ''}. Choose “Cash on delivery” at checkout. ${pay.codNote || ''}` : 'We don’t offer cash on delivery at the moment. You can pay by card, Apple Pay, Google Pay, PayPal or Interac e-Transfer.' };
  if (has(t, ['pay', 'payment', 'visa', 'mastercard', 'paypal', 'e-transfer', 'etransfer', 'interac', 'apple pay', 'google pay', 'card'])) {
    const m = [pay.card && 'card, Apple Pay and Google Pay (secure Stripe checkout)', pay.paypal && 'PayPal', pay.etransfer && 'Interac e-Transfer', pay.cod && 'cash on delivery'].filter(Boolean);
    return { reply: m.length ? `You can pay with ${m.join(', ')}. Prices are in Canadian dollars.` : 'Online payment is being set up. ' + contact };
  }
  if (has(t, ['ship', 'deliver', 'delivery', 'shipping', 'how long', 'usa', 'united states', 'free shipping', 'canada post', 'purolator', 'ups'])) {
    const ca = sh.methods.filter(m => m.on && m.country === 'CA').map(m => `${m.name} (${m.eta}, ${money(m.price)})`).join('; ');
    const us = sh.methods.filter(m => m.on && m.country === 'US').map(m => `${m.name} (${m.eta}, ${money(m.price)})`).join('; ');
    return { reply: `We ship across Canada${us ? ' and to the United States' : ''}. Canada: ${ca || 'see checkout'}. Free shipping on Canadian orders over ${money(sh.freeCA)}${us ? `. United States: ${us}, free over ${money(sh.freeUS)}` : ''}. Every parcel is tracked.`, links: [{ label: 'Shipping details', href: '/help#shipping' }] };
  }
  if (has(t, ['tax', 'gst', 'hst', 'pst', 'qst', 'duty', 'duties'])) return { reply: 'Canadian orders include GST, HST, PST or QST for the delivery province, worked out at checkout. US orders have no Canadian tax; import duties may apply on delivery.' };
  if (has(t, ['discount', 'coupon', 'promo', 'code', 'sale', 'deal'])) return { reply: 'New here? Join our email list at the bottom of the page for 10% off your first order. You can also see everything on sale on our Deals page.', links: [{ label: 'See deals', href: '/deals' }] };
  if (has(t, ['contact', 'email', 'phone', 'call', 'human', 'agent', 'support', 'help me', 'whatsapp', 'talk'])) return { reply: contact, links: [{ label: 'Contact & help', href: '/help#contact' }] };
  if (has(t, ['trademark', 'canadian', 'who are you', 'about'])) return { reply: `Tail Trail® is a Canadian pet supply brand, registered trademark ${st.trademark}. We sell food, treats, toys, beds and gear for dogs and cats.` };
  const found = search(products, text, cats);
  if (found.length) return { reply: found.length === 1 ? 'This looks like a good match:' : 'Here are some good matches:', products: found.map(card) };
  const cat = s.categories.find(c => t.includes(c.k) || t.includes(c.name.toLowerCase().split(' ')[0]));
  if (cat) return { reply: `Have a look at our ${cat.name} range.`, links: [{ label: cat.name, href: '/c/' + cat.k }] };
  if (/^(hi|hello|hey|salam|assalam)/.test(t)) return { reply: s.chat.greeting };
  return { reply: 'I can help you find products, and answer questions about shipping, returns, payment and your order. Try “grain-free dog food” or “toys for cats under $15”.', links: [{ label: 'Browse all products', href: '/shop' }] };
}

let client = null, clientKey = '';
function claude() {
  const key = config.anthropicKey;
  if (!key) return null;
  if (key !== clientKey) { client = new Anthropic({ apiKey: key }); clientKey = key; }
  return client;
}

async function ai(text, history, products, s, pay) {
  const c = claude();
  if (!c) return null;
  const st = s.store, cats = Object.fromEntries(s.categories.map(x => [x.k, x.name]));
  const list = products.map(p => `- ${p.slug} | ${p.name} | ${cats[p.category] || p.category} | for ${p.pet} | ${p.sizes ? p.sizes.map(z => `${z[0]} ${money(z[1])}`).join(', ') : money(p.price)}${p.compare_at ? ` (was ${money(p.compare_at)})` : ''} | ${p.stock > 0 ? 'in stock' : 'out of stock'} | ${p.description}`).join('\n');
  const ship = s.shipping.methods.filter(m => m.on).map(m => `${m.name} to ${m.country}: ${m.eta}, ${money(m.price)}${m.free ? ' (free over threshold)' : ''}`).join('; ');
  const payList = [pay.card && 'card/Apple Pay/Google Pay via Stripe', pay.paypal && 'PayPal', pay.etransfer && 'Interac e-Transfer', pay.cod && `cash on delivery${pay.codUS ? '' : ' (Canada only)'}${pay.codFee ? ` with a ${money(pay.codFee)} fee` : ''}`].filter(Boolean).join(', ') || 'online payment is being set up';
  const system = `You are ${s.chat.botName}, the shopping assistant on the Tail Trail online pet store (tailtrail.co), a Canadian brand for dog and cat supplies.
Answer in 1-3 short sentences, friendly and plain, in the customer's language. Only use the facts below; if you don't know, say so and give the support contact. Never invent products, prices, stock, discounts, delivery dates or order details. You cannot see orders: send people to /track. Don't give medical advice; suggest a vet for health concerns.
When you recommend products, pick at most 3 from the catalogue and end your reply with one line exactly like: PRODUCTS: slug-one, slug-two

Store facts:
- Shipping: ${ship}. Free shipping in Canada over ${money(s.shipping.freeCA)}, to the US over ${money(s.shipping.freeUS)}. Every parcel is tracked.
- Payment: ${payList}. Prices in CAD. Canadian orders include GST/HST/PST/QST for the province.
- Returns: unopened items within 30 days of delivery for a full refund.
- Contact: ${st.supportEmail || st.email}${st.phone ? `, ${st.phone}` : ''}${st.whatsapp ? ', WhatsApp button on the site' : ''}. Hours: ${st.hours}.
- Pages: /shop, /deals, /track, /help, /c/<category>.

Catalogue (slug | name | category | pet | price | stock | description):
${list}`;
  const msgs = [];
  for (const m of history.slice(-6)) {
    const role = m.role === 'bot' ? 'assistant' : m.role === 'user' ? 'user' : null;
    const content = String(m.text || '').slice(0, 600);
    if (!role || !content) continue;
    if (!msgs.length && role !== 'user') continue;
    if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += '\n' + content;
    else msgs.push({ role, content });
  }
  if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs.pop();
  msgs.push({ role: 'user', content: text });

  try {
    const r = await c.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system,
      messages: msgs,
    }, { timeout: 30000 });
    if (r.stop_reason === 'refusal') return null;
    let reply = r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
    if (!reply) return null;
    let picks = [];
    const m = reply.match(/\n?PRODUCTS:\s*(.+)\s*$/i);
    if (m) {
      reply = reply.slice(0, m.index).trim();
      picks = m[1].split(',').map(x => x.trim()).map(slug => products.find(p => p.slug === slug)).filter(Boolean).slice(0, 3);
    }
    return { reply, products: picks.map(card), source: 'ai' };
  } catch (e) {
    console.error('Chat AI failed, using built-in answers:', e.status || '', e.message);
    return null;
  }
}

async function answer(req, b) {
  const text = String(b.message || '').trim().slice(0, 500);
  if (!text) return { reply: 'Ask me anything about our products, shipping or your order.' };
  const [products, s] = await Promise.all([catalogue(), allSettings()]);
  const p = s.payments;
  const pay = { card: p.card && !!config.stripe.secret, paypal: p.paypal && !!(config.paypal.clientId && config.paypal.secret), etransfer: p.etransfer && !!p.etransferEmail, cod: !!p.cod, codUS: !!p.codUS, codFee: Number(p.codFee) || 0, codNote: p.codNote };
  if (!s.chat.on) return { reply: 'Chat is offline right now. Please email ' + (s.store.supportEmail || s.store.email) };
  const history = Array.isArray(b.history) ? b.history : [];
  const out = (s.chat.ai && (await ai(text, history, products, s, pay))) || { ...rules(text, products, s, pay), source: 'rules' };
  q('INSERT INTO chats (visitor, question, answer, source) VALUES (?,?,?,?)', [visitorId(req), text, String(out.reply).slice(0, 2000), out.source]).catch(() => {});
  return out;
}

module.exports = { answer, aiReady: () => !!config.anthropicKey };
