import { Router } from 'express'; import { read, write, insert, audit } from '../utils/store.js'; import { requireAuth, allow } from '../middleware/auth.js'; import { FLOW } from '../utils/lifecycle.js'; import { notify } from '../utils/notify.js';
const r = Router(); r.use(requireAuth);
r.get('/', async (req, res) => res.json((await read('approvals')).reverse()));
r.post('/', allow('Legal Manager', 'Contract Manager', 'Department Manager'), async (req, res) => {
  const { contractId, approverIds = [], mode = 'sequential' } = req.body; if (!contractId || !approverIds.length) return res.status(400).json({ error: 'Choose a contract and at least one approver.' });
  const cs = await read('contracts'), j = cs.findIndex(c => c.id === contractId), us = await read('users'); if (j < 0) return res.status(404).json({ error: 'Contract not found.' });
  if (!FLOW[cs[j].status]?.includes('Pending Approval')) return res.status(400).json({ error: `A contract in ${cs[j].status} can’t be sent for approval.` });
  const out = []; for (const [k, id] of approverIds.entries()) { const u = us.find(x => x.id === id); if (!u) continue;
    out.push(await insert('approvals', { contractId, contractTitle: cs[j].title, approverId: id, approver: u.name, level: mode === 'sequential' ? k + 1 : 1, mode, status: 'Pending', remarks: '', actionDate: null }));
    await notify(id, 'Approval pending', `Approval needed: ${cs[j].title}`, '/approvals'); }
  cs[j] = { ...cs[j], status: 'Pending Approval', updatedAt: new Date().toISOString() }; await write('contracts', cs);
  await audit(req.user, `Sent for ${mode} approval (${out.length} approvers)`, 'Contracts', contractId); res.status(201).json(out);
});
r.patch('/:id/action', async (req, res) => {
  const { action, remarks } = req.body, all = await read('approvals'), i = all.findIndex(a => a.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Approval not found.' });
  const a = all[i]; if (a.status !== 'Pending') return res.status(400).json({ error: `This approval is already ${a.status}.` });
  if (a.approverId !== req.user.id && req.user.role !== 'Super Admin') return res.status(403).json({ error: 'This approval is assigned to someone else.' });
  if (!['approve', 'reject', 'sendback'].includes(action)) return res.status(400).json({ error: 'Unknown action.' });
  if (action !== 'approve' && !remarks?.trim()) return res.status(400).json({ error: 'Add remarks when you reject or send back.' });
  const sib = all.filter(x => x.contractId === a.contractId && x.status !== 'Cancelled');
  if (action === 'approve' && sib.some(x => x.level < a.level && x.status !== 'Approved')) return res.status(400).json({ error: 'An earlier approval level is still open.' });
  const status = { approve: 'Approved', reject: 'Rejected', sendback: 'Sent Back' }[action], now = new Date().toISOString(); all[i] = { ...a, status, remarks: remarks || '', actionDate: now, updatedAt: now };
  const cs = await read('contracts'), j = cs.findIndex(c => c.id === a.contractId); let cStatus = null;
  if (action === 'reject') cStatus = 'Rejected'; if (action === 'sendback') cStatus = 'Under Negotiation';
  if (cStatus) all.forEach((x, k) => { if (x.contractId === a.contractId && x.status === 'Pending') all[k] = { ...x, status: 'Cancelled' }; });
  else if (all.filter(x => x.contractId === a.contractId && x.status !== 'Cancelled').every(x => x.status === 'Approved')) cStatus = 'Approved';
  if (cStatus && j >= 0) { cs[j] = { ...cs[j], status: cStatus, updatedAt: now }; await write('contracts', cs); if (cs[j].ownerId) await notify(cs[j].ownerId, `Contract ${cStatus}`, `${cs[j].title} is now ${cStatus}.`, `/contracts/${cs[j].id}`); }
  await write('approvals', all); await audit(req.user, `Approval ${status}${remarks ? `: ${remarks}` : ''}`, 'Contracts', a.contractId, { status: 'Pending' }, { status }); res.json(all[i]);
});
export default r;
