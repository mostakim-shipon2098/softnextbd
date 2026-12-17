// Integration test. Needs a MongoDB; uses a throwaway database whose name must end in _test (it is wiped).
process.env.CEO_PASSWORD = 'ceo-pass'; process.env.EDITOR_PASSWORD = 'ed-pass'; process.env.SALES_PASSWORD = 'sa-pass';
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/softnext_test';
if (!/_test$/.test(new URL(uri).pathname.slice(1))) { console.error('Refusing to run: database name must end with _test'); process.exit(1); }
const mongoose = require('mongoose'), { app, seed } = require('./index');
const ok = (c, m) => { if (!c) throw new Error('FAILED: ' + m); };
(async () => {
  await mongoose.connect(uri); await mongoose.connection.dropDatabase(); await seed();
  const srv = app.listen(0), base = `http://127.0.0.1:${srv.address().port}/api`;
  const call = (ck, m, p, b) => fetch(base + p, { method: m, headers: { ...(ck ? { cookie: ck } : {}), 'x-requested-with': 'softnext', ...(b && !(b instanceof FormData) ? { 'content-type': 'application/json' } : {}) }, body: b instanceof FormData ? b : b && JSON.stringify(b) });
  const login = async (e, p) => { const r = await call(null, 'POST', '/auth/login', { email: e, password: p }); ok(r.status === 200, 'login ' + e); return r.headers.get('set-cookie').split(';')[0]; };
  const fd = o => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
  ok((await call(null, 'GET', '/finance/accounts')).status === 401, 'anonymous blocked');
  ok((await call(null, 'POST', '/auth/login', { email: 'x@x.com', password: 'bad' })).status === 401, 'bad login');
  const c = await login('mysoftnextbd@gmail.com', 'ceo-pass');
  ok((await fetch(base + '/finance/tx', { method: 'POST', headers: { cookie: c } })).status === 403, 'csrf header required');
  const A = Object.fromEntries((await (await call(c, 'GET', '/finance/accounts')).json()).map(a => [a.name, a.id]));
  const add = async (o, file) => { const f = fd(o); if (file) f.append('receipt', ...file); return call(c, 'POST', '/finance/tx', f); };
  ok((await add({ kind: 'income', date: '2026-12-01', category: 'Client payment', amount: '50,000.50', account: A.Bank, status: 'paid' })).status === 201, 'add income');
  const pend = await (await add({ kind: 'income', date: '2026-12-02', category: 'Project payment', amount: '20000', account: A.Bank, status: 'pending' })).json();
  const ex = await add({ kind: 'expense', date: '2026-12-03', category: 'Facebook Ads', amount: '7500', account: A.Bank }, [new Blob(['%PDF-1'], { type: 'application/pdf' }), 'r.pdf']); ok(ex.status === 201, 'add expense with receipt');
  const exId = (await ex.json())._id; ok((await call(c, 'GET', '/finance/receipt/' + exId)).status === 200, 'receipt download');
  ok((await add({ kind: 'expense', date: '2026-12-03', category: 'X', amount: '5', account: A.Bank }, [new Blob(['x']), 'm.exe'])).status === 400, 'bad file type rejected');
  ok((await add({ kind: 'expense', date: '2026-12-03', category: 'X', amount: '-5', account: A.Bank })).status === 400, 'negative amount rejected');
  ok((await call(c, 'POST', '/finance/transfer', { date: '2026-12-04', from: A.Bank, to: A.Cash, amount: '10000' })).status === 201, 'transfer');
  ok((await call(c, 'POST', '/finance/transfer', { date: '2026-12-04', from: A.Cash, to: A.Bank, amount: '99999' })).status === 400, 'overdraft transfer rejected');
  let d = await (await call(c, 'GET', '/finance/dashboard')).json(); const bal = n => d.accounts.find(a => a.name === n).balance;
  ok(d.all.i === 5000050 && d.all.e === 750000 && d.all.o === 2000000, 'dashboard totals (transfers excluded, pending = outstanding)');
  ok(bal('Bank') === 3250050 && bal('Cash') === 1000000, 'account balances');
  ok((await call(c, 'DELETE', '/finance/tx/' + pend._id)).status === 200, 'delete'); d = await (await call(c, 'GET', '/finance/dashboard')).json(); ok(d.all.o === 0, 'outstanding cleared');
  for (const [e, p] of [['editor@softnextbd.com', 'ed-pass'], ['sales@softnextbd.com', 'sa-pass']]) {
    const k = await login(e, p);
    for (const path of ['/finance/dashboard', '/finance/accounts', '/finance/receipt/' + exId]) ok((await call(k, 'GET', path)).status === 403, `${e} blocked from ${path}`);
    ok((await call(k, 'DELETE', '/finance/tx/' + exId)).status === 403, e + ' cannot delete');
  }
  console.log('ALL TESTS PASSED'); srv.close(); await mongoose.disconnect();
})().catch(e => { console.error(e.message); process.exit(1); });
