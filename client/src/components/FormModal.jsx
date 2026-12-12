import { useEffect, useState } from 'react'; import { motion } from 'framer-motion'; import { X } from 'lucide-react'; import { api } from '../services/api';
// field: [key, label, type, required, span, options]
export default function FormModal({ title, fields, initial, path, onClose, onSaved }) {
  const [v, setV] = useState(initial || {}), [errs, setErrs] = useState({}), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [cs, setCs] = useState([]);
  useEffect(() => { if (fields.some(f => f[2] === 'contract')) api('/contracts?scope=all').then(d => setCs(d.items)); }, []);
  const submit = async () => { const e = {}; fields.forEach(([k, l, t, req]) => { if (req && !String(v[k] ?? '').trim() && !(t === 'password' && initial?.id)) e[k] = 'Required.'; });
    if (Object.keys(e).length) { setErrs(e); return setMsg('Fix the highlighted fields.'); } setBusy(true); setMsg('');
    try { onSaved(await api(initial?.id ? `${path}/${initial.id}` : path, { method: initial?.id ? 'PUT' : 'POST', body: v })); } catch (x) { setErrs(x.errors || {}); setMsg(x.message); } finally { setBusy(false); } };
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
    <motion.div initial={{ y: 30, scale: .97 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', damping: 22 }} onClick={e => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
      <div className="flex justify-between mb-4"><h2 className="text-xl font-semibold">{initial?.id ? 'Edit' : 'New'} {title}</h2><button onClick={onClose} aria-label="Close"><X /></button></div>
      <div className="grid sm:grid-cols-2 gap-3">{fields.map(([k, l, t = 'text', req, span, opts]) => { const p = { className: 'field w-full' + (t === 'area' ? ' h-24 py-2' : ''), value: v[k] ?? '', onChange: e => setV({ ...v, [k]: e.target.value }) };
        return <label key={k} className={span ? 'sm:col-span-2' : ''}><span className="text-xs text-slate-500">{l}{req && ' *'}</span>
          {t === 'select' ? <select {...p}><option value="">Choose…</option>{opts.map(o => <option key={o}>{o}</option>)}</select>
            : t === 'contract' ? <select {...p} value={v.contractId ?? ''} onChange={e => setV({ ...v, contractId: e.target.value, contractTitle: cs.find(c => c.id === e.target.value)?.title })}><option value="">Choose contract…</option>{cs.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
            : t === 'area' ? <textarea {...p} /> : <input type={t} {...p} />}{errs[k] && <span className="text-xs text-red-600">{errs[k]}</span>}</label>; })}</div>
      {msg && <p className="text-sm text-red-600 mt-3">{msg}</p>}
      <div className="flex justify-end gap-2 mt-5"><button onClick={onClose} className="px-4 h-10 rounded-full text-sm hover:bg-slate-100">Cancel</button><button disabled={busy} onClick={submit} className="px-5 h-10 rounded-full text-sm bg-slate-900 text-white">Save</button></div>
    </motion.div></motion.div>;
}
