const router = require('express').Router(), mongoose = require('mongoose'), multer = require('multer'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const { Account, Category, Tx, Transfer, Log, Receipt } = require('./models'), { wrap } = require('./auth');
const bad = m => Object.assign(new Error(m), { status: 400 });
const MIME = { '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }, ext = f => path.extname(f.originalname).toLowerCase();
// Receipts live in MongoDB (works on Vercel, which has no persistent disk). Vercel request bodies are capped at ~4.5 MB.
const up = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 2 ** 20, files: 1 }, fileFilter: (q, f, cb) => MIME[ext(f)] ? cb(null, true) : cb(bad('Receipt must be a PDF, PNG, JPG or WEBP file.')) });
const saveRc = async f => f ? String((await Receipt.create({ name: f.originalname.slice(0, 120), mime: MIME[ext(f)], data: f.buffer }))._id) : undefined;
const paisa = (s, zero) => { s = String(s ?? '').replace(/,/g, '').trim(); if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null; const [a, b = ''] = s.split('.'); const v = +a * 100 + +b.padEnd(2, '0'); return (v || zero) ? v : null; };
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
const T = s => String(s || '').trim(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const log = (q, act, detail) => Log.create({ user: q.user._id, act, detail });
const rm = id => id && Receipt.deleteOne({ _id: id }).catch(() => {});
const F = { i: { $sum: { $cond: [{ $and: [{ $eq: ['$kind', 'income'] }, { $eq: ['$status', 'paid'] }] }, '$amount', 0] } }, e: { $sum: { $cond: [{ $eq: ['$kind', 'expense'] }, '$amount', 0] } }, o: { $sum: { $cond: [{ $and: [{ $eq: ['$kind', 'income'] }, { $eq: ['$status', 'pending'] }] }, '$amount', 0] } } };
const grp = (match = {}, id = null) => Tx.aggregate([{ $match: match }, { $group: { _id: id, ...F } }]);
const sum = async m => (await grp(m))[0] || { i: 0, e: 0, o: 0 };
async function balances() {
  const [accs, t, tf] = await Promise.all([Account.find().sort('_id').lean(),
    Tx.aggregate([{ $match: { $or: [{ kind: 'expense' }, { status: 'paid' }] } }, { $group: { _id: '$account', s: { $sum: { $cond: [{ $eq: ['$kind', 'income'] }, '$amount', { $multiply: ['$amount', -1] }] } } } }]),
    Transfer.aggregate([{ $facet: { o: [{ $group: { _id: '$from', s: { $sum: '$amount' } } }], i: [{ $group: { _id: '$to', s: { $sum: '$amount' } } }] } }])]);
  const M = a => Object.fromEntries(a.map(x => [String(x._id), x.s])), TT = M(t), O = M(tf[0].o), I = M(tf[0].i);
  return accs.map(a => ({ id: a._id, name: a.name, opening: a.opening, balance: a.opening + (TT[a._id] || 0) + (I[a._id] || 0) - (O[a._id] || 0) }));
}
async function clean(b, kind) {
  const amount = paisa(b.amount), category = T(b.category).slice(0, 80), acc = mongoose.isValidObjectId(b.account) ? await Account.findById(b.account) : null;
  if (!amount || !validDate(b.date) || !acc || !category) throw bad('Enter a valid date, an amount above zero (max 2 decimals), an account and a category or source.');
  return { date: b.date, account: acc._id, category, party: T(b.party).slice(0, 120), project: T(b.project).slice(0, 120), amount,
    status: kind === 'income' && b.status === 'pending' ? 'pending' : 'paid', paidBy: T(b.paidBy).slice(0, 80), description: T(b.description).slice(0, 500) };
}

router.get('/dashboard', wrap(async (q, s) => {
  const now = today(), ms = now.slice(0, 7), [Y, M] = ms.split('-').map(Number);
  const [all, month, byM, cats, recent, accounts] = await Promise.all([sum(), sum({ date: new RegExp('^' + ms) }), grp({}, { $substrBytes: ['$date', 0, 7] }),
    Tx.aggregate([{ $match: { kind: 'expense' } }, { $group: { _id: '$category', s: { $sum: '$amount' } } }, { $sort: { s: -1 } }, { $limit: 8 }]),
    Tx.find().sort({ date: -1, _id: -1 }).limit(8).populate('account', 'name').lean(), balances()]);
  const mm = Object.fromEntries(byM.map(x => [x._id, x]));
  const chart = [5, 4, 3, 2, 1, 0].map(k => { const t = Y * 12 + M - 1 - k, m = `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; return { m, i: mm[m]?.i || 0, e: mm[m]?.e || 0 }; });
  s.json({ all, month, chart, cats: cats.map(c => ({ name: c._id, s: c.s })), recent, accounts });
}));
router.get('/tx', wrap(async (q, s) => {
  const f = {}, a = q.query;
  if (/^\d{4}-\d{2}$/.test(a.m || '')) f.date = new RegExp('^' + a.m);
  if (['income', 'expense'].includes(a.k)) f.kind = a.k;
  if (a.c) f.category = String(a.c);
  if (a.q) { const r = new RegExp(esc(String(a.q)), 'i'); f.$or = [{ party: r }, { project: r }, { description: r }, { category: r }]; }
  const [rows, totals] = await Promise.all([Tx.find(f).sort({ date: -1, _id: -1 }).limit(300).populate('account', 'name').lean(), sum(f)]);
  s.json({ rows, totals });
}));
router.get('/tx/:id', wrap(async (q, s) => { const t = mongoose.isValidObjectId(q.params.id) && await Tx.findById(q.params.id).lean(); t ? s.json(t) : s.status(404).json({ error: 'Not found' }); }));
router.post('/tx', up.single('receipt'), wrap(async (q, s) => {
  const kind = q.body.kind; if (!['income', 'expense'].includes(kind)) throw bad('Invalid type');
  const doc = await clean(q.body, kind), t = await Tx.create({ ...doc, kind, receipt: await saveRc(q.file), user: q.user._id });
  await log(q, 'add_' + kind, `${t.category} ${t.amount} ${t.date}`); s.status(201).json(t);
}));
router.put('/tx/:id', up.single('receipt'), wrap(async (q, s) => {
  const t = mongoose.isValidObjectId(q.params.id) && await Tx.findById(q.params.id); if (!t) return s.status(404).json({ error: 'Not found' });
  Object.assign(t, await clean(q.body, t.kind)); if (q.file) { const old = t.receipt; t.receipt = await saveRc(q.file); rm(old); }
  await t.save(); await log(q, 'edit_' + t.kind, `${t.category} ${t.amount} ${t.date}`); s.json(t);
}));
router.delete('/tx/:id', wrap(async (q, s) => {
  const t = mongoose.isValidObjectId(q.params.id) && await Tx.findByIdAndDelete(q.params.id); if (!t) return s.status(404).json({ error: 'Not found' });
  rm(t.receipt); await log(q, 'delete_' + t.kind, `${t.category} ${t.amount} ${t.date}`); s.json({ ok: true });
}));
router.get('/receipt/:id', wrap(async (q, s) => {
  const t = mongoose.isValidObjectId(q.params.id) && await Tx.findById(q.params.id).lean(); if (!t?.receipt) return s.status(404).json({ error: 'Not found' });
  const r = await Receipt.findById(t.receipt); if (!r) return s.status(404).json({ error: 'Not found' });
  s.set({ 'Content-Type': r.mime, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline' }).send(r.data);
}));
router.get('/accounts', wrap(async (q, s) => s.json(await balances())));
router.put('/opening', wrap(async (q, s) => {
  for (const a of await Account.find()) { const raw = q.body[a._id]; if (raw === undefined) continue; const v = paisa(raw, true); if (v === null) throw bad('Opening balances must be valid amounts.'); if (v !== a.opening) { a.opening = v; await a.save(); await log(q, 'opening_balance', `${a.name} ${v}`); } }
  s.json(await balances());
}));
router.get('/transfers', wrap(async (q, s) => s.json(await Transfer.find().sort({ date: -1, _id: -1 }).limit(8).populate('from to', 'name').lean())));
router.post('/transfer', wrap(async (q, s) => {
  const b = q.body, amount = paisa(b.amount), A = Object.fromEntries((await balances()).map(a => [String(a.id), a])), f = A[b.from], t = A[b.to];
  if (!amount || !validDate(b.date) || !f || !t || f === t) throw bad('Choose two different accounts, a valid date and an amount above zero.');
  if (f.balance < amount) throw bad(`Not enough balance in ${f.name}.`);
  await Transfer.create({ date: b.date, from: f.id, to: t.id, amount, note: T(b.note).slice(0, 200), user: q.user._id });
  await log(q, 'transfer', `${f.name} to ${t.name} ${amount}`); s.status(201).json({ ok: true });
}));
router.get('/pl', wrap(async (q, s) => s.json((await grp({}, { $substrBytes: ['$date', 0, 7] })).sort((a, b) => b._id.localeCompare(a._id)).slice(0, 12))));
router.get('/categories', wrap(async (q, s) => s.json((await Category.find().sort('name').lean()).map(c => c.name))));
router.post('/categories', wrap(async (q, s) => {
  const name = T(q.body.name).slice(0, 60); if (!name) throw bad('Enter a category name.');
  await Category.updateOne({ name }, { name }, { upsert: true }); await log(q, 'add_category', name); s.status(201).json({ ok: true });
}));
module.exports = router;
