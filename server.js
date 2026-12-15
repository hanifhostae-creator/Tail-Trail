// Tail Trail store server: Express + MySQL.
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const config = require('./src/config');
const { migrate, pool } = require('./src/db');

const missing = ['DB_USER', 'DB_NAME', 'JWT_SECRET'].filter(k => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env (or add them in your host's panel).`);
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'"],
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

app.use('/api', require('./src/routes/store'));
app.use('/api/admin', require('./src/routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

fs.mkdirSync(config.uploadDir, { recursive: true });
app.use('/uploads', express.static(config.uploadDir, { maxAge: '30d', immutable: true }));
app.get('/admin', (req, res, next) => (req.originalUrl.split('?')[0] === '/admin' ? res.redirect('/admin/') : next()));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: config.production ? '1h' : 0 }));
app.get('/healthz', async (req, res) => { await pool.query('SELECT 1'); res.json({ ok: true }); });
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Something went wrong. Please try again.' });
});

migrate()
  .then(() => app.listen(config.port, () => console.log(`Tail Trail running on port ${config.port}`)))
  .catch(e => {
    console.error('Could not connect to the database. Check DB_HOST, DB_USER, DB_PASSWORD and DB_NAME.\n', e.message);
    process.exit(1);
  });
