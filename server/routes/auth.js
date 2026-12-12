import { Router } from 'express'; import bcrypt from 'bcryptjs'; import { v4 as uuid } from 'uuid';
import { read, write, audit } from '../utils/store.js'; import { requireAuth } from '../middleware/auth.js';
const r = Router();
r.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' });
  const u = (await read('users')).find(x => x.email.toLowerCase() === String(email).toLowerCase());
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
  const token = uuid(), sessions = await read('sessions');
  sessions.push({ token, userId: u.id, createdAt: new Date().toISOString() }); await write('sessions', sessions, false);
  await audit(u, 'Login', 'Auth', u.id); const { passwordHash, ...safe } = u; res.json({ token, user: safe });
});
r.post('/logout', requireAuth, async (req, res) => {
  await write('sessions', (await read('sessions')).filter(s => s.token !== req.token), false);
  await audit(req.user, 'Logout', 'Auth', req.user.id); res.json({ ok: true });
});
r.get('/me', requireAuth, (req, res) => res.json(req.user));
export default r;
