import bcrypt from 'bcryptjs'; import { v4 as uuid } from 'uuid'; import { read, write } from './store.js';
const now = new Date().toISOString(), ago = i => new Date(Date.now() - i * 28 * 864e5).toISOString();
const USERS = [['Juned Shaikh','admin','Super Admin','Legal'],['Ayesha Khan','legal','Legal Manager','Legal'],['Rohan Mehta','contracts','Contract Manager','Procurement'],['Priya Nair','dept','Department Manager','Sales'],['Vikram Rao','approver','Approver','Finance'],['Sara Dsouza','employee','Employee','Operations']];
const C = [['Kestrel Data Processing Agreement','Kestrel Data','Data Processing Agreement','Under Negotiation',120000,'2028-11-30','High',74],['Novaro Labs Mutual NDA','Novaro Labs','Non-Disclosure Agreement','Pending Signature',0,'2028-12-01','Low',12],['Brightline Cloud Hosting Services','Brightline Cloud','Vendor Service Agreement','Active',860000,'2027-03-31','Medium',48],['Halden Consulting Retainer','Halden Advisory','Consultancy Agreement','Draft',240000,'2027-09-30','Low',20],['Orbis Office Lease, Navi Mumbai','Orbis Realty','Lease Agreement','Active',1800000,'2026-12-31','Medium',55],['Tessellate ERP Licence','Tessellate Software','Software License Agreement','Pending Approval',540000,'2029-01-15','High',68]];
export async function seed() {
  if (!(await read('users')).length) {
    const hash = await bcrypt.hash('Demo@123', 10);
    await write('users', USERS.map(([name, id, role, department]) => ({ id: uuid(), name, email: `${id}@contractflow.local`, role, department, passwordHash: hash, active: true, createdAt: now, updatedAt: now })), false);
  }
  if (!(await read('contracts')).length) {
    const users = await read('users');
    await write('contracts', C.map(([title, party, type, status, value, endDate, riskLevel, riskScore], i) => { const o = users[i % 3];
      return { id: uuid(), title, contractNumber: `CF-2026-${String(i + 1).padStart(4, '0')}`, type, status, firstParty: 'ContractFlow Pvt Ltd', secondParty: party, department: o.department, ownerId: o.id, ownerName: o.name, value, currency: 'INR', startDate: '2026-01-01', endDate, riskLevel, riskScore, createdAt: ago(i), updatedAt: ago(i) }; }), false);
  }
}
