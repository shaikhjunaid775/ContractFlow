export const FLOW = { Draft: ['Pending Review','Archived'], 'Pending Review': ['Under Negotiation','Pending Approval','Rejected','Draft'], 'Under Negotiation': ['Pending Approval','Draft','Rejected'],
  'Pending Approval': ['Approved','Rejected','Under Negotiation'], Approved: ['Pending Signature'], 'Pending Signature': ['Active','Under Negotiation'],
  Active: ['Expiring Soon','Expired','Terminated'], 'Expiring Soon': ['Active','Expired','Terminated'], Expired: ['Active','Archived'], Terminated: ['Archived'], Rejected: ['Draft','Archived'], Archived: [] };
export function validate(b) {
  const e = {}; if (!b.title?.trim()) e.title = 'Enter a contract title.'; if (!b.type) e.type = 'Choose a contract type.'; if (!b.secondParty?.trim()) e.secondParty = 'Enter the counterparty.';
  if (b.value !== undefined && (isNaN(b.value) || b.value < 0)) e.value = 'Value must be zero or more.';
  if (b.startDate && b.endDate && b.endDate < b.startDate) e.endDate = 'End date must be after the start date.';
  if (b.secondPartyEmail && !/^\S+@\S+\.\S+$/.test(b.secondPartyEmail)) e.secondPartyEmail = 'Enter a valid email.'; return e;
}
const FIELDS = ['title','type','category','description','department','priority','secondParty','secondPartyEmail','value','currency','paymentTerms','startDate','endDate','noticePeriod','autoRenewal','governingLaw','notes','tags'];
export const pick = b => Object.fromEntries(FIELDS.filter(k => b[k] !== undefined).map(k => [k, k === 'value' ? Number(b[k]) : b[k]]));
