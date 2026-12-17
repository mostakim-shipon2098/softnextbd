const jwt = require('jsonwebtoken'), { users, same, secret, pub, guard, COOKIE } = require('../_lib');
module.exports = async (q, s) => {
  if (q.method !== 'POST') return s.status(405).json({ error: 'Method not allowed' });
  if (!guard(q, s)) return;
  try {
    const e = String(q.body?.email || '').trim().toLowerCase(), p = String(q.body?.password || '');
    const u = users().find(x => same(x.email, e)), ok = same(u ? u.pw : 'x', u ? p : 'y');
    if (!u || !ok) { await new Promise(r => setTimeout(r, 700)); return s.status(401).json({ error: 'Wrong email or password.' }); }
    s.setHeader('Set-Cookie', `token=${jwt.sign({ id: u.id }, secret(), { expiresIn: '7d' })}; ${COOKIE}; Max-Age=604800`);
    s.status(200).json(pub(u));
  } catch (x) { console.error(x.message); s.status(500).json({ error: 'Login is not configured yet. Set the login environment variables in Vercel.' }); }
};
