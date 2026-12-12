import { useState } from 'react'; import { NavLink, Outlet, useLocation } from 'react-router-dom'; import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, FileText, Inbox, FileStack, Scale, CheckSquare, ListChecks, RefreshCw, FolderOpen, BarChart3, ScrollText, Settings, LogOut, PanelLeft } from 'lucide-react'; import { useAuth } from '../context/AuthContext'; import Topbar from '../components/Topbar';
const NAV = [['Dashboard', '/', LayoutDashboard], ['Contracts', '/contracts', FileText], ['Contract Requests', '/requests', Inbox], ['Templates', '/templates', FileStack], ['Clause Library', '/clauses', Scale], ['Approvals', '/approvals', CheckSquare], ['Obligations', '/obligations', ListChecks], ['Renewals', '/renewals', RefreshCw], ['Documents', '/documents', FolderOpen], ['Reports & Analytics', '/reports', BarChart3], ['Audit Logs', '/audit', ScrollText], ['Settings', '/settings', Settings]];
export default function AppLayout() {
  const { user, logout } = useAuth(), [open, setOpen] = useState(true), loc = useLocation(), nav = NAV.filter(n => n[1] !== '/settings' || user.role === 'Super Admin');
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2), btn = 'h-10 w-10 shrink-0 grid place-items-center rounded-full text-slate-500 hover:bg-white/60';
  return <div className="h-screen overflow-hidden p-3 md:p-4"><div className="app-frame h-full flex rounded-[28px] bg-gradient-to-br from-[#ece9fb] via-[#eef0f8] to-[#e9ecf5] p-3 gap-3 overflow-hidden">
    <nav className="no-print flex flex-col items-center gap-2 py-2 w-14 shrink-0 h-full">
      <div className="h-10 w-10 shrink-0 rounded-full bg-slate-600 text-white grid place-items-center font-semibold mb-2">C</div>
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-1 [scrollbar-width:none]">{nav.map(([l, to, I]) => <NavLink key={to} to={to} end={to === '/'} title={l} className={({ isActive }) => `${btn} transition ${isActive ? '!bg-white shadow-sm !text-slate-900' : ''}`}><I size={18} /></NavLink>)}</div>
      <div title={`${user.name} (${user.role})`} className="h-9 w-9 shrink-0 rounded-full bg-indigo-100 text-indigo-700 grid place-items-center text-xs font-semibold">{initials}</div>
      <button title="Sign out" onClick={logout} className={btn}><LogOut size={18} /></button><button title={open ? 'Collapse panel' : 'Expand panel'} onClick={() => setOpen(!open)} className={btn}><PanelLeft size={18} /></button></nav>
    <AnimatePresence initial={false}>{open && <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: 244, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="no-print hidden md:block shrink-0 overflow-hidden h-full">
      <div className="w-[244px] h-full flex flex-col bg-white/70 backdrop-blur rounded-3xl p-4 shadow-sm border border-white"><h2 className="font-semibold text-lg text-slate-900 mb-3 px-1">ContractFlow</h2>
        <div className="flex-1 overflow-y-auto space-y-0.5">{nav.map(([l, to, I]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${isActive ? 'bg-white shadow-sm text-slate-900 font-medium' : 'text-slate-600 hover:bg-white/60'}`}><I size={15} />{l}</NavLink>)}</div>
        <p className="text-xs text-slate-400 pt-3 px-1 border-t border-slate-100">{user.name}<br />{user.role}</p></div></motion.aside>}</AnimatePresence>
    <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden"><Topbar /><motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><Outlet /></motion.div></main>
  </div></div>;
}
