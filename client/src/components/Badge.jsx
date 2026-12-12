export default function Badge({ v }) { if (v === undefined || v === '') return '—'; const s = String(v);
  const c = /Reject|Overdue|High|Cancel|Expired|Terminated|Sent Back/.test(s) ? 'bg-red-50 text-red-600' : /Approved|Completed|Active|Converted|Low|Yes/.test(s) ? 'bg-emerald-50 text-emerald-700' : /Medium|Pending|Submitted|Progress|Review|Information|Expiring/.test(s) ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
  return <span className={`px-2 py-1 rounded-md text-xs whitespace-nowrap ${c}`}>{s}</span>; }
