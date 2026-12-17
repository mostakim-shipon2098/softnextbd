const { guard, COOKIE } = require('../_lib');
module.exports = (q, s) => {
  if (q.method !== 'POST') return s.status(405).json({ error: 'Method not allowed' });
  if (!guard(q, s)) return;
  s.setHeader('Set-Cookie', `token=; ${COOKIE}; Max-Age=0`); s.status(200).json({ ok: true });
};
