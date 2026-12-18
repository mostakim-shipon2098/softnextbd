import { useEffect, useState } from 'react'; import { Routes, Route, NavLink, Navigate, useParams } from 'react-router-dom';
import { api, REMOTE } from './api'; import Theme from './pages/Theme'; import Dashboard from './pages/Dashboard'; import Website from './pages/Website'; import Finance from './pages/Finance'; import TxForm from './pages/TxForm';
const NAV = [['Dashboard', '/', 'ceo'], ['Finance', '/finance', 'ceo'], ['Website', '/website', 'ceo'], ['Marketing & Ads', '/soon/ads', 'ceo'], ['Content Planner', '/soon/content', 'ceo editor'], ['Sales & CRM', '/soon/crm', 'ceo sales'],
  ['Tasks', '/soon/tasks', 'ceo editor sales'], ['Employees', '/soon/employees', 'ceo'], ['Reports', '/soon/reports', 'ceo'], ['Settings', '/soon/settings', 'ceo']];
const SOON = { ads: ['Marketing & Ads', 5], content: ['Content Planner', 3], crm: ['Sales & CRM', 2], tasks: ['Tasks', 4], employees: ['Employees & Salary', 4], reports: ['Reports', 5], settings: ['Settings', 4] };
function Soon() { const [t, p] = SOON[useParams().n] || []; return t ? <><h1>{t}</h1><div className="c">This module is planned for Phase {p} and is not built yet.</div></> : <Navigate to="/" replace />; }
export default function App() {
  const [user, setUser] = useState(null);
  useEffect(() => { api('/auth/me').then(setUser).catch(() => location.replace('/login')); }, []);
  if (!user) return null;
  const ceo = user.role === 'ceo', out = async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { location.assign('/login'); } };
  return <div className="app"><nav><a className="brand" href="/portal"><img src="/logo.webp" alt="" /><span>Soft<b>Next</b>BD</span></a>{NAV.filter(n => n[2].split(' ').includes(user.role)).map(([n, u]) => <NavLink key={u} to={u} end={u === '/'}>{n}{u.startsWith('/soon') && <small>soon</small>}</NavLink>)}
    <div style={{ marginTop: 'auto' }}><a href="/">← Website</a><div className="k" style={{ padding: '8px 12px' }}>{user.name} · {user.role}</div><div className="row" style={{ flexWrap: "nowrap", alignItems: "center", padding: "0 4px" }}><button className="l" onClick={out}>Log out</button><Theme /></div></div></nav>
    <main>{!REMOTE && <p className="fl">Data is saved only in this browser for now (no database yet). Download a backup from Finance regularly.</p>}<Routes><Route path="/" element={ceo ? <Dashboard /> : <Navigate to="/soon/tasks" replace />} />
      {ceo && <Route path="/finance" element={<Finance />} />}{ceo && <Route path="/website" element={<Website />} />}{ceo && <Route path="/finance/new/:kind" element={<TxForm />} />}{ceo && <Route path="/finance/:id/edit" element={<TxForm />} />}
      <Route path="/soon/:n" element={<Soon />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main></div>;
}
