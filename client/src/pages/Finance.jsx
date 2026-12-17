import { useEffect, useState, useCallback } from 'react'; import { Link } from 'react-router-dom'; import { api, tk, today, backup, restore, openReceipt, REMOTE } from '../api';
export default function Finance() {
  const [f, setF] = useState({ m: '', k: '', c: '', q: '' }), [d, setD] = useState({ rows: [], totals: { i: 0, e: 0 } }), [accs, setAccs] = useState([]), [cats, setCats] = useState([]), [pl, setPl] = useState([]), [trf, setTrf] = useState([]), [msg, setMsg] = useState(''), [err, setErr] = useState('');
  const load = useCallback(async flt => { try {
    const qs = new URLSearchParams(Object.entries(flt).filter(([, v]) => v)).toString();
    const [a, b, c, p, t] = await Promise.all([api('/finance/tx?' + qs), api('/finance/accounts'), api('/finance/categories'), api('/finance/pl'), api('/finance/transfers')]); setD(a); setAccs(b); setCats(c); setPl(p); setTrf(t);
  } catch (e) { setErr(e.message); } }, []);
  useEffect(() => { load(f); }, []); // eslint-disable-line
  const run = async (fn, ok) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok); load(f); return true; } catch (e) { setErr(e.message); return false; } };
  const on = k => e => setF({ ...f, [k]: e.target.value });
  const form = (fn, ok) => e => { e.preventDefault(); const t = e.target, b = Object.fromEntries(new FormData(t)); run(() => fn(b), ok).then(good => good && t.reset?.()); };
  return <><h1>Finance</h1>{msg && <p className="fl">{msg}</p>}{err && <p className="fl er">{err}</p>}
    <div className="row" style={{ marginBottom: 18 }}><Link className="b" to="/finance/new/income" style={{ flex: '0 0 auto' }}>+ Income</Link><Link className="b b2" to="/finance/new/expense" style={{ flex: '0 0 auto' }}>+ Expense</Link></div>
    <div className="g">{accs.map(a => <div className="c" key={a.id}><div className="k">{a.name}</div><div className="v">{tk(a.balance)}</div></div>)}</div>
    <div className="c"><h3>Transactions</h3><form className="row" onSubmit={e => { e.preventDefault(); load(f); }}>
      <div><label>Month</label><input type="month" value={f.m} onChange={on('m')} /></div><div><label>Type</label><select value={f.k} onChange={on('k')}><option value="">All</option><option value="income">Income</option><option value="expense">Expense</option></select></div>
      <div><label>Category</label><select value={f.c} onChange={on('c')}><option value="">All</option>{cats.map(c => <option key={c}>{c}</option>)}</select></div><div><label>Search</label><input value={f.q} onChange={on('q')} /></div>
      <button>Filter</button><button type="button" className="b2" onClick={() => { const z = { m: '', k: '', c: '', q: '' }; setF(z); load(z); }}>Reset</button></form>
      <p className="k">Paid income {tk(d.totals.i)} · Expenses {tk(d.totals.e)} · Net {tk(d.totals.i - d.totals.e)}</p>
      <table><thead><tr><th>Date</th><th>Type</th><th>Category / source</th><th>Client · project</th><th>Account</th><th>Status</th><th>Amount</th><th></th></tr></thead><tbody>
        {d.rows.length ? d.rows.map(r => <tr key={r._id}><td>{r.date}</td><td>{r.kind}</td><td>{r.category}</td><td>{[r.party, r.project].filter(Boolean).join(' · ')}</td><td>{r.account?.name}</td>
          <td><span className={'tag ' + (r.status === 'pending' ? 'p' : '')}>{r.status}</span></td><td className={r.kind === 'income' ? 'pos' : 'neg'}>{r.kind === 'income' ? '+' : '−'}{tk(r.amount)}</td>
          <td>{r.receipt && <a href="#" onClick={e => { e.preventDefault(); openReceipt(r._id); }}>Receipt </a>}<Link to={`/finance/${r._id}/edit`}>Edit </Link>
            <button className="bd" onClick={() => confirm('Delete this record?') && run(() => api('/finance/tx/' + r._id, { method: 'DELETE' }), 'Deleted.')}>Delete</button></td></tr>) : <tr><td colSpan="8" className="k">No transactions found.</td></tr>}</tbody></table></div>
    <div className="c"><h3>Transfer between accounts</h3><form className="row" onSubmit={form(b => api('/finance/transfer', { method: 'POST', body: b }), 'Transfer recorded. It is not counted as income or expense.')}>
      <div><label>Date</label><input type="date" name="date" defaultValue={today()} required /></div><div><label>From</label><select name="from">{accs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
      <div><label>To</label><select name="to" defaultValue={accs[1]?.id} key={accs.length}>{accs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
      <div><label>Amount (৳)</label><input name="amount" inputMode="decimal" required /></div><div><label>Note</label><input name="note" /></div><button>Transfer</button></form>
      {trf.length > 0 && <><br /><table><tbody>{trf.map(t => <tr key={t._id}><td>{t.date}</td><td>{t.from?.name} → {t.to?.name}</td><td>{tk(t.amount)}</td><td>{t.note}</td></tr>)}</tbody></table></>}</div>
    <div className="c"><h3>Monthly profit and loss</h3><table><thead><tr><th>Month</th><th>Income</th><th>Expenses</th><th>Profit</th></tr></thead><tbody>
      {pl.length ? pl.map(p => <tr key={p._id}><td>{p._id}</td><td className="pos">{tk(p.i)}</td><td className="neg">{tk(p.e)}</td><td>{tk(p.i - p.e)}</td></tr>) : <tr><td className="k">No data yet.</td></tr>}</tbody></table></div>
    <div className="g" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
      <div className="c"><h3>Opening balances</h3><form onSubmit={form(b => api('/finance/opening', { method: 'PUT', body: b }), 'Opening balances updated.')}><div className="f">
        {accs.map(a => <div key={a.id + ':' + a.opening}><label>{a.name} (৳)</label><input name={a.id} defaultValue={(a.opening / 100).toFixed(2)} /></div>)}</div><button>Save</button></form></div>
      <div className="c"><h3>Expense categories</h3><p className="k">{cats.join(' · ')}</p><form className="row" onSubmit={form(b => api('/finance/categories', { method: 'POST', body: b }), 'Category added.')}><input name="name" placeholder="New category" required /><button>Add</button></form></div></div>
    {!REMOTE && <div className="c"><h3>Backup (demo mode)</h3><p className="k">Your data lives only in this browser. Download a backup regularly. Receipt files are not included in the backup file.</p><div className="row"><button type="button" onClick={backup}>Download backup</button>
      <div><label>Restore from a backup file</label><input type="file" accept=".json,application/json" onChange={async e => { const file = e.target.files[0]; if (!file || !confirm('Replace all data in this browser with this backup?')) return; try { await restore(file); location.reload(); } catch (x) { setErr(x.message); } }} /></div></div></div>}</>;
}
