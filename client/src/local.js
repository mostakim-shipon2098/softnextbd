// Browser-only backend (demo mode). Mimics the REST API on top of localStorage + IndexedDB (receipts),
// so the UI can switch to the real server later by building with VITE_MODE=server. NOT secure: anyone with this browser can read it.
const KEY = 'softnext.v1', UKEY = 'softnext.user';
export const USERS = [{ id: 'ceo', name: 'CEO', role: 'ceo' }, { id: 'editor', name: 'Video Editor', role: 'editor' }, { id: 'sales', name: 'Sales Executive', role: 'sales' }];
const CATS = ['Facebook Ads', 'Google Ads', 'Employee Salary', 'Video Production', 'Software Subscription', 'Domain & Hosting', 'Internet & Utilities', 'Transportation', 'Office Expenses', 'Client Meeting', 'Miscellaneous'];
const bad = (m, status = 400) => Object.assign(new Error(m), { status });
const T = v => String(v ?? '').trim(), uid = () => crypto.randomUUID();
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
const paisa = (s, zero) => { s = String(s ?? '').replace(/,/g, '').trim(); if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null; const [a, b = ''] = s.split('.'), v = +a * 100 + +b.padEnd(2, '0'); return (v || zero) ? v : null; };
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { throw bad('Browser storage is full. Download a backup and clear old data.', 507); } };
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.tx)) return s; } catch {}
  const s = { accounts: ['Cash', 'Bank', 'bKash', 'Nagad'].map(name => ({ id: uid(), name, opening: 0 })), categories: [...CATS], tx: [], transfers: [], log: [] }; save(s); return s; };
