const crypto = require('crypto'), { put } = require('@vercel/blob'), { who, guard } = require('./_lib'), { configured } = require('./_store');
const TYPES = { 'image/jpeg': ['jpg', b => b[0] === 0xff && b[1] === 0xd8], 'image/png': ['png', b => b.slice(0, 4).toString('hex') === '89504e47'], 'image/webp': ['webp', b => b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP'] };
module.exports = async (q, s) => {
  if (q.method !== 'POST') return s.status(405).json({ error: 'Method not allowed' });
  if (!guard(q, s)) return; const u = who(q); if (!u || u.role !== 'ceo') return s.status(401).json({ error: 'Please sign in' });
  if (!configured()) return s.status(503).json({ error: 'Storage is not connected yet. Connect a Blob store in Vercel first.' });
  try {
    const t = TYPES[q.body?.type]; const buf = Buffer.from(String(q.body?.data || ''), 'base64');
    if (!t || !buf.length || !t[1](buf)) return s.status(400).json({ error: 'Upload a JPG, PNG or WEBP image.' });
    if (buf.length > 3 * 2 ** 20) return s.status(400).json({ error: 'Image must be 3 MB or smaller.' });
    const r = await put(`uploads/${crypto.randomBytes(8).toString('hex')}.${t[0]}`, buf, { access: 'public', contentType: q.body.type, addRandomSuffix: false, cacheControlMaxAge: 31536000 });
    s.status(200).json({ url: r.url });
  } catch (e) { console.error(e.message); s.status(500).json({ error: 'Upload failed. Please try again.' }); }
};
