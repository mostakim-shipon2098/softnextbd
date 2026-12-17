const jwt = require('jsonwebtoken'), { users, secret, pub, getToken } = require('../_lib');
module.exports = (q, s) => {
  try { const { id } = jwt.verify(getToken(q) || '', secret()), u = users().find(x => x.id === id); if (u) return s.status(200).json(pub(u)); } catch {}
  s.status(401).json({ error: 'Please sign in' });
};
