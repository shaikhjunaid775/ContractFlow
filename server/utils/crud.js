import { Router } from 'express'; import { read, write, insert, audit } from './store.js'; import { requireAuth, allow } from '../middleware/auth.js';
const strip = ({ id, createdAt, updatedAt, ...r }) => r;
export function crud(name, { roles, required = [], module, list, defaults }) {
  const r = Router(), W = allow(...roles); r.use(requireAuth);
  const check = b => { const e = {}; required.forEach(k => { if (!String(b[k] ?? '').trim()) e[k] = 'Required.'; }); return e; };
  r.get('/', async (req, res) => { let l = await read(name); if (list) l = list(l, req); const s = req.query.q?.toLowerCase(); if (s) l = l.filter(x => JSON.stringify(x).toLowerCase().includes(s)); res.json([...l].reverse()); });
  r.post('/', W, async (req, res) => { const errors = check(req.body); if (Object.keys(errors).length) return res.status(400).json({ error: 'Fix the highlighted fields.', errors });
    const rec = await insert(name, { ...(defaults?.(req) || {}), ...strip(req.body) }); await audit(req.user, `Created ${module}`, module, rec.id, null, rec); res.status(201).json(rec); });
  r.put('/:id', W, async (req, res) => { const all = await read(name), i = all.findIndex(x => x.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Record not found.' });
    const next = { ...all[i], ...strip(req.body), updatedAt: new Date().toISOString() }, errors = check(next); if (Object.keys(errors).length) return res.status(400).json({ error: 'Fix the highlighted fields.', errors });
    const prev = all[i]; all[i] = next; await write(name, all); await audit(req.user, `Updated ${module}`, module, prev.id, prev, next); res.json(next); });
  r.delete('/:id', W, async (req, res) => { const all = await read(name), g = all.find(x => x.id === req.params.id); if (!g) return res.status(404).json({ error: 'Record not found.' });
    await write(name, all.filter(x => x !== g)); await audit(req.user, `Deleted ${module}`, module, g.id, g, null); res.json({ ok: true }); });
  return r;
}
