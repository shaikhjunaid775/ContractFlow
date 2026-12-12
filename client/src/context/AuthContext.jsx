import { createContext, useContext, useEffect, useState } from 'react'; import { api } from '../services/api';
const Ctx = createContext(null); export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => { const off = () => setUser(null); window.addEventListener('cf-logout', off);
    (localStorage.getItem('cf_token') ? api('/auth/me').then(setUser).catch(() => {}) : Promise.resolve()).finally(() => setReady(true));
    return () => window.removeEventListener('cf-logout', off); }, []);
  const login = async (email, password) => { const d = await api('/auth/login', { method: 'POST', body: { email, password } }); localStorage.setItem('cf_token', d.token); setUser(d.user); };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); localStorage.removeItem('cf_token'); setUser(null); };
  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
}
