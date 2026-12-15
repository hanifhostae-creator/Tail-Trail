(() => {
  const $ = id => document.getElementById(id);
  const form = $('setup'), err = $('err'), go = $('go');
  const fields = ['dbName', 'dbUser', 'dbPassword', 'dbHost', 'dbPort', 'adminEmail', 'adminPassword', 'appUrl'];
  const show = (msg, field) => {
    err.textContent = msg; err.hidden = !msg;
    if (msg) { err.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (field && $(field)) $(field).focus(); }
  };
  fetch('/api/setup').then(r => r.json()).then(s => {
    if (!s.open) { location.href = '/admin/'; return; }
    if (!$('appUrl').value) $('appUrl').value = s.suggestedUrl.startsWith('http://localhost') ? '' : s.suggestedUrl.replace(/^http:/, 'https:');
  }).catch(() => {});
  form.addEventListener('submit', async e => {
    e.preventDefault();
    show('');
    const body = Object.fromEntries(fields.map(f => [f, $(f).value]));
    go.disabled = true; go.textContent = 'Connecting to the database…';
    try {
      const r = await fetch('/api/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(d.error || 'Setup failed'), { field: d.field });
      form.hidden = true; $('done').hidden = false;
    } catch (x) {
      show(x.message, x.field);
    } finally {
      go.disabled = false; go.textContent = 'Connect and finish setup';
    }
  });
})();
