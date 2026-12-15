const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const config = require('./config');
const { SEED_PRODUCTS, DEFAULT_SETTINGS } = require('./catalog');

// The pool is made the first time it is needed, so the server can start before
// the database details are known (the /setup page fills them in).
const POOL_OPTS = { waitForConnections: true, connectionLimit: 10, charset: 'utf8mb4', decimalNumbers: true, timezone: 'Z' };
let _pool = null;
const getPool = () => (_pool ||= mysql.createPool({ ...config.db, ...POOL_OPTS }));
const pool = {
  query: (...a) => getPool().query(...a),
  getConnection: () => getPool().getConnection(),
};

// Try a set of database details without keeping the connection.
async function testConnection(db) {
  const conn = await mysql.createConnection({ ...db, charset: 'utf8mb4', connectTimeout: 10000 });
  try { await conn.query('SELECT 1'); } finally { await conn.end(); }
}
async function resetPool() { const p = _pool; _pool = null; if (p) await p.end().catch(() => {}); }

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

const ADDED_COLUMNS = [
  ['products', 'slug', "VARCHAR(200) NULL"], ['products', 'sku', "VARCHAR(60) NULL"], ['products', 'barcode', "VARCHAR(60) NULL"],
  ['products', 'brand', "VARCHAR(80) NULL"], ['products', 'weight_g', "INT NULL"], ['products', 'cost', "DECIMAL(10,2) NULL"],
  ['products', 'low_stock', "INT NULL"], ['products', 'images', "TEXT NULL"], ['products', 'meta_title', "VARCHAR(160) NULL"],
  ['products', 'meta_description', "VARCHAR(320) NULL"], ['products', 'keywords', "VARCHAR(300) NULL"], ['products', 'image_alt', "VARCHAR(200) NULL"],
  ['orders', 'stock_taken', "TINYINT(1) NOT NULL DEFAULT 0"], ['orders', 'cod_fee', "DECIMAL(10,2) NOT NULL DEFAULT 0"],
];

const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'product';
async function uniqueSlug(name, id = 0) {
  const base = slugify(name);
  for (let i = 1; ; i++) {
    const s = i === 1 ? base : `${base}-${i}`;
    const [hit] = await q('SELECT id FROM products WHERE slug=? AND id<>?', [s, id]);
    if (!hit) return s;
  }
}

// Changes stock and writes the reason to the stock history. `run` lets it join a transaction.
async function adjustStock(productId, delta, reason, who = '', run = q) {
  if (!delta) return;
  await run('UPDATE products SET stock=GREATEST(0, stock+?) WHERE id=?', [delta, productId]);
  const [p] = await run('SELECT stock FROM products WHERE id=?', [productId]);
  if (p) await run('INSERT INTO stock_log (product_id, delta, stock_after, reason, who) VALUES (?,?,?,?,?)', [productId, delta, p.stock, String(reason).slice(0, 160), String(who).slice(0, 190)]);
}

const json = (v, d) => {
  if (v == null || v === '') return d;
  try { return JSON.parse(v); } catch { return d; }
};

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
async function getSetting(k) {
  const r = await q('SELECT v FROM settings WHERE k=?', [k]);
  const d = DEFAULT_SETTINGS[k], v = r.length ? json(r[0].v, d) : d;
  // New fields added in later versions get their default values.
  return isObj(d) && isObj(v) ? { ...d, ...v } : v;
}
async function setSetting(k, v) {
  await q('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [k, JSON.stringify(v)]);
}
async function allSettings() {
  const out = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) out[k] = await getSetting(k);
  return out;
}

async function migrate({ log = console.log, admin = config.admin } = {}) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    .replace(/^--.*$/gm, '')
    .split(';').map(s => s.trim()).filter(Boolean);
  for (const s of sql) await q(s);

  // Columns added after the first release. Checked one by one so it works on MySQL and MariaDB.
  const cols = await q("SELECT TABLE_NAME t, COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()");
  const has = (t, c) => cols.some(x => x.t === t && x.c === c);
  for (const [t, c, def] of ADDED_COLUMNS) if (!has(t, c)) await q(`ALTER TABLE ${t} ADD COLUMN ${c} ${def}`);
  const idx = await q("SELECT INDEX_NAME n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='products'");
  if (!idx.some(x => x.n === 'idx_products_slug')) await q('CREATE INDEX idx_products_slug ON products (slug)');

  const [{ n: products }] = await q('SELECT COUNT(*) n FROM products');
  if (!products) {
    for (const [i, p] of SEED_PRODUCTS.entries()) {
      await q(`INSERT INTO products (name, category, pet, description, features, sizes, price, compare_at, stock, tag, art, color1, color2, sort_order, slug, sku, brand)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [p.n, p.cat, p.pet, p.d, JSON.stringify(p.f || []), p.sz ? JSON.stringify(p.sz) : null,
          p.sz ? p.sz[0][1] : p.p, p.was || null, p.stock, p.tag || null, p.art, p.c[0], p.c[1], i, slugify(p.n), 'TT-' + String(i + 1).padStart(4, '0'), 'Tail Trail']);
    }
    log(`Seeded ${SEED_PRODUCTS.length} starter products`);
  }

  // Give every product a web address (slug) and SKU.
  for (const p of await q("SELECT id, name FROM products WHERE slug IS NULL OR slug=''")) await q('UPDATE products SET slug=? WHERE id=?', [await uniqueSlug(p.name, p.id), p.id]);
  await q("UPDATE products SET sku=CONCAT('TT-', LPAD(id, 4, '0')) WHERE sku IS NULL OR sku=''");

  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    await q('INSERT IGNORE INTO settings (k, v) VALUES (?, ?)', [k, JSON.stringify(v)]);
  }
  await q("INSERT IGNORE INTO discount_codes (code, percent) VALUES ('WELCOME10', 10)");

  const [{ n: admins }] = await q('SELECT COUNT(*) n FROM admins');
  if (!admins) {
    if (admin.email && admin.password) {
      await q('INSERT INTO admins (email, name, password_hash) VALUES (?,?,?)',
        [admin.email.toLowerCase(), 'Owner', await bcrypt.hash(admin.password, 12)]);
      log(`Created admin account ${admin.email}`);
    } else {
      log('WARNING: no admin account yet. Open /setup to create one.');
    }
  }
}

module.exports = { pool, testConnection, resetPool, slugify, uniqueSlug, adjustStock, q, tx, json, getSetting, setSetting, allSettings, migrate };
