// Server-rendered search-engine tags for every storefront page: title, description, canonical
// link, Open Graph and Twitter cards, JSON-LD structured data, sitemap.xml and robots.txt.
const fs = require('fs');
const path = require('path');
const { q, json, allSettings } = require('./db');
const config = require('./config');

const TEMPLATE = require('./assets').version(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const base = req => config.appUrl || `${req.protocol}://${req.get('host')}`;

const STATIC = {
  '/shop': ['All products', 'Shop food, treats, toys, beds, leashes and more for dogs and cats. Shipped across Canada and to the US with tracking.'],
  '/shop/dogs': ['Dog supplies', 'Dog food, treats, toys, beds, leashes, collars and winter jackets, shipped across Canada with tracking.'],
  '/shop/cats': ['Cat supplies', 'Cat food, treats, toys, cat trees, scratchers and litter, shipped across Canada with tracking.'],
  '/deals': ['Deals on pet supplies', 'Save on dog and cat food, toys, beds and gear. Limited-time prices from Tail Trail.'],
  '/help': ['Help, shipping & returns', 'Shipping options and prices, 30-day returns, payment methods and how to contact Tail Trail.'],
  '/track': ['Track your order', 'Follow your Tail Trail order with your order number and email.'],
  '/checkout': ['Checkout', '', true], '/thanks': ['Your order', '', true], '/wishlist': ['Your wishlist', '', true], '/search': ['Search', '', true],
};

async function pageMeta(req) {
  const p = req.path.replace(/\/+$/, '') || '/';
  const s = await allSettings();
  const site = s.store.name || 'Tail Trail', b = base(req), seo = s.seo;
  const m = { title: seo.homeTitle, description: seo.homeDescription, url: b + (p === '/' ? '/' : p), image: seo.ogImage ? new URL(seo.ogImage, b).href : b + '/og.png', type: 'website', ld: [], body: '', status: 200, noindex: false };
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: site, url: b + '/', logo: b + '/favicon.svg', email: s.store.email,
    sameAs: ['instagram', 'facebook', 'tiktok', 'youtube', 'x'].map(k => s.store[k]).filter(Boolean) };
  const crumbs = list => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: b + u })) });

  if (p === '/') {
    m.ld.push(org, { '@context': 'https://schema.org', '@type': 'WebSite', name: site, url: b + '/', potentialAction: { '@type': 'SearchAction', target: b + '/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } });
    m.body = `<h1>${esc(seo.homeTitle)}</h1><p>${esc(seo.homeDescription)}</p>`;
  } else if (p.startsWith('/p/')) {
    const slug = decodeURIComponent(p.slice(3));
    const [prod] = await q('SELECT * FROM products WHERE slug=? AND active=1', [slug]);
    if (!prod) { m.status = 404; m.title = `Product not found | ${site}`; m.noindex = true; return m; }
    const cat = s.categories.find(c => c.k === prod.category);
    const sizes = json(prod.sizes, null), imgs = [prod.image_url, ...json(prod.images, [])].filter(Boolean).map(u => new URL(u, b).href);
    m.title = prod.meta_title || `${prod.name} | ${site}`;
    m.description = prod.meta_description || clip(prod.description, 158);
    m.type = 'product';
    if (imgs[0]) m.image = imgs[0];
    const offer = price => ({ '@type': 'Offer', price: Number(price).toFixed(2), priceCurrency: 'CAD', availability: prod.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: m.url, itemCondition: 'https://schema.org/NewCondition',
      shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'CA' } } });
    m.ld.push({
      '@context': 'https://schema.org', '@type': 'Product', name: prod.name, description: prod.description, sku: prod.sku || undefined, gtin: prod.barcode || undefined,
      brand: { '@type': 'Brand', name: prod.brand || site }, category: cat ? cat.name : prod.category, image: imgs.length ? imgs : undefined,
      weight: prod.weight_g ? { '@type': 'QuantitativeValue', value: prod.weight_g, unitCode: 'GRM' } : undefined,
      offers: sizes && sizes.length > 1 ? { '@type': 'AggregateOffer', priceCurrency: 'CAD', lowPrice: Math.min(...sizes.map(x => x[1])).toFixed(2), highPrice: Math.max(...sizes.map(x => x[1])).toFixed(2), offerCount: sizes.length, availability: prod.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } : offer(sizes ? sizes[0][1] : prod.price),
    });
    m.ld.push(crumbs([['Home', '/'], ...(cat ? [[cat.name, '/c/' + cat.k]] : []), [prod.name, p]]));
    m.extra = `<meta property="product:price:amount" content="${esc(Number(sizes ? sizes[0][1] : prod.price).toFixed(2))}"><meta property="product:price:currency" content="CAD">${prod.keywords ? `<meta name="keywords" content="${esc(prod.keywords)}">` : ''}`;
    m.body = `<nav><a href="/">Home</a>${cat ? ` / <a href="/c/${esc(cat.k)}">${esc(cat.name)}</a>` : ''}</nav><h1>${esc(prod.name)}</h1>${prod.image_url ? `<img src="${esc(prod.image_url)}" alt="${esc(prod.image_alt || prod.name)}" width="400" height="400">` : ''}<p>${esc(prod.description)}</p><p>${esc(Number(sizes ? sizes[0][1] : prod.price).toFixed(2))} CAD</p>${json(prod.features, []).length ? `<ul>${json(prod.features, []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}`;
  } else if (p.startsWith('/c/')) {
    const cat = s.categories.find(c => c.k === p.slice(3));
    if (!cat) { m.status = 404; m.noindex = true; m.title = `Page not found | ${site}`; return m; }
    const prods = await q('SELECT name, slug FROM products WHERE active=1 AND category=? ORDER BY sort_order, id', [cat.k]);
    m.title = `${cat.name} for dogs & cats | ${site}`;
    m.description = clip(`${cat.blurb || cat.name}. Shop ${prods.length} products at ${site}, shipped across Canada and to the US with tracking.`, 158);
    m.ld.push(crumbs([['Home', '/'], [cat.name, p]]));
    m.body = `<h1>${esc(cat.name)}</h1><p>${esc(cat.blurb || '')}</p><ul>${prods.map(x => `<li><a href="/p/${esc(x.slug)}">${esc(x.name)}</a></li>`).join('')}</ul>`;
  } else if (STATIC[p]) {
    const [t, d, hide] = STATIC[p];
    m.title = `${t} | ${site}`; if (d) m.description = d; m.noindex = !!hide;
    m.body = `<h1>${esc(t)}</h1>${d ? `<p>${esc(d)}</p>` : ''}`;
  } else {
    m.status = 404; m.noindex = true; m.title = `Page not found | ${site}`;
  }
  m.site = site; m.seo = seo;
  return m;
}

function render(m) {
  const seo = m.seo || {};
  const head = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    m.noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${esc(m.url)}">`,
    `<meta property="og:site_name" content="${esc(m.site || 'Tail Trail')}">`, `<meta property="og:type" content="${m.type}">`,
    `<meta property="og:title" content="${esc(m.title)}">`, `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${esc(m.url)}">`, `<meta property="og:image" content="${esc(m.image)}">`, '<meta property="og:locale" content="en_CA">',
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.description)}">`, `<meta name="twitter:image" content="${esc(m.image)}">`,
    seo.googleVerify ? `<meta name="google-site-verification" content="${esc(seo.googleVerify)}">` : '',
    seo.bingVerify ? `<meta name="msvalidate.01" content="${esc(seo.bingVerify)}">` : '',
    m.extra || '', ...m.ld.map(ld),
  ].filter(Boolean).join('\n');
  return TEMPLATE
    .replace(/<title>[^<]*<\/title>\s*<meta name="description"[^>]*>/, head)
    .replace('<!--SSR-->', m.body ? `<div class="ssr">${m.body}</div>` : '');
}

