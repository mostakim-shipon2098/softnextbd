import { useEffect, useState } from 'react'; import { Routes, Route, NavLink, Navigate, useParams } from 'react-router-dom';
import { api, REMOTE } from './api'; import { USERS } from './local'; import Dashboard from './pages/Dashboard'; import Finance from './pages/Finance'; import TxForm from './pages/TxForm';
const NAV = [['Dashboard', '/', 'ceo'], ['Finance', '/finance', 'ceo'], ['Marketing & Ads', '/soon/ads', 'ceo'], ['Content Planner', '/soon/content', 'ceo editor'], ['Sales & CRM', '/soon/crm', 'ceo sales'],
  ['Tasks', '/soon/tasks', 'ceo editor sales'], ['Employees', '/soon/employees', 'ceo'], ['Reports', '/soon/reports', 'ceo'], ['Settings', '/soon/settings', 'ceo']];
const SOON = { ads: ['Marketing & Ads', 5], content: ['Content Planner', 3], crm: ['Sales & CRM', 2], tasks: ['Tasks', 4], employees: ['Employees & Salary', 4], reports: ['Reports', 5], settings: ['Settings', 4] };
function Soon() { const [t, p] = SOON[useParams().n] || []; return t ? <><h1>{t}</h1><div className="c">This module is planned for Phase {p} and is not built yet.</div></> : <Navigate to="/" replace />; }
function Login({ setUser }) {
  const [err, setErr] = useState('');
  const go = async e => { e.preventDefault(); setErr(''); try { setUser(await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) })); } catch (x) { setErr(x.message); } };
  const demo = async id => setUser(await api('/auth/login', { method: 'POST', body: { id } }));
  if (!REMOTE) return <main><div className="c lg"><h1>Softnext BD</h1><p className="fl">Demo mode: there is no server yet. Everything you enter is saved only in this browser.</p><p className="k">Open as:</p><div className="row">{USERS.map(u => <button key={u.id} onClick={() => demo(u.id)}>{u.name}</button>)}</div></div></main>;
  return <main><form className="c lg" onSubmit={go}><h1>Softnext BD</h1>{err && <p className="fl er">{err}</p>}<label>Email</label><input name="email" type="email" required autoFocus /><br /><br /><label>Password</label><input name="password" type="password" required /><br /><br /><button>Sign in</button></form></main>;
}
export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => { api('/auth/me').then(setUser).catch(() => setUser(null)); }, []);
  if (user === undefined) return null; if (!user) return <Login setUser={setUser} />;
  const ceo = user.role === 'ceo', out = async () => { await api('/auth/logout', { method: 'POST' }); setUser(null); };
  return <div className="app"><nav><b>Softnext BD</b>{NAV.filter(n => n[2].split(' ').includes(user.role)).map(([n, u]) => <NavLink key={u} to={u} end={u === '/'}>{n}{u.startsWith('/soon') && <small>soon</small>}</NavLink>)}
    <div style={{ marginTop: 'auto' }}><div className="k" style={{ padding: '8px 12px' }}>{user.name} · {user.role}</div><button className="l" onClick={out}>Log out</button></div></nav>
    <main>{!REMOTE && <p className="fl">Demo mode: data is saved only in this browser. Download a backup from Finance regularly.</p>}<Routes><Route path="/" element={ceo ? <Dashboard /> : <Navigate to="/soon/tasks" replace />} />
      {ceo && <Route path="/finance" element={<Finance />} />}{ceo && <Route path="/finance/new/:kind" element={<TxForm />} />}{ceo && <Route path="/finance/:id/edit" element={<TxForm />} />}
      <Route path="/soon/:n" element={<Soon />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main></div>;
}
