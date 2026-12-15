const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const config = require('./config');
const { SEED_PRODUCTS, DEFAULT_SETTINGS } = require('./catalog');

const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  decimalNumbers: true,
  timezone: 'Z',
});

async function q(sql, params) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function tx(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const run = async (sql, params) => (await conn.query(sql, params))[0];
    const out = await fn(run);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

const json = (v, d) => {
  if (v == null || v === '') return d;
  try { return JSON.parse(v); } catch { return d; }
};

async function getSetting(k) {
  const r = await q('SELECT v FROM settings WHERE k=?', [k]);
  return r.length ? json(r[0].v, DEFAULT_SETTINGS[k]) : DEFAULT_SETTINGS[k];
}
async function setSetting(k, v) {
  await q('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [k, JSON.stringify(v)]);
}
async function allSettings() {
  const out = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) out[k] = await getSetting(k);
  return out;
}

async function migrate({ log = console.log } = {}) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    .replace(/^--.*$/gm, '')
    .split(';').map(s => s.trim()).filter(Boolean);
  for (const s of sql) await q(s);

  const [{ n: products }] = await q('SELECT COUNT(*) n FROM products');
  if (!products) {
    for (const [i, p] of SEED_PRODUCTS.entries()) {
      await q(`INSERT INTO products (name, category, pet, description, features, sizes, price, compare_at, stock, tag, art, color1, color2, sort_order)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [p.n, p.cat, p.pet, p.d, JSON.stringify(p.f || []), p.sz ? JSON.stringify(p.sz) : null,
          p.sz ? p.sz[0][1] : p.p, p.was || null, p.stock, p.tag || null, p.art, p.c[0], p.c[1], i]);
    }
    log(`Seeded ${SEED_PRODUCTS.length} starter products`);
  }

  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    await q('INSERT IGNORE INTO settings (k, v) VALUES (?, ?)', [k, JSON.stringify(v)]);
  }
  await q("INSERT IGNORE INTO discount_codes (code, percent) VALUES ('WELCOME10', 10)");

  const [{ n: admins }] = await q('SELECT COUNT(*) n FROM admins');
  if (!admins) {
    if (config.admin.email && config.admin.password) {
      await q('INSERT INTO admins (email, name, password_hash) VALUES (?,?,?)',
        [config.admin.email.toLowerCase(), 'Owner', await bcrypt.hash(config.admin.password, 12)]);
      log(`Created admin account ${config.admin.email}`);
    } else {
      log('WARNING: no admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD and restart.');
    }
  }
}

module.exports = { pool, q, tx, json, getSetting, setSetting, allSettings, migrate };
