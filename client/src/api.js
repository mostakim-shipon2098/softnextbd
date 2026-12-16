import { local, backup as lb, restore as lr, openReceipt as lo } from './local';
// Demo mode (default): data stays in this browser. Build with VITE_MODE=server to use the real /api backend instead.
export const REMOTE = import.meta.env.VITE_MODE === 'server';
async function remote(path, { method = 'GET', body, form } = {}) {
  const o = { method, credentials: 'same-origin', headers: { 'X-Requested-With': 'softnext' } };
  if (form) o.body = form; else if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  const r = await fetch('/api' + path, o); const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Request failed'), { status: r.status }); return d;
}
export const api = (path, o) => REMOTE ? remote(path, o) : local(path, o);
export const backup = lb, restore = lr;
export const openReceipt = id => REMOTE ? window.open('/api/finance/receipt/' + id, '_blank') : lo(id);
export const tk = p => '৳' + ((p || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
