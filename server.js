// Tail Trail store server: Express + MySQL.
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const config = require('./src/config');
const { migrate, pool } = require('./src/db');

// 'setup'  : no database details yet, so only the /setup page works.
// 'db-error': details are saved but the database can't be reached; we keep retrying.
// 'ready'  : the store is running.
const state = { mode: config.dbConfigured ? 'starting' : 'setup', error: '' };

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://www.googletagmanager.com', 'https://connect.facebook.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'", 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com', 'https://www.facebook.com'],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: config.production ? [] : null,
    },
  },
}));
app.use(express.json({ limit: '200kb', verify: (req, res, buf) => { if (req.originalUrl.startsWith('/api/webhooks/')) req.rawBody = buf; } }));
app.use(cookieParser());

// Async route errors go to the error handler instead of crashing the process.
for (const m of ['get', 'post', 'put', 'patch', 'delete']) {
  const orig = express.Router[m];
  express.Router[m] = function (p, ...fns) {
    return orig.call(this, p, ...fns.map(fn => (typeof fn === 'function' && fn.length < 4 ? (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next) : fn)));
  };
}

app.use('/api/setup', require('./src/routes/setup')(state));
app.use((req, res, next) => {
  if (state.mode === 'ready' || req.path.startsWith('/setup') || /\.(css|js|svg|png|ico|woff2?)$/.test(req.path)) return next();
  if (req.path.startsWith('/api/')) return res.status(503).json({ error: 'The store is not set up yet' });
  if (state.mode === 'setup') return res.redirect('/setup/');
  // Never let a browser or the hosting CDN keep this page; it reloads itself until the store is ready.
  res.status(503).set({ 'Cache-Control': 'no-store', 'Retry-After': '5' }).type('html').send(`<!DOCTYPE html><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="5"><title>Tail Trail</title>
    <body style="font-family:system-ui;padding:40px;max-width:560px;margin:auto"><h1>We'll be right back</h1>
    <p>The store is starting up. This page refreshes by itself in a few seconds.</p></body>`);
});
app.get('/setup', (req, res, next) => (req.originalUrl.split('?')[0] === '/setup' ? res.redirect('/setup/') : next()));
app.use('/setup', (req, res, next) => (state.mode === 'setup' ? next() : res.redirect('/admin/')));
app.use('/api', require('./src/routes/store'));
app.use('/api/admin', require('./src/routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

fs.mkdirSync(config.uploadDir, { recursive: true });
app.use('/uploads', express.static(config.uploadDir, { maxAge: '30d', immutable: true }));
app.get('/admin', (req, res, next) => (req.originalUrl.split('?')[0] === '/admin' ? res.redirect('/admin/') : next()));
const seo = require('./src/seo');
app.get('/sitemap.xml', seo.sitemap);
app.get('/robots.txt', seo.robots);
for (const dir of ['admin', 'setup']) app.get(`/${dir}/`, (req, res) => require('./src/assets').sendPage(dir, res));
app.get(['/', '/index.html'], seo.page);
// Versioned links (?v=hash) can be cached for a long time; anything else is revalidated with its ETag.
app.use(express.static(path.join(__dirname, 'public'), { index: false, setHeaders: (res, file, stat) => {
  const v = res.req && res.req.query && res.req.query.v;
  res.set('Cache-Control', v && config.production ? 'public, max-age=31536000, immutable' : 'no-cache');
} }));
app.get('/healthz', async (req, res) => {
  if (state.mode !== 'ready') return res.status(503).json({ ok: false, mode: state.mode });
  await pool.query('SELECT 1'); res.json({ ok: true });
});
// Every other address is a storefront page: the server fills in its search-engine tags (404 when unknown).
app.use((req, res, next) => (req.method === 'GET' ? seo.page(req, res) : next()));

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Something went wrong. Please try again.' });
});

app.listen(config.port, () => {
  console.log(`Tail Trail running on port ${config.port}`);
  if (state.mode === 'setup') console.log('No database details yet: open /setup in your browser to finish setting up.');
  else start();
});

// Right after a deploy the database can take a moment to answer: retry quickly at first, then every 30s.
let tries = 0;
async function start() {
  try {
    await migrate();
    state.mode = 'ready'; state.error = ''; tries = 0;
  } catch (e) {
    state.mode = 'db-error'; state.error = e.message;
    const wait = Math.min(30000, 2000 * 2 ** tries++);
    console.error(`Could not connect to the database (retrying in ${wait / 1000}s):`, e.message);
    setTimeout(start, wait);
  }
}
