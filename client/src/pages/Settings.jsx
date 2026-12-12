import { useRef, useState } from 'react'; import { api, save } from '../services/api'; import Resource from '../components/Resource'; import { RES } from '../resources';
export default function Settings() {
  const [msg, setMsg] = useState(''), file = useRef();
  const imp = async e => { const f = e.target.files[0]; if (!f) return; try { await api('/data/import', { method: 'POST', body: JSON.parse(await f.text()) }); setMsg('Data imported. Reload the page to see it.'); } catch (x) { setMsg(x.message || 'That file isn’t valid JSON.'); } e.target.value = ''; };
  return <Resource cfg={RES.users} header={<div className="pb-3 flex flex-wrap items-center gap-2"><button onClick={() => api('/data/export').then(d => save(new Blob([JSON.stringify(d, null, 2)]), 'contractflow-data.json')).catch(e => setMsg(e.message))} className="h-9 px-4 rounded-full text-sm bg-white border border-slate-200">Export all data</button>
    <button onClick={() => file.current.click()} className="h-9 px-4 rounded-full text-sm bg-white border border-slate-200">Import data</button><input ref={file} type="file" accept=".json" hidden onChange={imp} /><span className="text-xs text-slate-500">Local JSON storage suits one machine, not secure multi-user production use.</span>{msg && <span className="text-sm text-indigo-700">{msg}</span>}</div>} />;
}
