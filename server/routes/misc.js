import { Router } from 'express'; import bcrypt from 'bcryptjs'; import { v4 as uuid } from 'uuid'; import { read, write, insert, audit } from '../utils/store.js'; import { requireAuth, allow } from '../middleware/auth.js'; import { refreshStatuses } from '../utils/refresh.js';
const r = Router(); r.use(requireAuth); const ADMIN = allow(); const today = () => new Date().toISOString().slice(0, 10), plus = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const group = (l, k) => Object.entries(l.reduce((a, c) => (a[c[k] || 'Unassigned'] = (a[c[k] || 'Unassigned'] || 0) + 1, a), {})).map(([name, value]) => ({ name, value }));
const filt = (cs, q) => cs.filter(c => (!q.department || c.department === q.department) && (!q.type || c.type === q.type) && (!q.from || c.createdAt.slice(0, 10) >= q.from) && (!q.to || c.createdAt.slice(0, 10) <= q.to));
r.get('/dashboard', async (req, res) => {
  await refreshStatuses(); const all = await read('contracts'), cs = filt(all, req.query), n = s => cs.filter(c => c.status === s).length, ap = await read('approvals'), ob = await read('obligations');
  const months = [...Array(6)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return d.toISOString().slice(0, 7); });
  const mine = ap.filter(a => a.status === 'Pending' && (a.approverId === req.user.id || req.user.role === 'Super Admin'));
  res.json({ cards: { total: cs.length, active: n('Active'), draft: n('Draft'), pendingApprovals: n('Pending Approval'), expiringSoon: n('Expiring Soon'), expired: n('Expired'), terminated: n('Terminated'), totalValue: cs.reduce((s, c) => s + (+c.value || 0), 0) },
    status: group(cs, 'status'), types: group(cs, 'type'), monthly: months.map(m => ({ name: m, value: cs.filter(c => c.createdAt.startsWith(m)).length })), departments: [...new Set(all.map(c => c.department))],
    renewals: cs.filter(c => ['Active', 'Expiring Soon'].includes(c.status) && c.endDate && c.endDate <= plus(90)).sort((a, b) => a.endDate.localeCompare(b.endDate)).slice(0, 6),
    approvals: mine.slice(0, 6), overdue: ob.filter(o => ['Pending', 'In Progress'].includes(o.status) && o.dueDate < today()).length,
    upcomingObligations: ob.filter(o => ['Pending', 'In Progress'].includes(o.status) && o.dueDate >= today()).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5), activity: (await read('auditLogs')).slice(-8).reverse() });
});
r.get('/search', async (req, res) => {
  const s = String(req.query.q || '').toLowerCase(); if (s.length < 2) return res.json({ groups: [] }); const has = (o, ks) => ks.some(k => String(o[k] ?? '').toLowerCase().includes(s));
  const g = (label, l, ks, f) => ({ label, items: l.filter(o => has(o, ks)).slice(0, 5).map(f) });
  const out = [g('Contracts', await read('contracts'), ['title', 'contractNumber', 'secondParty', 'department', 'type'], c => ({ id: c.id, title: c.title, sub: `${c.contractNumber}, ${c.secondParty}`, path: `/contracts/${c.id}` })),
    g('Requests', await read('contractRequests'), ['title', 'counterparty', 'department'], c => ({ id: c.id, title: c.title, sub: c.status, path: '/requests' })),
    g('Obligations', await read('obligations'), ['title', 'contractTitle'], c => ({ id: c.id, title: c.title, sub: c.contractTitle, path: '/obligations' })),
    g('Documents', await read('documents'), ['name'], c => ({ id: c.id, title: c.name, sub: `v${c.version}`, path: `/contracts/${c.contractId}` })),
    g('Templates', await read('templates'), ['name', 'category'], c => ({ id: c.id, title: c.name, sub: c.category, path: '/templates' })),
    g('Clauses', await read('clauses'), ['name', 'category'], c => ({ id: c.id, title: c.name, sub: c.category, path: '/clauses' }))];
  res.json({ groups: out.filter(x => x.items.length) });
});
r.get('/reports', async (req, res) => {
  const cs = filt(await read('contracts'), req.query), t = req.query.report || 'status';
  if (t === 'expiry') return res.json(cs.filter(c => c.endDate && c.endDate <= plus(90) && ['Active', 'Expiring Soon'].includes(c.status)).sort((a, b) => a.endDate.localeCompare(b.endDate)).map(c => ({ name: c.title, value: Math.ceil((new Date(c.endDate) - Date.now()) / 864e5), total: c.value })));
  const key = { status: 'status', type: 'type', department: 'department', owner: 'ownerName', monthly: 'm' }[t] || 'status';
  const rows = cs.map(c => ({ ...c, m: c.createdAt.slice(0, 7) })), by = {}; rows.forEach(c => { const k = c[key] || 'Unassigned'; by[k] = by[k] || { name: k, value: 0, total: 0 }; by[k].value++; by[k].total += +c.value || 0; });
  res.json(Object.values(by).sort((a, b) => key === 'm' ? a.name.localeCompare(b.name) : b.value - a.value));
});
r.get('/notifications', async (req, res) => res.json((await read('notifications')).filter(n => n.userId === req.user.id || n.userId === 'all').reverse()));
r.patch('/notifications/read-all', async (req, res) => { const l = await read('notifications'); await write('notifications', l.map(n => n.userId === req.user.id || n.userId === 'all' ? { ...n, read: true } : n), false); res.json({ ok: true }); });
r.patch('/notifications/:id/read', async (req, res) => { const l = await read('notifications'); await write('notifications', l.map(n => n.id === req.params.id ? { ...n, read: true } : n), false); res.json({ ok: true }); });
r.delete('/notifications/:id', async (req, res) => { await write('notifications', (await read('notifications')).filter(n => n.id !== req.params.id), false); res.json({ ok: true }); });
r.get('/audit-logs', async (req, res) => { let l = await read('auditLogs'); const s = req.query.q?.toLowerCase(); if (s) l = l.filter(a => [a.user, a.action, a.module].some(v => v?.toLowerCase().includes(s))); res.json(l.slice(-300).reverse()); });
const safe = ({ passwordHash, ...u }) => u;
r.get('/users/directory', async (req, res) => res.json((await read('users')).filter(u => u.active).map(({ id, name, role }) => ({ id, name, role }))));
r.get('/users', ADMIN, async (req, res) => res.json((await read('users')).map(safe)));
r.post('/users', ADMIN, async (req, res) => { const b = req.body, us = await read('users');
  if (!b.name || !/^\S+@\S+\.\S+$/.test(b.email || '') || !b.role || (b.password || '').length < 8) return res.status(400).json({ error: 'Name, valid email, role and an 8+ character password are required.', errors: { password: '8+ characters.' } });
  if (us.some(u => u.email === b.email)) return res.status(400).json({ error: 'That email is already in use.', errors: { email: 'Already in use.' } });
  const u = await insert('users', { name: b.name, email: b.email, role: b.role, department: b.department, active: true, passwordHash: await bcrypt.hash(b.password, 10) }); await audit(req.user, 'Created user', 'Users', u.id); res.status(201).json(safe(u)); });
