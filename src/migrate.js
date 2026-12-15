// Run with: npm run migrate  (the server also runs this on every start)
const { migrate, pool } = require('./db');

migrate()
  .then(() => { console.log('Database is up to date'); return pool.end(); })
  .catch(e => { console.error('Migration failed:', e.message); process.exit(1); });
