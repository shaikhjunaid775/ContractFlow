import { read, write, audit } from './store.js';
export async function refreshStatuses() {
  const all = await read('contracts'), today = new Date().toISOString().slice(0, 10), soon = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10); let n = 0;
  for (const c of all) { let to = null;
    if (['Active', 'Expiring Soon'].includes(c.status) && c.endDate) { if (c.endDate < today) to = 'Expired'; else if (c.endDate <= soon && c.status === 'Active') to = 'Expiring Soon'; }
    if (to) { await audit(null, `Auto status: ${c.status} → ${to}`, 'Contracts', c.id, { status: c.status }, { status: to }); c.status = to; n++; } }
  if (n) await write('contracts', all);
}