async function page(req, res) {
  try {
    const m = await pageMeta(req);
    res.status(m.status).set('Cache-Control', 'no-cache').type('html').send(render(m));
  } catch (e) {
    console.error('Page render failed', e.message);
    res.status(200).type('html').send(TEMPLATE.replace('<!--SSR-->', ''));
  }
}

async function sitemap(req, res) {
  const b = base(req), s = await allSettings();
  const prods = await q('SELECT slug, updated_at FROM products WHERE active=1 ORDER BY sort_order, id');
  const url = (u, d, pr) => `<url><loc>${esc(b + u)}</loc>${d ? `<lastmod>${new Date(d).toISOString().slice(0, 10)}</lastmod>` : ''}<priority>${pr}</priority></url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
    url('/', null, '1.0'), url('/shop', null, '0.9'), url('/shop/dogs', null, '0.8'), url('/shop/cats', null, '0.8'), url('/deals', null, '0.7'),
    ...s.categories.filter(c => c.on).map(c => url('/c/' + c.k, null, '0.8')),
    ...prods.map(p => url('/p/' + p.slug, p.updated_at, '0.7')), url('/help', null, '0.4'),
  ].join('')}</urlset>`;
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(xml);
}

function robots(req, res) {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /setup\nDisallow: /api/\nDisallow: /checkout\nDisallow: /thanks\n\nSitemap: ${base(req)}/sitemap.xml\n`);
}

module.exports = { page, sitemap, robots };
