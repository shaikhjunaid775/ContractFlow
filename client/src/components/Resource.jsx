import { useEffect, useState } from 'react'; import { motion } from 'framer-motion'; import { Search, Plus, Pencil, Trash2 } from 'lucide-react'; import { api } from '../services/api'; import FormModal from './FormModal'; import Confirm from './Confirm'; import Badge from './Badge';
const BADGE = ['status', 'priority', 'riskLevel', 'active'];
export default function Resource({ cfg, header }) {
  const [items, setItems] = useState(null), [q, setQ] = useState(''), [modal, setModal] = useState(null), [del, setDel] = useState(null), [msg, setMsg] = useState(''), [tick, setTick] = useState(0);
  useEffect(() => { const t = setTimeout(() => api(`${cfg.api}?q=${encodeURIComponent(q)}`).then(d => { setItems(d); setMsg(''); }).catch(e => setMsg(e.message)), 200); return () => clearTimeout(t); }, [q, tick, cfg.api]);
  const go = p => p.then(() => setTick(t => t + 1)).catch(e => setMsg(e.message));
  const run = a => r => { let remarks; if (a.ask) { remarks = window.prompt(a.ask); if (remarks === null) return; } if (a.fn) return a.fn(r, setMsg); const [m, p, b] = a.run(r, remarks); go(api(p, { method: m, body: b })); };
  const cell = (r, k) => BADGE.includes(k) ? <Badge v={typeof r[k] === 'boolean' ? (r[k] ? 'Active' : 'Inactive') : r[k]} /> : k === 'value' && r[k] ? Number(r[k]).toLocaleString('en-IN') : (r[k] ?? '—');
  return <div className="px-2 pb-6"><div className="flex flex-wrap items-end justify-between gap-3 pb-4"><div><h1 className="text-3xl font-semibold text-slate-900">{cfg.title}</h1><p className="text-sm text-slate-500">{items ? `${items.length} records` : 'Loading…'}</p></div>
    {cfg.fields && <motion.button whileTap={{ scale: .96 }} onClick={() => setModal({})} className="h-10 px-4 rounded-full bg-slate-900 text-white text-sm font-medium flex items-center gap-1"><Plus size={16} />New {cfg.singular}</motion.button>}</div>
    {header}<section className="bg-white/60 rounded-3xl p-4 border border-white">
      <label className="relative block mb-4 max-w-md"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input className="field w-full pl-9" placeholder={`Search ${cfg.title.toLowerCase()}…`} value={q} onChange={e => setQ(e.target.value)} /></label>
      {msg && <p className="text-sm text-red-600 mb-2">{msg}</p>}
      {!items ? <div className="h-14 rounded-xl bg-white animate-pulse" /> : !items.length ? <p className="text-sm text-slate-500 p-10 text-center">{q ? 'Nothing matches that search.' : `No ${cfg.title.toLowerCase()} yet.`}</p> :
      <div className="bg-white rounded-2xl overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-400 border-b border-slate-100">{cfg.cols.map(([, l]) => <th key={l} className="font-medium px-4 py-3">{l}</th>)}<th /></tr></thead>
        <tbody>{items.map((r, i) => <motion.tr key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * .03 }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70">
          {cfg.cols.map(([k], j) => <td key={k} className={`px-4 py-3 ${j === 0 ? 'font-medium text-slate-900' : ''}`}>{cell(r, k)}</td>)}
          <td className="px-2 py-2 whitespace-nowrap text-right">{(cfg.actions || []).filter(a => !a.show || a.show(r)).map(a => <button key={a.label} onClick={() => run(a)(r)} className="h-8 px-3 mr-1 rounded-full text-xs border border-slate-200 hover:border-indigo-300">{a.label}</button>)}
            {cfg.fields && !cfg.noEdit && <button title="Edit" onClick={() => setModal(r)} className="p-2 rounded-full hover:bg-slate-100"><Pencil size={15} /></button>}{!cfg.noDelete && <button title="Delete" onClick={() => setDel(r)} className="p-2 rounded-full hover:bg-red-50 text-red-600"><Trash2 size={15} /></button>}</td></motion.tr>)}</tbody></table></div>}</section>
    {modal && <FormModal title={cfg.singular} fields={cfg.fields} initial={modal} path={cfg.api} onClose={() => setModal(null)} onSaved={() => { setModal(null); setTick(t => t + 1); }} />}
    {del && <Confirm text={`Delete this ${cfg.singular}? This can’t be undone from the app.`} onNo={() => setDel(null)} onYes={() => { go(api(`${cfg.api}/${del.id}`, { method: 'DELETE' })); setDel(null); }} />}</div>;
}
