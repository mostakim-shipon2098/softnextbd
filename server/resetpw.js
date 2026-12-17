try { process.loadEnvFile(); } catch {}
const mongoose = require('mongoose'), bcrypt = require('bcryptjs'), { User } = require('./models'); const [, , email, pw] = process.argv;
if (!email || !pw) { console.log('Usage: npm run resetpw -- email newpassword'); process.exit(1); }
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/softnext').then(async () => { const r = await User.updateOne({ email: email.toLowerCase() }, { pw: await bcrypt.hash(pw, 12) }); console.log(r.matchedCount ? 'Password updated.' : 'No such user.'); process.exit(); });
