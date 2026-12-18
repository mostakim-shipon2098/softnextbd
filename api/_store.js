// Website content (banners + products) kept as one JSON file in Vercel Blob. Falls back to the built-in defaults.
const crypto = require('crypto'), { put, list } = require('@vercel/blob'), DEF = require('../content.default.json');
const PATH = 'site/content.json', configured = () => !!process.env.BLOB_READ_WRITE_TOKEN;
async function read() {
  if (!configured()) return { data: DEF, stored: false };
  try {
    const { blobs } = await list({ prefix: PATH, limit: 1 }); if (!blobs.length) return { data: DEF, stored: false };
    const r = await fetch(blobs[0].url + '?v=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status);
    return { data: await r.json(), stored: true };
  } catch (e) { console.error('content read failed:', e.message); return { data: DEF, stored: false, error: true }; }
}
async function write(d) {
  if (!configured()) throw Object.assign(new Error('NO_STORE'), { code: 'NO_STORE' });
  await put(PATH, JSON.stringify(d), { access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 });
}
const S = (v, n) => String(v ?? '').trim().slice(0, n);
const okImg = u => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[\w\-./%]+$/i.test(u) ? u : '';
const okLink = u => /^(\/(?!\/)[\w\-./?=&%#]*|https:\/\/[^\s"'<>]+)$/.test(u) ? u : '';
const uniq = (list_, v) => { let id = S(v, 40).toLowerCase().replace(/[^a-z0-9-]/g, '') || crypto.randomBytes(4).toString('hex'); while (list_.some(x => x.id === id)) id += '-' + crypto.randomBytes(2).toString('hex'); return id; };
function clean(d) {
  const banners = [], products = [];
  for (const b of (Array.isArray(d?.banners) ? d.banners : []).slice(0, 10)) { if (!S(b?.title, 80)) continue;
    banners.push({ id: uniq(banners, b.id), title: S(b.title, 80), subtitle: S(b.subtitle, 160), cta: S(b.cta, 30), link: okLink(S(b.link, 300)), image: okImg(S(b.image, 500)), active: b.active !== false }); }
  for (const p of (Array.isArray(d?.products) ? d.products : []).slice(0, 12)) { if (!S(p?.name, 60)) continue;
    products.push({ id: uniq(products, p.id), name: S(p.name, 60), price: S(p.price, 30), short: S(p.short, 300), features: (Array.isArray(p.features) ? p.features : []).map(f => S(f, 80)).filter(Boolean).slice(0, 10),
      color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#7c5cff', image: okImg(S(p.image, 500)), shot: [0, 1, 2, 3].includes(p.shot) ? p.shot : null, mock: ['ecom', 'lms', 'erp', 'gps'].includes(p.mock) ? p.mock : '', active: p.active !== false }); }
  return { banners, products };
}
module.exports = { read, write, clean, configured };
