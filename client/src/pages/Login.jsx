import { useState } from 'react'; import { motion } from 'framer-motion'; import { useNavigate, Navigate } from 'react-router-dom'; import { Loader2 } from 'lucide-react'; import { useAuth } from '../context/AuthContext';
const DEMO = [['Super Admin','admin'],['Legal Manager','legal'],['Contract Manager','contracts'],['Department Manager','dept'],['Approver','approver'],['Employee','employee']];
export default function Login() {
  const { user, login } = useAuth(), nav = useNavigate();
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/contracts" replace />;
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true); try { await login(email, password); nav('/'); } catch (x) { setErr(x.message); } finally { setBusy(false); } };
  return <div className="min-h-screen grid place-items-center p-4 bg-gradient-to-br from-[#eef0fb] via-[#f3f1fb] to-[#e6e9f4]">
    <motion.div initial={{ opacity: 0, y: 24, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} className="w-full max-w-4xl grid md:grid-cols-2 bg-white/80 backdrop-blur rounded-[28px] shadow-xl shadow-indigo-900/5 border border-white overflow-hidden">
      <form onSubmit={submit} className="p-10 flex flex-col gap-4">
        <div className="h-11 w-11 rounded-full bg-slate-600 text-white grid place-items-center font-semibold">C</div>
        <div><h1 className="text-3xl font-semibold text-slate-900">Sign in to ContractFlow</h1><p className="text-slate-500 mt-1 text-sm">Track every agreement from request to renewal.</p></div>
        <input className="field" type="email" placeholder="Work email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="field" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        {err && <motion.p initial={{ x: -6 }} animate={{ x: [6, -4, 0] }} className="text-sm text-red-600">{err}</motion.p>}
        <motion.button whileTap={{ scale: .97 }} disabled={busy} className="h-11 rounded-full bg-slate-900 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Sign in</motion.button>
      </form>
      <div className="bg-[#f4f4fb] p-10 border-l border-slate-100">
        <h2 className="font-semibold text-slate-900">Demo accounts</h2><p className="text-sm text-slate-500 mb-4">Pick a role to fill the form. Password for all: <b className="text-slate-700">Demo@123</b></p>
        <div className="grid gap-2">{DEMO.map(([role, id], i) => <motion.button type="button" key={id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25 + i * .05 }}
          onClick={() => { setEmail(`${id}@contractflow.local`); setPassword('Demo@123'); }}
          className={`text-left rounded-xl px-4 py-2.5 border transition ${email.startsWith(id + '@') ? 'bg-white border-indigo-300 ring-4 ring-indigo-100' : 'bg-white/60 border-transparent hover:bg-white'}`}>
          <div className="text-sm font-medium text-slate-800">{role}</div><div className="text-xs text-slate-500">{id}@contractflow.local</div></motion.button>)}</div>
      </div>
    </motion.div></div>;
}