const user = () => { try { return JSON.parse(localStorage.getItem(UKEY)); } catch { return null; } };
// receipts in IndexedDB
const idbx = async (mode, f) => { const d = await new Promise((res, rej) => { const r = indexedDB.open('softnext-receipts', 1); r.onupgradeneeded = () => r.result.createObjectStore('r'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return new Promise((res, rej) => { const t = d.transaction('r', mode), o = f(t.objectStore('r')); t.oncomplete = () => res(o.result); t.onerror = () => rej(t.error); }); };
export async function openReceipt(txId) {
  const id = load().tx.find(t => t._id === txId)?.receipt, b = id && await idbx('readonly', s => s.get(id));
  if (!b) return alert('The receipt file is not stored in this browser.'); window.open(URL.createObjectURL(b), '_blank');
}
const rcSave = async f => { const file = f.get('receipt'); if (!file || !file.name || !file.size) return undefined;
  if (!/\.(pdf|png|jpe?g|webp)$/i.test(file.name)) throw bad('Receipt must be a PDF, PNG, JPG or WEBP file.'); if (file.size > 4 * 2 ** 20) throw bad('Receipt must be 4 MB or smaller.');
  const id = uid(); await idbx('readwrite', s => s.put(file, id)); return id; };
const rcDel = id => id && idbx('readwrite', s => s.delete(id)).catch(() => {});
// money
const add = (a, t) => { if (t.kind === 'expense') a.e += t.amount; else if (t.status === 'paid') a.i += t.amount; else a.o += t.amount; return a; };
const sum = l => l.reduce(add, { i: 0, e: 0, o: 0 });
const balances = s => s.accounts.map(a => { let b = a.opening; for (const t of s.tx) if (t.account === a.id) b += t.kind === 'expense' ? -t.amount : t.status === 'paid' ? t.amount : 0;
  for (const t of s.transfers) { if (t.to === a.id) b += t.amount; if (t.from === a.id) b -= t.amount; } return { id: a.id, name: a.name, opening: a.opening, balance: b }; });
const byMonth = tx => { const m = {}; for (const t of tx) add(m[t.date.slice(0, 7)] ||= { i: 0, e: 0, o: 0 }, t); return m; };
const ord = (a, b) => b.date.localeCompare(a.date) || b.seq - a.seq;
const row = (t, s) => ({ ...t, account: { _id: t.account, name: s.accounts.find(a => a.id === t.account)?.name } });
function clean(f, kind, s) {
  const amount = paisa(f.get('amount')), category = T(f.get('category')).slice(0, 80), acc = s.accounts.find(a => a.id === f.get('account'));
  if (!amount || !validDate(f.get('date')) || !acc || !category) throw bad('Enter a valid date, an amount above zero (max 2 decimals), an account and a category or source.');
  return { date: f.get('date'), account: acc.id, category, party: T(f.get('party')).slice(0, 120), project: T(f.get('project')).slice(0, 120), amount,
    status: kind === 'income' && f.get('status') === 'pending' ? 'pending' : 'paid', paidBy: T(f.get('paidBy')).slice(0, 80), description: T(f.get('description')).slice(0, 500) };
}
export async function local(path, { method = 'GET', body, form } = {}) {
  const [p, qs] = path.split('?'), q = Object.fromEntries(new URLSearchParams(qs || '')), s = load(), u = user();
  const log = (act, detail) => { s.log.push({ at: new Date().toISOString(), user: u.id, act, detail }); s.log = s.log.slice(-500); };
  if (p === '/auth/me') { if (!u) throw bad('Please sign in', 401); return u; }
  if (p === '/auth/login') { const x = USERS.find(x => x.id === body?.id); if (!x) throw bad('Unknown user', 401); localStorage.setItem(UKEY, JSON.stringify(x)); return x; }
  if (p === '/auth/logout') { localStorage.removeItem(UKEY); return { ok: true }; }
  if (!u) throw bad('Please sign in', 401); if (u.role !== 'ceo') throw bad('No access', 403);
  const id = p.split('/')[3];
  if (p === '/finance/dashboard') {
    const ms = today().slice(0, 7), [Y, M] = ms.split('-').map(Number), mm = byMonth(s.tx), cats = {};
    for (const t of s.tx) if (t.kind === 'expense') cats[t.category] = (cats[t.category] || 0) + t.amount;
    return { all: sum(s.tx), month: sum(s.tx.filter(t => t.date.startsWith(ms))),
      chart: [5, 4, 3, 2, 1, 0].map(k => { const n = Y * 12 + M - 1 - k, m = `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`; return { m, i: mm[m]?.i || 0, e: mm[m]?.e || 0 }; }),
      cats: Object.entries(cats).map(([name, v]) => ({ name, s: v })).sort((a, b) => b.s - a.s).slice(0, 8), recent: [...s.tx].sort(ord).slice(0, 8).map(t => row(t, s)), accounts: balances(s) };
  }
  if (p === '/finance/tx' && method === 'GET') {
    const k = T(q.q).toLowerCase(), l = s.tx.filter(t => (!/^\d{4}-\d{2}$/.test(q.m || '') || t.date.startsWith(q.m)) && (!['income', 'expense'].includes(q.k) || t.kind === q.k) && (!q.c || t.category === q.c)
      && (!k || [t.party, t.project, t.description, t.category].some(v => (v || '').toLowerCase().includes(k))));
    return { rows: l.sort(ord).slice(0, 300).map(t => row(t, s)), totals: sum(l) };
  }
  if (p === '/finance/tx' && method === 'POST') {
    const kind = form.get('kind'); if (!['income', 'expense'].includes(kind)) throw bad('Invalid type');
    const doc = clean(form, kind, s), t = { ...doc, _id: uid(), kind, receipt: await rcSave(form), seq: Date.now() }; s.tx.push(t); log('add_' + kind, `${t.category} ${t.amount} ${t.date}`); save(s); return t;
  }
  if (p.startsWith('/finance/tx/')) {
    const t = s.tx.find(t => t._id === id); if (!t) throw bad('Not found', 404);
    if (method === 'GET') return { ...t };
    if (method === 'PUT') { Object.assign(t, clean(form, t.kind, s)); const rc = await rcSave(form); if (rc) { rcDel(t.receipt); t.receipt = rc; } log('edit_' + t.kind, `${t.category} ${t.amount} ${t.date}`); save(s); return t; }
    if (method === 'DELETE') { s.tx = s.tx.filter(x => x !== t); rcDel(t.receipt); log('delete_' + t.kind, `${t.category} ${t.amount} ${t.date}`); save(s); return { ok: true }; }
  }
  if (p === '/finance/accounts') return balances(s);
  if (p === '/finance/opening') { for (const a of s.accounts) { const raw = body[a.id]; if (raw === undefined) continue; const v = paisa(raw, true); if (v === null) throw bad('Opening balances must be valid amounts.'); if (v !== a.opening) { a.opening = v; log('opening_balance', `${a.name} ${v}`); } } save(s); return balances(s); }
  if (p === '/finance/transfers') return [...s.transfers].sort(ord).slice(0, 8).map(t => ({ ...t, from: { name: s.accounts.find(a => a.id === t.from)?.name }, to: { name: s.accounts.find(a => a.id === t.to)?.name } }));
  if (p === '/finance/transfer') {
    const amount = paisa(body.amount), A = Object.fromEntries(balances(s).map(a => [a.id, a])), f = A[body.from], t = A[body.to];
    if (!amount || !validDate(body.date) || !f || !t || f === t) throw bad('Choose two different accounts, a valid date and an amount above zero.'); if (f.balance < amount) throw bad(`Not enough balance in ${f.name}.`);
    s.transfers.push({ _id: uid(), date: body.date, from: f.id, to: t.id, amount, note: T(body.note).slice(0, 200), seq: Date.now() }); log('transfer', `${f.name} to ${t.name} ${amount}`); save(s); return { ok: true };
  }
  if (p === '/finance/pl') return Object.entries(byMonth(s.tx)).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12).map(([m, v]) => ({ _id: m, ...v }));
  if (p === '/finance/categories') {
    if (method === 'GET') return [...s.categories].sort((a, b) => a.localeCompare(b));
    const name = T(body.name).slice(0, 60); if (!name) throw bad('Enter a category name.'); if (!s.categories.includes(name)) { s.categories.push(name); log('add_category', name); save(s); } return { ok: true };
  }
  throw bad('Not found', 404);
}
export const backup = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 1)], { type: 'application/json' })); a.download = `softnext-backup-${today()}.json`; a.click(); };
export async function restore(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { throw bad('This is not a Softnext backup file.'); }
  if (!['accounts', 'categories', 'tx', 'transfers'].every(k => Array.isArray(d?.[k])) || !d.tx.every(t => Number.isInteger(t.amount) && validDate(t.date))) throw bad('This is not a Softnext backup file.');
  save({ ...d, log: d.log || [] });
}
