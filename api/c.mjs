export default function handler(req, res) {
  const id = String(req.query?.code ?? '');
  const ok = /^[A-Za-z0-9]{20}$/.test(id);
  const k = String(req.query?.k ?? '');
  const extra = /^[A-Za-z0-9]{20}$/.test(k) ? `?k=${k}` : '';
  res.status(ok ? 200 : 404);
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('x-content-type-options', 'nosniff');
  res.send(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Playlist bareng · Aurely</title>
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:#121212;color:#eef;font:16px/1.5 system-ui,sans-serif;text-align:center}main{padding:24px;max-width:360px}a{display:block;margin-top:12px;padding:14px;border-radius:999px;background:#1db954;color:#06140b;font-weight:600;text-decoration:none}a+a{background:#262626;color:#eef}</style></head><body><main>
<h1>${ok ? 'Kamu diajak bikin playlist bareng' : 'Tautan tidak valid'}</h1>
${ok ? `<p>Buka di Aurely untuk menerima undangan.</p><a href="intent://c/${id}${extra}#Intent;scheme=aurely;package=id.my.aurely.app;end">Buka di Aurely</a>` : ''}
<a href="/">Unduh Aurely</a></main></body></html>`);
}
