// Settings come from environment variables first, then from a private config file
// that the setup page and the admin panel write. The file lives outside the
// web folder, so redeploying the code keeps it.
require('dotenv').config();
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const CANDIDATES = [
  process.env.CONFIG_FILE,
  path.join(os.homedir(), '.tailtrail', 'config.json'),
  path.join(__dirname, '..', 'data', 'config.json'),
].filter(Boolean);

let local = {};
let localPath = CANDIDATES.find(p => fs.existsSync(p)) || null;
if (localPath) {
  try { local = JSON.parse(fs.readFileSync(localPath, 'utf8')); } catch (e) { console.error('Could not read', localPath, e.message); }
}

function saveLocal(patch) {
  const next = { ...local, ...patch };
  for (const k of Object.keys(next)) if (next[k] === null) delete next[k];
  const tries = localPath ? [localPath, ...CANDIDATES.filter(p => p !== localPath)] : CANDIDATES;
  for (const p of tries) {
    try {
      fs.mkdirSync(path.dirname(p), { recursive: true, mode: 0o700 });
      fs.writeFileSync(p, JSON.stringify(next, null, 2), { mode: 0o600 });
      local = next; localPath = p;
      return p;
    } catch (e) { /* try the next place */ }
  }
  throw new Error('No writable place for the settings file. Set CONFIG_FILE to a writable path.');
}

// Environment variable wins; otherwise the saved value; otherwise the default.
const get = (envKey, localKey, d = '') => String(process.env[envKey] ?? local[localKey] ?? d).trim();
const fromEnv = k => process.env[k] != null && process.env[k] !== '';

const config = {
  get port() { return Number(process.env.PORT || 3000); },
  get production() { return process.env.NODE_ENV === 'production'; },
  get appUrl() { return get('APP_URL', 'appUrl').replace(/\/+$/, ''); },
  get db() {
    return {
      host: get('DB_HOST', 'dbHost', 'localhost'), port: Number(get('DB_PORT', 'dbPort', '3306')),
      user: get('DB_USER', 'dbUser'), password: get('DB_PASSWORD', 'dbPassword'), database: get('DB_NAME', 'dbName'),
    };
  },
  get dbConfigured() { const d = this.db; return !!(d.user && d.database); },
  get jwtSecret() {
    let s = get('JWT_SECRET', 'jwtSecret');
    if (!s) { s = crypto.randomBytes(32).toString('hex'); try { saveLocal({ jwtSecret: s }); } catch { /* keep in memory */ local.jwtSecret = s; } }
    return s;
  },
  get admin() { return { email: get('ADMIN_EMAIL', 'adminEmail'), password: get('ADMIN_PASSWORD', 'adminPassword') }; },
  get stripe() { return { secret: get('STRIPE_SECRET_KEY', 'stripeSecret'), webhookSecret: get('STRIPE_WEBHOOK_SECRET', 'stripeWebhookSecret') }; },
  get paypal() { return { clientId: get('PAYPAL_CLIENT_ID', 'paypalClientId'), secret: get('PAYPAL_CLIENT_SECRET', 'paypalSecret'), mode: get('PAYPAL_MODE', 'paypalMode', 'sandbox') }; },
  get smtp() {
    return {
      host: get('SMTP_HOST', 'smtpHost'), port: Number(get('SMTP_PORT', 'smtpPort', '465')), user: get('SMTP_USER', 'smtpUser'),
      password: get('SMTP_PASSWORD', 'smtpPassword'), from: get('MAIL_FROM', 'mailFrom') || get('SMTP_USER', 'smtpUser'),
    };
  },
  get anthropicKey() { return get('ANTHROPIC_API_KEY', 'anthropicKey'); },
  get carrierKeys() { return local.carrierKeys || {}; },
  get notifyEmail() { return get('ORDER_NOTIFY_EMAIL', 'notifyEmail'); },
  get uploadDir() { return get('UPLOAD_DIR', 'uploadDir', path.join(os.homedir(), '.tailtrail', 'uploads')); },
  get localPath() { return localPath; },
  fromEnv,
  saveLocal,
};

module.exports = config;
