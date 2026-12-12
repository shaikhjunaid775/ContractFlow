import fs from 'fs/promises'; import path from 'path'; import { v4 as uuid } from 'uuid';
const DIR = path.resolve('data'), BK = path.join(DIR, 'backups');
const FILES = ['users','roles','contracts','contractRequests','approvals','templates','clauses','obligations','renewals','documents','notifications','auditLogs','signatures','sessions'];
const queues = {}; const file = n => path.join(DIR, `${n}.json`);
export async function init() {
  await fs.mkdir(BK, { recursive: true });
  for (const n of [...FILES, 'settings']) try { await fs.access(file(n)); } catch { await fs.writeFile(file(n), n === 'settings' ? '{}' : '[]'); }
}
export async function read(n) {
  try { return JSON.parse(await fs.readFile(file(n), 'utf8')); }
  catch { console.error(`Invalid or missing ${n}.json, using empty data`); return n === 'settings' ? {} : []; }
}
// Serialized write queue per file, backup before write, atomic rename
export function write(n, data, backup = true) {
  queues[n] = (queues[n] || Promise.resolve()).then(async () => {
    if (backup) await fs.copyFile(file(n), path.join(BK, `${n}-${Date.now()}.json`)).catch(() => {});
    const tmp = file(n) + '.tmp'; await fs.writeFile(tmp, JSON.stringify(data, null, 2)); await fs.rename(tmp, file(n));
  });
  return queues[n];
}
export async function insert(n, rec, backup = true) {
  const all = await read(n), now = new Date().toISOString();
  const r = { id: uuid(), ...rec, createdAt: now, updatedAt: now }; all.push(r); await write(n, all, backup); return r;
}
export const audit = (user, action, module, recordId, previousData = null, updatedData = null) =>
  insert('auditLogs', { user: user?.name || 'system', action, module, recordId, previousData, updatedData, timestamp: new Date().toISOString() }, false);
