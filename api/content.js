const { who, guard } = require('./_lib'), { read, write, clean } = require('./_store');
module.exports = async (q, s) => {
  try {
    if (q.method === 'GET') {
      const all = q.query?.all === '1', u = all && who(q);
      if (all && (!u || u.role !== 'ceo')) return s.status(401).json({ error: 'Please sign in' });
      const r = await read(); if (all && r.error) return s.status(503).json({ error: 'Could not read the saved content. Please try again.' });
      s.setHeader('Cache-Control', all ? 'no-store' : 'public, s-maxage=30, stale-while-revalidate=300');
      const d = all ? r.data : { banners: r.data.banners.filter(b => b.active !== false), products: r.data.products.filter(p => p.active !== false) };
      return s.status(200).json({ ...d, stored: r.stored });
    }
    if (q.method === 'PUT') {
      if (!guard(q, s)) return; const u = who(q); if (!u || u.role !== 'ceo') return s.status(401).json({ error: 'Please sign in' });
      const d = clean(q.body); await write(d); return s.status(200).json({ ...d, stored: true });
    }
    s.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    if (e.code === 'NO_STORE') return s.status(503).json({ error: 'Storage is not connected yet. In Vercel open Storage, create a Blob store (Public) and connect it to this project, then redeploy.' });
    console.error(e.message); s.status(500).json({ error: 'Server error' });
  }
};
