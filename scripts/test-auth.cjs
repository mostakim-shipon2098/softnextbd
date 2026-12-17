process.env.JWT_SECRET = 'x'.repeat(40); process.env.CEO_EMAIL = 'Boss@Softnextbd.com'; process.env.CEO_PASSWORD = 'correct horse battery';
const login = require('../api/auth/login'), me = require('../api/auth/me'), out = require('../api/auth/logout');
const ok = (c, m) => { if (!c) { console.error('FAILED: ' + m); process.exit(1); } };
const call = (h, method, body, headers = {}) => new Promise(r => { const res = { hd: {}, setHeader(k, v) { this.hd[k] = v; }, status(c) { this.c = c; return this; }, json(b) { r({ c: this.c, b, hd: this.hd }); return this; } }; h({ method, body, headers }, res); });
const X = { 'x-requested-with': 'softnext' };
(async () => {
  ok((await call(login, 'POST', { email: 'boss@softnextbd.com', password: 'correct horse battery' })).c === 403, 'csrf header required');
  ok((await call(login, 'POST', { email: 'boss@softnextbd.com', password: 'wrong' }, X)).c === 401, 'wrong password');
  ok((await call(login, 'POST', { email: 'nobody@x.com', password: 'correct horse battery' }, X)).c === 401, 'unknown email');
  const g = await call(login, 'POST', { email: 'boss@softnextbd.com', password: 'correct horse battery' }, X); ok(g.c === 200 && g.b.role === 'ceo', 'good login (email is case-insensitive)');
  const ck = g.hd['Set-Cookie']; ok(/HttpOnly/.test(ck) && /Secure/.test(ck) && /SameSite=Lax/.test(ck), 'cookie flags');
  ok((await call(me, 'GET', null, { cookie: ck.split(';')[0] })).c === 200, 'me with cookie'); ok((await call(me, 'GET', null, {})).c === 401, 'me without cookie');
  ok((await call(me, 'GET', null, { cookie: 'token=garbage' })).c === 401, 'me with bad token');
  ok((await call(out, 'POST', null, X)).hd['Set-Cookie'].includes('Max-Age=0'), 'logout clears cookie');
  delete process.env.JWT_SECRET; ok((await call(login, 'POST', { email: 'boss@softnextbd.com', password: 'correct horse battery' }, X)).c === 500, 'unconfigured server fails closed');
  console.log('ALL AUTH TESTS PASSED');
})();