r.put('/users/:id', ADMIN, async (req, res) => { const us = await read('users'), i = us.findIndex(u => u.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'User not found.' }); const b = req.body;
  us[i] = { ...us[i], name: b.name ?? us[i].name, role: b.role ?? us[i].role, department: b.department ?? us[i].department, active: b.active ?? us[i].active, updatedAt: new Date().toISOString(), ...(b.password ? { passwordHash: await bcrypt.hash(b.password, 10) } : {}) };
  await write('users', us); await audit(req.user, 'Updated user', 'Users', us[i].id); res.json(safe(us[i])); });
r.delete('/users/:id', ADMIN, async (req, res) => { if (req.params.id === req.user.id) return res.status(400).json({ error: 'You can’t delete your own account.' });
  await write('users', (await read('users')).filter(u => u.id !== req.params.id)); await audit(req.user, 'Deleted user', 'Users', req.params.id); res.json({ ok: true }); });
const NAMES = ['users', 'contracts', 'contractRequests', 'approvals', 'templates', 'clauses', 'obligations', 'renewals', 'documents', 'notifications', 'auditLogs', 'signatures'];
r.get('/data/export', ADMIN, async (req, res) => { const o = {}; for (const n of NAMES) o[n] = await read(n); res.json(o); });
r.post('/data/import', ADMIN, async (req, res) => { const d = req.body; if (!d || NAMES.some(n => d[n] !== undefined && !Array.isArray(d[n]))) return res.status(400).json({ error: 'That file isn’t a ContractFlow export.' });
  for (const n of NAMES) if (d[n]) await write(n, d[n]); await audit(req.user, 'Imported data', 'Settings', 'all'); res.json({ ok: true }); });
export default r;
