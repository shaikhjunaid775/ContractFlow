import { Router } from 'express'; import multer from 'multer'; import path from 'path'; import fs from 'fs/promises'; import { v4 as uuid } from 'uuid';
import { read, insert, write, audit } from '../utils/store.js'; import { requireAuth, allow } from '../middleware/auth.js';
const DIR = path.resolve('uploads/contracts');
const up = multer({ storage: multer.diskStorage({ destination: DIR, filename: (q, f, cb) => cb(null, uuid() + path.extname(f.originalname)) }), limits: { fileSize: 20e6 },
  fileFilter: (q, f, cb) => cb(null, /\.(pdf|docx?|png|jpe?g|xlsx?|txt)$/i.test(f.originalname)) });
const r = Router(); r.use(requireAuth);
r.get('/', async (req, res) => { let d = await read('documents'); if (req.query.contractId) d = d.filter(x => x.contractId === req.query.contractId); if (req.query.q) d = d.filter(x => JSON.stringify(x).toLowerCase().includes(req.query.q.toLowerCase())); res.json(d.reverse()); });
r.post('/upload', allow('Legal Manager', 'Contract Manager'), up.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a PDF, DOCX or supported file under 20 MB.' });
  const docs = await read('documents'), same = docs.filter(d => d.contractId === req.body.contractId && d.name === req.file.originalname);
  const d = await insert('documents', { contractId: req.body.contractId, name: req.file.originalname, storedName: req.file.filename, size: req.file.size, mime: req.file.mimetype, category: req.body.category || 'Draft Contracts', version: same.length + 1, uploadedBy: req.user.name });
  await audit(req.user, `Uploaded ${d.name} v${d.version}`, 'Documents', d.contractId, null, d); res.status(201).json(d);
});
r.get('/:id/download', async (req, res) => { const d = (await read('documents')).find(x => x.id === req.params.id); d ? res.download(path.join(DIR, d.storedName), d.name) : res.status(404).json({ error: 'Document not found.' }); });
r.delete('/:id', allow('Legal Manager', 'Contract Manager'), async (req, res) => {
  const all = await read('documents'), d = all.find(x => x.id === req.params.id); if (!d) return res.status(404).json({ error: 'Document not found.' });
  await write('documents', all.filter(x => x !== d)); await fs.unlink(path.join(DIR, d.storedName)).catch(() => {});
  await audit(req.user, `Deleted ${d.name} v${d.version}`, 'Documents', d.contractId, d, null); res.json({ ok: true });
});
export default r;
