import { v4 as uuid } from 'uuid'; import { crud } from '../utils/crud.js'; import { read, write, audit } from '../utils/store.js'; import { allow } from '../middleware/auth.js'; import { notify } from '../utils/notify.js';
const ALL = ['Legal Manager', 'Contract Manager', 'Department Manager', 'Approver', 'Employee'], LEGAL = ['Legal Manager'], OPS = ['Legal Manager', 'Contract Manager'], today = () => new Date().toISOString().slice(0, 10);
export const requests = crud('contractRequests', { roles: ALL, required: ['title', 'requestType', 'counterparty'], module: 'Requests', defaults: r => ({ status: 'Submitted', requester: r.user.name, requesterId: r.user.id, history: [{ status: 'Submitted', by: r.user.name, at: new Date().toISOString() }] }) });
const RF = { Submitted: ['Under Review'], 'Under Review': ['Approved', 'Rejected', 'Additional Information Required'], 'Additional Information Required': ['Under Review'] };
requests.patch('/:id/status', allow('Legal Manager', 'Contract Manager', 'Department Manager'), async (req, res) => {
  const all = await read('contractRequests'), i = all.findIndex(x => x.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Request not found.' });
  const { status, remarks } = req.body, from = all[i].status;
  if (!(RF[from] || []).includes(status)) return res.status(400).json({ error: `A request can’t move from ${from} to ${status}.` });
  if (['Rejected', 'Additional Information Required'].includes(status) && !remarks?.trim()) return res.status(400).json({ error: 'Add remarks for this action.' });
  all[i] = { ...all[i], status, updatedAt: new Date().toISOString(), history: [...(all[i].history || []), { status, remarks, by: req.user.name, at: new Date().toISOString() }] };
  await write('contractRequests', all); await audit(req.user, `Request ${from} → ${status}`, 'Requests', all[i].id, { status: from }, { status });
  if (all[i].requesterId) await notify(all[i].requesterId, 'Request update', `Your request “${all[i].title}” is now ${status}.`, '/requests'); res.json(all[i]);
});
requests.post('/:id/convert', allow(...OPS), async (req, res) => {
  const all = await read('contractRequests'), i = all.findIndex(x => x.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Request not found.' });
  const q = all[i]; if (q.status !== 'Approved') return res.status(400).json({ error: 'Only approved requests can become contracts.' });
  const cs = await read('contracts'), now = new Date().toISOString(), n = Math.max(0, ...cs.map(c => +c.contractNumber.split('-')[2] || 0)) + 1;
  const c = { id: uuid(), title: q.title, contractNumber: `CF-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`, type: q.requestType, status: 'Draft', firstParty: 'ContractFlow Pvt Ltd', secondParty: q.counterparty, department: q.department, value: Number(q.value) || 0, currency: 'INR', startDate: q.requiredStartDate, description: q.description, ownerId: req.user.id, ownerName: req.user.name, riskLevel: 'Low', riskScore: 10, createdAt: now, updatedAt: now };
  cs.push(c); await write('contracts', cs); all[i] = { ...q, status: 'Converted to Contract', contractId: c.id, history: [...(q.history || []), { status: 'Converted to Contract', by: req.user.name, at: now }] }; await write('contractRequests', all);
  await audit(req.user, 'Converted request to contract', 'Requests', q.id, null, { contractId: c.id }); res.json(c);
});
export const templates = crud('templates', { roles: LEGAL, required: ['name', 'category'], module: 'Templates', defaults: () => ({ active: true }) });
export const clauses = crud('clauses', { roles: LEGAL, required: ['name', 'category', 'content'], module: 'Clauses', defaults: r => ({ version: 1, createdBy: r.user.name, status: 'Active' }) });
export const obligations = crud('obligations', { roles: OPS, required: ['title', 'contractId', 'dueDate'], module: 'Obligations', defaults: () => ({ status: 'Pending' }),
  list: l => l.map(o => ['Pending', 'In Progress'].includes(o.status) && o.dueDate < today() ? { ...o, status: 'Overdue' } : o) });
export const renewals = crud('renewals', { roles: OPS, required: ['contractId', 'newEndDate'], module: 'Renewals', defaults: () => ({ status: 'Pending' }) });
renewals.post('/:id/apply', allow(...OPS), async (req, res) => {
  const rs = await read('renewals'), i = rs.findIndex(x => x.id === req.params.id); if (i < 0 || rs[i].status === 'Completed') return res.status(400).json({ error: 'Renewal not found or already applied.' });
  const cs = await read('contracts'), j = cs.findIndex(c => c.id === rs[i].contractId); if (j < 0) return res.status(404).json({ error: 'Contract not found.' });
  const prev = cs[j]; cs[j] = { ...prev, endDate: rs[i].newEndDate, status: 'Active', updatedAt: new Date().toISOString() }; rs[i] = { ...rs[i], status: 'Completed', previousEndDate: prev.endDate, appliedAt: new Date().toISOString() };
  await write('contracts', cs); await write('renewals', rs); await audit(req.user, `Renewed until ${rs[i].newEndDate}`, 'Contracts', prev.id, { endDate: prev.endDate }, { endDate: rs[i].newEndDate }); res.json(rs[i]);
});
