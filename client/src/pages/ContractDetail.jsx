import { useEffect, useState } from 'react'; import { useParams, Link } from 'react-router-dom'; import { motion } from 'framer-motion'; import { Download, Trash2, Upload } from 'lucide-react';
import { api, download } from '../services/api'; import ContractForm from '../components/ContractForm'; import Confirm from '../components/Confirm';
const TABS = ['Overview', 'Documents', 'Activity'];
export default function ContractDetail() {
  const { id } = useParams(), [c, setC] = useState(null), [tab, setTab] = useState('Overview'), [docs, setDocs] = useState([]), [log, setLog] = useState([]), [edit, setEdit] = useState(false), [del, setDel] = useState(null), [msg, setMsg] = useState('');
  const load = () => Promise.all([api(`/contracts/${id}`).then(setC), api(`/documents?contractId=${id}`).then(setDocs), api(`/contracts/${id}/activity`).then(setLog)]).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, [id]);
  const act = p => p.then(() => { setMsg(''); load(); }).catch(e => setMsg(e.message));
  const upload = e => { const f = e.target.files[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); fd.append('contractId', id); e.target.value = ''; act(api('/documents/upload', { method: 'POST', body: fd })); };
  if (!c) return <p className="p-6 text-sm text-slate-500">{msg || 'Loading contract…'}</p>;
  const row = (l, v) => <div key={l}><dt className="text-xs text-slate-400">{l}</dt><dd className="text-sm text-slate-800">{v || '—'}</dd></div>;
  return <div className="px-2">
    <Link to="/contracts" className="text-sm text-slate-500 hover:text-slate-800">Contracts</Link><span className="text-slate-300"> / {c.contractNumber}</span>
    <div className="flex flex-wrap items-end justify-between gap-3 my-3"><div><h1 className="text-3xl font-semibold text-slate-900">{c.title}</h1><p className="text-sm text-slate-500">{c.status} with {c.secondParty}</p></div>
      <div className="flex flex-wrap gap-2">{c.transitions.map(s => <button key={s} onClick={() => act(api(`/contracts/${id}/status`, { method: 'PATCH', body: { status: s } }))} className="h-9 px-3 rounded-full text-sm bg-white border border-slate-200 hover:border-indigo-300">Move to {s}</button>)}
        <button onClick={() => setEdit(true)} className="h-9 px-4 rounded-full text-sm bg-slate-900 text-white">Edit</button></div></div>
    {msg && <p className="text-sm text-red-600 mb-2">{msg}</p>}
    <div className="flex gap-1 mb-4 bg-white/60 rounded-full p-1 w-fit">{TABS.map(t => <button key={t} onClick={() => setTab(t)} className="relative px-4 py-1.5 text-sm rounded-full">{tab === t && <motion.span layoutId="tab" className="absolute inset-0 bg-white rounded-full shadow-sm" />}<span className="relative">{t}</span></button>)}</div>
    <motion.section key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-6">
      {tab === 'Overview' && <dl className="grid sm:grid-cols-3 gap-5">{[['Type', c.type], ['Department', c.department], ['Owner', c.ownerName], ['Value', c.value ? `${c.currency} ${Number(c.value).toLocaleString('en-IN')}` : ''], ['Start', c.startDate], ['End', c.endDate], ['Counterparty email', c.secondPartyEmail], ['Notice period', c.noticePeriod && `${c.noticePeriod} days`], ['Governing law', c.governingLaw], ['Description', c.description], ['Notes', c.notes]].map(x => row(...x))}</dl>}
      {tab === 'Documents' && <><label className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-slate-900 text-white text-sm cursor-pointer mb-4"><Upload size={15} />Upload file<input type="file" hidden onChange={upload} /></label>
        {!docs.length ? <p className="text-sm text-slate-500">No documents yet. Upload a PDF or DOCX. Re-uploading the same file name adds a new version.</p> :
        docs.map(d => <div key={d.id} className="flex items-center justify-between border-b border-slate-100 py-3 text-sm"><div><b className="font-medium">{d.name}</b> <span className="text-xs bg-indigo-50 text-indigo-700 rounded px-1.5">v{d.version}</span><div className="text-xs text-slate-400">{d.uploadedBy}, {new Date(d.createdAt).toLocaleString()}</div></div>
          <div className="flex gap-1"><button title="Download" onClick={() => download(`/documents/${d.id}/download`, d.name).catch(e => setMsg(e.message))} className="p-2 rounded-full hover:bg-slate-100"><Download size={16} /></button>
            <button title="Delete" onClick={() => setDel(d)} className="p-2 rounded-full hover:bg-red-50 text-red-600"><Trash2 size={16} /></button></div></div>)}</>}
      {tab === 'Activity' && <ol className="border-l-2 border-indigo-100 ml-2">{log.map(a => <li key={a.id} className="pl-4 pb-4 relative"><span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-indigo-400" /><p className="text-sm">{a.action}</p><p className="text-xs text-slate-400">{a.user}, {new Date(a.timestamp).toLocaleString()}</p></li>)}</ol>}
    </motion.section>
    {edit && <ContractForm initial={c} onClose={() => setEdit(false)} onSaved={() => { setEdit(false); load(); }} />}
    {del && <Confirm text={`Delete ${del.name} v${del.version}? The file is removed from disk.`} onNo={() => setDel(null)} onYes={() => { act(api(`/documents/${del.id}`, { method: 'DELETE' })); setDel(null); }} />}
  </div>;
}
