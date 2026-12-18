import { local, backup as lb, restore as lr, openReceipt as lo } from './local';
// VITE_MODE: 'auth' (default) = real email/password login on the server, data kept in this browser for now;
//            'server' = login and data on the server (MongoDB); 'local' = no server at all (demo role picker).
const MODE = import.meta.env.VITE_MODE || 'auth';
export const REMOTE = MODE === 'server', AUTH_REMOTE = MODE !== 'local';
async function remote(path, { method = 'GET', body, form } = {}) {
  const o = { method, credentials: 'same-origin', headers: { 'X-Requested-With': 'softnext' } };
  if (form) o.body = form; else if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  const r = await fetch('/api' + path, o); const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Request failed'), { status: r.status }); return d;
}
export async function api(path, o) {
  if (path.startsWith('/content') || path === '/upload') return remote(path, o); // website content is always on the server
  if (AUTH_REMOTE && path.startsWith('/auth/')) { const r = await remote(path, o); if (path === '/auth/logout') localStorage.removeItem('softnext.user'); else localStorage.setItem('softnext.user', JSON.stringify(r)); return r; }
  return REMOTE ? remote(path, o) : local(path, o);
}
export const backup = lb, restore = lr;
export const openReceipt = id => REMOTE ? window.open('/api/finance/receipt/' + id, '_blank') : lo(id);
export const tk = p => '৳' + ((p || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
