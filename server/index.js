try { process.loadEnvFile(); } catch {}
const express = require('express'), mongoose = require('mongoose'), helmet = require('helmet'), cookieParser = require('cookie-parser'), jwt = require('jsonwebtoken'),
  bcrypt = require('bcryptjs'), rateLimit = require('express-rate-limit'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const { User, Account, Category } = require('./models'), { SECRET, PROD, wrap, csrf, auth, need } = require('./auth');
const CATS = ['Facebook Ads', 'Google Ads', 'Employee Salary', 'Video Production', 'Software Subscription', 'Domain & Hosting', 'Internet & Utilities', 'Transportation', 'Office Expenses', 'Client Meeting', 'Miscellaneous'];
const app = express(); app.set('trust proxy', 1); app.use(helmet(), express.json({ limit: '100kb' }), cookieParser());
const pub = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const api = express.Router(); api.use(csrf);
api.post('/auth/login', rateLimit({ windowMs: 10 * 60 * 1000, limit: 10, message: { error: 'Too many attempts. Try again in a few minutes.' } }), wrap(async (q, s) => {
  const u = await User.findOne({ email: String(q.body.email || '').trim().toLowerCase(), active: true });
  if (!u || !(await bcrypt.compare(String(q.body.password || ''), u.pw))) return s.status(401).json({ error: 'Wrong email or password.' });
  s.cookie('token', jwt.sign({ id: u._id }, SECRET, { expiresIn: '7d' }), { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 7 * 864e5 }).json(pub(u));
}));
api.post('/auth/logout', (q, s) => s.clearCookie('token').json({ ok: true }));
api.get('/auth/me', auth, (q, s) => s.json(pub(q.user)));
let boot;
const ready = () => boot ||= (mongoose.connection.readyState === 1 ? Promise.resolve() : mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/softnext', { serverSelectionTimeoutMS: 8000 })).then(seed).catch(e => { boot = null; throw e; });
api.use(wrap(async (q, s, n) => { await ready(); n(); })); // connects lazily, reuses the connection on serverless
api.use('/finance', auth, need('ceo'), require('./finance'));
api.use((q, s) => s.status(404).json({ error: 'Not found' }));
app.use('/api', api);
const dist = path.join(__dirname, '../client/dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get(/^(?!\/api).*/, (q, s) => s.sendFile(path.join(dist, 'index.html'))); }
app.use((e, q, s, n) => { const c = e.status || (['CastError', 'ValidationError', 'MulterError'].includes(e.name) ? 400 : 500); if (c === 500) console.error(e); s.status(c).json({ error: c === 500 ? 'Server error' : e.message }); });

async function seed() {
  if (await User.countDocuments()) return;
  if (process.env.VERCEL && ['CEO', 'EDITOR', 'SALES'].some(r => !process.env[r + '_PASSWORD'])) throw new Error('Set CEO_PASSWORD, EDITOR_PASSWORD and SALES_PASSWORD in the Vercel environment variables.');
  console.log('\nFirst run. Accounts created (save these passwords, shown once):');
  for (const [name, email, role] of [['CEO', 'mysoftnextbd@gmail.com', 'ceo'], ['Video Editor', 'editor@softnextbd.com', 'editor'], ['Sales Executive', 'sales@softnextbd.com', 'sales']]) {
    const R = role.toUpperCase(), p = process.env[R + '_PASSWORD'] || crypto.randomBytes(9).toString('base64url'), e = process.env[R + '_EMAIL'] || email;
    await User.create({ name, email: e, pw: await bcrypt.hash(p, 12), role }); console.log(`  ${role.padEnd(7)} ${e}   ${p}`);
  }
  for (const a of ['Cash', 'Bank', 'bKash', 'Nagad']) await Account.updateOne({ name: a }, { name: a }, { upsert: true });
  for (const c of CATS) await Category.updateOne({ name: c }, { name: c }, { upsert: true });
}
module.exports = { app, seed, ready };
if (require.main === module) ready().then(() => app.listen(process.env.PORT || 5000, () => console.log('Softnext BD running on port', process.env.PORT || 5000)))
  .catch(e => { console.error('Could not start:', e.message); process.exit(1); });
