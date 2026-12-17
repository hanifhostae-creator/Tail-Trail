// Cache busting: every /css/*.css and /js/*.js link in a page gets ?v=<hash of that file>,
// so after a deploy browsers and hosting caches fetch the new files instead of mixing old and new.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PUB = path.join(__dirname, '..', 'public');
const hashes = {};
const hashOf = rel => {
  if (!(rel in hashes)) {
    try { hashes[rel] = crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB, rel))).digest('hex').slice(0, 10); }
    catch { hashes[rel] = ''; }
  }
  return hashes[rel];
};

const version = html => html.replace(/(href|src)="(\/(?:css|js)\/[\w.-]+\.(?:css|js))"/g, (m, attr, url) => {
  const h = hashOf(url.slice(1));
  return h ? `${attr}="${url}?v=${h}"` : m;
});

const pages = {};
// Sends public/<dir>/index.html with versioned asset links (read once per process).
const sendPage = (dir, res) => {
  if (!pages[dir]) pages[dir] = version(fs.readFileSync(path.join(PUB, dir, 'index.html'), 'utf8'));
  res.set('Cache-Control', 'no-cache').type('html').send(pages[dir]);
};

module.exports = { version, sendPage };
