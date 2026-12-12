import { read } from '../utils/store.js';
export async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const s = (await read('sessions')).find(x => x.token === token);
  if (!s) return res.status(401).json({ error: 'Your session has ended. Sign in again.' });
  const u = (await read('users')).find(x => x.id === s.userId && x.active);
  if (!u) return res.status(401).json({ error: 'Account not found or disabled.' });
  const { passwordHash, ...safe } = u; req.user = safe; req.token = token; next();
}
export const allow = (...roles) => (req, res, next) => req.user.role === 'Super Admin' || roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'You don’t have permission for this action.' });
