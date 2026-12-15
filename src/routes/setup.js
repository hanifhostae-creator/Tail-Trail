// First-run setup: the owner enters the database details and the admin login in the
// browser. Works only while the store has no database details; afterwards it is closed.
const express = require('express');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const config = require('../config');
const db = require('../db');

const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);

module.exports = state => {
  const router = express.Router();
  let busy = false;

  router.get('/', (req, res) => res.json({
    open: state.mode === 'setup',
    suggestedUrl: `${req.protocol}://${req.get('host')}`,
  }));

  const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many tries. Wait 15 minutes.' } });

  router.post('/', limit, async (req, res) => {
    if (state.mode !== 'setup') return res.status(403).json({ error: 'This store is already set up. Sign in at /admin.' });
    if (busy) return res.status(409).json({ error: 'Setup is already running. Wait a moment.' });
    const b = req.body || {};
    const dbc = {
      host: str(b.dbHost, 190) || 'localhost', port: Number(str(b.dbPort, 6) || 3306),
      database: str(b.dbName, 64), user: str(b.dbUser, 64), password: String(b.dbPassword ?? ''),
    };
    const adminEmail = str(b.adminEmail, 190).toLowerCase(), adminPassword = String(b.adminPassword ?? '');
    const appUrl = str(b.appUrl, 190).replace(/\/+$/, '');

    if (!dbc.database || !dbc.user) return res.status(400).json({ error: 'Enter the database name and database user.', field: 'dbName' });
    if (!Number.isInteger(dbc.port) || dbc.port < 1 || dbc.port > 65535) return res.status(400).json({ error: 'The port is usually 3306.', field: 'dbPort' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) return res.status(400).json({ error: 'Enter a valid admin email.', field: 'adminEmail' });
    if (adminPassword.length < 10) return res.status(400).json({ error: 'The admin password needs at least 10 characters.', field: 'adminPassword' });
    if (appUrl && !/^https?:\/\/[^\s/]+$/.test(appUrl)) return res.status(400).json({ error: 'The website address looks like https://tailtrail.co', field: 'appUrl' });

    busy = true;
    try {
      try {
        await db.testConnection(dbc);
      } catch (e) {
        const why = {
          ER_ACCESS_DENIED_ERROR: 'The database user or password is wrong.',
          ER_DBACCESS_DENIED_ERROR: 'This user has no access to that database. In hPanel, make sure the user belongs to the database.',
          ER_BAD_DB_ERROR: 'There is no database with that name.',
          ENOTFOUND: 'The database host was not found. On Hostinger it is usually localhost.',
          ECONNREFUSED: 'Nothing answered at that host and port. On Hostinger use localhost and 3306.',
          ETIMEDOUT: 'The database host did not answer in time.',
        }[e.code] || 'Could not connect: ' + e.message;
        return res.status(400).json({ error: why });
      }

      let file;
      try {
        file = config.saveLocal({
          dbHost: dbc.host, dbPort: String(dbc.port), dbName: dbc.database, dbUser: dbc.user, dbPassword: dbc.password,
          jwtSecret: config.jwtSecret || crypto.randomBytes(32).toString('hex'), ...(appUrl ? { appUrl } : {}),
        });
      } catch (e) {
        return res.status(500).json({ error: e.message });
      }

      await db.resetPool();
      await db.migrate({ admin: { email: adminEmail, password: adminPassword } });
      // The database may already hold admins from an earlier install: add this login too.
      const [found] = await db.q('SELECT id FROM admins WHERE email=?', [adminEmail]);
      if (!found) {
        const bcrypt = require('bcryptjs');
        await db.q('INSERT INTO admins (email, name, password_hash) VALUES (?,?,?)', [adminEmail, 'Owner', await bcrypt.hash(adminPassword, 12)]);
      }
      state.mode = 'ready'; state.error = '';
      console.log('Setup finished. Settings saved to', file);
      res.json({ ok: true });
    } catch (e) {
      console.error('Setup failed:', e);
      res.status(500).json({ error: 'Setup failed: ' + e.message });
    } finally {
      busy = false;
    }
  });

  return router;
};
