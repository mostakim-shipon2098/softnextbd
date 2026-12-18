// Tests the content API with an in-memory fake of Vercel Blob.
process.env.JWT_SECRET = 'x'.repeat(40); process.env.CEO_EMAIL = 'boss@x.com'; process.env.CEO_PASSWORD = 'pw'; process.env.EDITOR_EMAIL = 'ed@x.com'; process.env.EDITOR_PASSWORD = 'pw2'; process.env.BLOB_READ_WRITE_TOKEN = 't';
const store = new Map(), H = 'https://abc.public.blob.vercel-storage.com/', Module = require('module'), orig = Module._load;
const fake = { put: async (p, b) => { store.set(p, Buffer.from(b)); return { url: H + p }; }, list: async ({ prefix }) => ({ blobs: [...store.keys()].filter(k => k.startsWith(prefix)).map(k => ({ url: H + k })) }) };
Module._load = function (r, ...a) { return r === '@vercel/blob' ? fake : orig.call(this, r, ...a); };
global.fetch = async u => ({ ok: true, json: async () => JSON.parse(store.get(String(u).replace(H, '').split('?')[0]).toString()) });
const jwt = require('jsonwebtoken'), content = require('../api/content'), upload = require('../api/upload');
const ok = (c, m) => { if (!c) { console.error('FAILED: ' + m); process.exit(1); } };
const call = (h, method, body, headers = {}, query = {}) => new Promise(r => { const res = { hd: {}, setHeader(k, v) { this.hd[k] = v; }, status(c) { this.c = c; return this; }, json(b) { r({ c: this.c, b, hd: this.hd }); return this; } }; h({ method, body, headers, query }, res); });
const X = { 'x-requested-with': 'softnext' }, tok = id => ({ ...X, cookie: 'token=' + jwt.sign({ id }, process.env.JWT_SECRET) }), CEO = tok('ceo'), ED = tok('editor');
(async () => {
  let g = await call(content, 'GET'); ok(g.c === 200 && g.b.banners.length === 3 && g.b.products.length === 4 && g.b.stored === false, 'defaults served publicly');
  ok((await call(content, 'GET', null, {}, { all: '1' })).c === 401, 'all=1 needs sign in'); ok((await call(content, 'GET', null, ED, { all: '1' })).c === 401, 'editor cannot read admin view');
  ok((await call(content, 'PUT', {}, X)).c === 401, 'anonymous cannot save'); ok((await call(content, 'PUT', {}, { cookie: CEO.cookie })).c === 403, 'csrf header required');
  ok((await call(content, 'PUT', { banners: [], products: [] }, ED)).c === 401, 'editor cannot save');
  const evil = { banners: [{ id: 'A b!', title: '<img onerror=x>', link: 'javascript:alert(1)', image: 'https://evil.com/x.png', active: true }, { title: '' }, { id: 'a-b', title: 'Second', link: '/products', image: H + 'uploads/a.png', active: false }],
    products: [{ name: 'P1', price: '৳1', features: ['a', '', 'b'], color: 'red', image: 'http://x', shot: 9, mock: 'bad' }, { name: ' ' }] };
  const p = await call(content, 'PUT', evil, CEO); ok(p.c === 200, 'save ok');
  ok(p.b.banners.length === 2 && p.b.banners[0].link === '' && p.b.banners[0].image === '' && p.b.banners[1].image.startsWith(H), 'banner links/images sanitised');
  ok(p.b.products.length === 1 && p.b.products[0].color === '#7c5cff' && p.b.products[0].shot === null && p.b.products[0].mock === '' && p.b.products[0].features.length === 2, 'product fields sanitised');
  g = await call(content, 'GET'); ok(g.b.banners.length === 1 && g.b.banners[0].title === '<img onerror=x>' && g.b.stored, 'public sees only active + stored data'); ok(g.hd['Cache-Control'].includes('s-maxage'), 'public cache header');
  g = await call(content, 'GET', null, CEO, { all: '1' }); ok(g.b.banners.length === 2 && g.hd['Cache-Control'] === 'no-store', 'admin sees inactive, uncached');
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(20)]).toString('base64');
  let u = await call(upload, 'POST', { type: 'image/png', data: png }, CEO); ok(u.c === 200 && /^https:\/\/abc\.public\.blob\.vercel-storage\.com\/uploads\/.+\.png$/.test(u.b.url), 'png upload');
  ok((await call(upload, 'POST', { type: 'image/png', data: Buffer.from('<svg>').toString('base64') }, CEO)).c === 400, 'fake png rejected'); ok((await call(upload, 'POST', { type: 'image/svg+xml', data: png }, CEO)).c === 400, 'svg rejected');
  ok((await call(upload, 'POST', { type: 'image/png', data: png }, ED)).c === 401, 'editor cannot upload'); ok((await call(upload, 'POST', { type: 'image/png', data: png }, X)).c === 401, 'anonymous cannot upload');
  const big = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(3.2 * 2 ** 20)]).toString('base64'); ok((await call(upload, 'POST', { type: 'image/png', data: big }, CEO)).c === 400, 'oversize rejected');
  delete process.env.BLOB_READ_WRITE_TOKEN; ok((await call(content, 'PUT', { banners: [], products: [] }, CEO)).c === 503, 'no storage -> clear 503');
  g = await call(content, 'GET'); ok(g.c === 200 && g.b.products.length === 4, 'public falls back to defaults without storage');
  console.log('ALL CONTENT TESTS PASSED');
})();
