const jwt = require('jsonwebtoken'), crypto = require('crypto'), { User } = require('./models');
const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.JWT_SECRET || (PROD ? null : crypto.randomBytes(32).toString('hex'));
if (!SECRET) { console.error('Set JWT_SECRET (a long random string) in production.'); process.exit(1); }
const wrap = f => (q, s, n) => f(q, s, n).catch(n);
// CSRF: cookies are SameSite=Lax and every write must carry a custom header (forces a CORS preflight for other sites)
const csrf = (q, s, n) => (['GET', 'HEAD', 'OPTIONS'].includes(q.method) || q.get('x-requested-with') === 'softnext') ? n() : s.status(403).json({ error: 'Bad request' });
const auth = wrap(async (q, s, n) => {
  try { const { id } = jwt.verify(q.cookies.token || '', SECRET); q.user = await User.findOne({ _id: id, active: true }); } catch {}
  if (!q.user) return s.status(401).json({ error: 'Please sign in' }); n();
});
const need = (...r) => (q, s, n) => r.includes(q.user.role) ? n() : s.status(403).json({ error: 'No access' });
module.exports = { SECRET, PROD, wrap, csrf, auth, need };
