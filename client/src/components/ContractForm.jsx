import { useState } from 'react'; import { motion } from 'framer-motion'; import { X } from 'lucide-react'; import { api } from '../services/api';
export const TYPES = ['Vendor Service Agreement','Non-Disclosure Agreement','Employment Agreement','Software License Agreement','Consultancy Agreement','Purchase Agreement','Partnership Agreement','Lease Agreement','Data Processing Agreement'];
const F = [['title','Contract title','text',2],['type','Contract type','select'],['department','Department'],['secondParty','Counterparty'],['secondPartyEmail','Counterparty email','email'],['value','Contract value','number'],['currency','Currency','cur'],['startDate','Start date','date'],['endDate','End date','date'],['noticePeriod','Notice period (days)','number'],['governingLaw','Governing law'],['description','Description','area',2],['notes','Internal notes','area',2]];
export default function ContractForm({ initial, onClose, onSaved }) {
  const [v, setV] = useState({ currency: 'INR', ...initial }), [errs, setErrs] = useState({}), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const save = async submit => { setBusy(true); setMsg(''); try {
      const c = initial?.id ? await api(`/contracts/${initial.id}`, { method: 'PUT', body: v }) : await api('/contracts', { method: 'POST', body: { ...v, submit } }); onSaved(c);
    } catch (e) { setErrs(e.errors || {}); setMsg(e.message); } finally { setBusy(false); } };
  const input = ([k, l, t = 'text', span]) => { const p = { className: 'field w-full' + (t === 'area' ? ' h-20 py-2' : ''), value: v[k] ?? '', onChange: e => setV({ ...v, [k]: e.target.value }) };
    return <label key={k} className={span ? 'sm:col-span-2' : ''}><span className="text-xs text-slate-500">{l}</span>
      {t === 'select' ? <select {...p}><option value="">Choose…</option>{TYPES.map(x => <option key={x}>{x}</option>)}</select> : t === 'cur' ? <select {...p}>{['INR','USD','EUR','GBP'].map(x => <option key={x}>{x}</option>)}</select> : t === 'area' ? <textarea {...p} /> : <input type={t} {...p} />}
      {errs[k] && <span className="text-xs text-red-600">{errs[k]}</span>}</label>; };
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
    <motion.div initial={{ y: 30, scale: .97 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', damping: 22 }} onClick={e => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
      <div className="flex justify-between mb-4"><h2 className="text-xl font-semibold">{initial?.id ? 'Edit contract' : 'New contract'}</h2><button onClick={onClose} aria-label="Close"><X /></button></div>
      <div className="grid sm:grid-cols-2 gap-3">{F.map(input)}</div>
      {msg && <p className="text-sm text-red-600 mt-3">{msg}</p>}
      <div className="flex justify-end gap-2 mt-5"><button onClick={onClose} className="px-4 h-10 rounded-full text-sm hover:bg-slate-100">Cancel</button>
        <button disabled={busy} onClick={() => save(false)} className="px-4 h-10 rounded-full text-sm border border-slate-200">{initial?.id ? 'Save changes' : 'Save as draft'}</button>
        {!initial?.id && <button disabled={busy} onClick={() => save(true)} className="px-4 h-10 rounded-full text-sm bg-slate-900 text-white">Submit for review</button>}</div>
    </motion.div></motion.div>;
}
