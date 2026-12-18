// Email + password login for the business portal. No database needed yet: accounts come from Vercel environment variables.
const crypto = require('crypto'), jwt = require('jsonwebtoken');
const ROLES = [['ceo', 'CEO'], ['editor', 'Video Editor'], ['sales', 'Sales Executive']];
const users = () => ROLES.map(([role, name]) => ({ id: role, role, name, email: (process.env[role.toUpperCase() + '_EMAIL'] || '').trim().toLowerCase(), pw: process.env[role.toUpperCase() + '_PASSWORD'] || '' })).filter(u => u.email && u.pw);
const h = s => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(h(a), h(b)); // constant-time compare
const secret = () => { if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) throw new Error('JWT_SECRET missing or too short'); return process.env.JWT_SECRET; };
const pub = u => ({ id: u.id, name: u.name, email: u.email, role: u.role });
const guard = (q, s) => q.headers['x-requested-with'] === 'softnext' || (s.status(403).json({ error: 'Bad request' }), false);
const COOKIE = 'HttpOnly; Secure; SameSite=Lax; Path=/';
const cookie = (name) => ((q) => (q.headers.cookie || '').split(/;\s*/).map(c => c.split('=')).find(([k]) => k === name)?.slice(1).join('='));
const who = q => { try { const { id } = jwt.verify(cookie('token')(q) || '', secret()); return users().find(u => u.id === id) || null; } catch { return null; } };
module.exports = { who, users, same, secret, pub, guard, COOKIE, getToken: cookie('token') };
