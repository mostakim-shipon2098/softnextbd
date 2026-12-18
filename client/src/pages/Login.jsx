import { useEffect, useState } from 'react'; import { api, AUTH_REMOTE } from '../api'; import { USERS } from '../local'; import Theme from './Theme';
export default function Login() {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api('/auth/me').then(() => location.replace('/portal')).catch(() => {}); }, []);
  const go = async e => { e.preventDefault(); setErr(''); setBusy(true); try { await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); location.assign('/portal'); } catch (x) { setErr(x.message); setBusy(false); } };
  const demo = async id => { await api('/auth/login', { method: 'POST', body: { id } }); location.assign('/portal'); };
  return <div className="lgw"><div className="glow" /><div className="glow b" /><div className="gridbg" />
    <div className="lgt"><a href="/" className="k">← Back to website</a><Theme /></div>
    <div className="lg"><a className="brand" href="/"><img src="/logo.webp" alt="" /><span>Soft<b>Next</b>BD</span></a>
      <h1>Team <span className="grad">portal</span></h1><p className="mu">Sign in to manage finance, sales and content.</p>{err && <p className="fl er">{err}</p>}
      {AUTH_REMOTE ? <form onSubmit={go}><label>Email</label><input name="email" type="email" autoComplete="username" required autoFocus /><br /><br /><label>Password</label><input name="password" type="password" autoComplete="current-password" required /><br /><br /><button className="wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>
        : <><p className="fl">Demo mode: no server. Open as:</p><div className="row">{USERS.map(u => <button key={u.id} onClick={() => demo(u.id)}>{u.name}</button>)}</div></>}</div></div>;
}
