import { useEffect, useState } from 'react'; import { api, tk } from '../api';
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export default function Dashboard() {
  const [d, setD] = useState(), [err, setErr] = useState('');
  useEffect(() => { api('/finance/dashboard').then(setD).catch(e => setErr(e.message)); }, []);
  if (err) return <p className="fl er">{err}</p>; if (!d) return <p>Loading…</p>;
  const { all: s, month: m } = d, mx = Math.max(1, ...d.chart.flatMap(c => [c.i, c.e])), net = s.i - s.e;
  return <><h1>Dashboard</h1><div className="g">
    <div className="c"><div className="k">Total income</div><div className="v pos">{tk(s.i)}</div><div className="k">This month {tk(m.i)}</div></div>
    <div className="c"><div className="k">Total expenses</div><div className="v neg">{tk(s.e)}</div><div className="k">This month {tk(m.e)}</div></div>
    <div className="c"><div className="k">Net profit</div><div className={'v ' + (net >= 0 ? 'pos' : 'neg')}>{tk(net)}</div><div className="k">This month {tk(m.i - m.e)}</div></div>
    <div className="c"><div className="k">Outstanding payments</div><div className="v">{tk(s.o)}</div><div className="k">Pending income</div></div>
    {d.accounts.map(a => <div className="c" key={a.id}><div className="k">{a.name} balance</div><div className="v">{tk(a.balance)}</div></div>)}</div>
  <div className="c"><h3>Income vs expense, last 6 months</h3><svg viewBox="0 0 600 190" width="100%" role="img" aria-label="Income versus expense chart">
    {d.chart.map((c, n) => { const x = n * 100, hi = Math.round(150 * c.i / mx), he = Math.round(150 * c.e / mx); return <g key={c.m}>
      <rect x={x + 18} y={165 - hi} width="28" height={hi} className="fp" rx="3"><title>Income {tk(c.i)}</title></rect><rect x={x + 50} y={165 - he} width="28" height={he} className="fn" rx="3"><title>Expense {tk(c.e)}</title></rect>
      <text x={x + 48} y="184" fontSize="12" textAnchor="middle" className="ft">{MN[+c.m.slice(5) - 1]}</text></g>; })}</svg>
    <div className="k"><span className="pos">■</span> Income &nbsp; <span className="neg">■</span> Expense</div></div>
  <div className="g" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
    <div className="c"><h3>Where the money went</h3>{d.cats.length ? d.cats.map(c => <div key={c.name}><div className="row" style={{ justifyContent: 'space-between' }}><span>{c.name}</span><span>{tk(c.s)}</span></div><div className="bar"><i style={{ width: Math.round(100 * c.s / s.e) + '%' }} /></div><br /></div>) : <p className="k">No expenses yet.</p>}</div>
    <div className="c"><h3>Recent transactions</h3><table><tbody>{d.recent.length ? d.recent.map(r => <tr key={r._id}><td>{r.date}</td><td>{r.category}</td><td className={r.kind === 'income' ? 'pos' : 'neg'}>{r.kind === 'income' ? '+' : '−'}{tk(r.amount)}</td></tr>) : <tr><td className="k">Nothing recorded yet.</td></tr>}</tbody></table></div></div>
  <p className="k">Leads, tasks, content and marketing figures will appear here as Phases 2 to 5 are built.</p></>;
}
