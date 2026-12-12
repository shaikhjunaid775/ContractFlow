import { Router } from 'express'; import { refreshStatuses } from '../utils/refresh.js'; import { v4 as uuid } from 'uuid'; import { read, write, audit } from '../utils/store.js'; import { requireAuth, allow } from '../middleware/auth.js'; import { FLOW, validate, pick } from '../utils/lifecycle.js';
const r = Router(); r.use(requireAuth); const EDIT = allow('Legal Manager', 'Contract Manager');
const nextNumber = list => `CF-${new Date().getFullYear()}-${String(Math.max(0, ...list.map(c => +c.contractNumber.split('-')[2] || 0)) + 1).padStart(4, '0')}`;
async function find(id, res) { const all = await read('contracts'), i = all.findIndex(c => c.id === id); if (i < 0) res.status(404).json({ error: 'Contract not found.' }); return [all, i]; }
r.get('/', async (req, res) => {
  await refreshStatuses(); let list = await read('contracts'); const { scope, q, type, status, sort = 'endDate' } = req.query; const total = list.length;
  if (scope === 'mine') list = list.filter(c => c.ownerId === req.user.id);
  if (q) { const s = q.toLowerCase(); list = list.filter(c => [c.title, c.secondParty, c.ownerName, c.contractNumber].some(v => v?.toLowerCase().includes(s))); }
  if (type) list = list.filter(c => c.type === type); if (status) list = list.filter(c => c.status === status);
  list.sort((a, b) => sort === 'value' ? b.value - a.value : String(a[sort]).localeCompare(String(b[sort]))); res.json({ total, items: list });
});
r.get('/:id', async (req, res) => { const [all, i] = await find(req.params.id, res); if (i >= 0) res.json({ ...all[i], transitions: FLOW[all[i].status] || [] }); });
r.get('/:id/activity', async (req, res) => res.json((await read('auditLogs')).filter(a => a.recordId === req.params.id).reverse()));
r.post('/', EDIT, async (req, res) => {
  const errors = validate(req.body); if (Object.keys(errors).length) return res.status(400).json({ error: 'Fix the highlighted fields.', errors });
  const all = await read('contracts'), now = new Date().toISOString();
  const c = { id: uuid(), currency: 'INR', value: 0, ...pick(req.body), contractNumber: nextNumber(all), status: req.body.submit ? 'Pending Review' : 'Draft', firstParty: 'ContractFlow Pvt Ltd', ownerId: req.user.id, ownerName: req.user.name, department: req.body.department || req.user.department, riskLevel: 'Low', riskScore: 10, createdAt: now, updatedAt: now };
  all.push(c); await write('contracts', all); await audit(req.user, 'Created contract', 'Contracts', c.id, null, c); res.status(201).json(c);
});
r.put('/:id', EDIT, async (req, res) => {
  const [all, i] = await find(req.params.id, res); if (i < 0) return; const prev = all[i], next = { ...prev, ...pick(req.body), updatedAt: new Date().toISOString() };
  const errors = validate(next); if (Object.keys(errors).length) return res.status(400).json({ error: 'Fix the highlighted fields.', errors });
  all[i] = next; await write('contracts', all); await audit(req.user, 'Updated contract', 'Contracts', prev.id, prev, next); res.json(next);
});
r.patch('/:id/status', EDIT, async (req, res) => {
  const [all, i] = await find(req.params.id, res); if (i < 0) return; const from = all[i].status, to = req.body.status;
  if (!(FLOW[from] || []).includes(to)) return res.status(400).json({ error: `A contract can’t move from ${from} to ${to}.` });
  all[i] = { ...all[i], status: to, updatedAt: new Date().toISOString() }; await write('contracts', all);
  await audit(req.user, `Status changed: ${from} → ${to}`, 'Contracts', all[i].id, { status: from }, { status: to }); res.json(all[i]);
});
r.post('/:id/duplicate', EDIT, async (req, res) => {
  const [all, i] = await find(req.params.id, res); if (i < 0) return; const now = new Date().toISOString();
  const c = { ...all[i], id: uuid(), title: `${all[i].title} (copy)`, contractNumber: nextNumber(all), status: 'Draft', ownerId: req.user.id, ownerName: req.user.name, createdAt: now, updatedAt: now };
  all.push(c); await write('contracts', all); await audit(req.user, 'Duplicated contract', 'Contracts', c.id, null, { from: all[i].id }); res.status(201).json(c);
});
r.delete('/:id', EDIT, async (req, res) => {
  const [all, i] = await find(req.params.id, res); if (i < 0) return; const [gone] = all.splice(i, 1);
  await write('contracts', all); await audit(req.user, 'Deleted contract', 'Contracts', gone.id, gone, null); res.json({ ok: true });
});
export default r;
