import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAuth, requireAdmin, requireSuperAdmin } from './auth.js';
import authRoutes from './authRoutes.js';
import societyRoutes from './societyRoutes.js';
import {
  getSocietyDb,
  saveSocietyDb,
  getSocietyMeta,
  getSocietiesRegistry,
  makeId,
  isPlanActive
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function requireActivePlan(req, res, next) {
  if (req.user.role === 'superadmin') return next();
  const meta = getSocietyMeta(req.user.societyId);
  if (!meta || !isPlanActive(meta)) {
    return res.status(402).json({
      error: 'Your plan has expired. Please subscribe (₹99/month) to continue.',
      planExpired: true
    });
  }
  next();
}

const app = express();
app.use(express.json());

// ── Public routes (no auth) ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ── Authenticated routes ────────────────────────────────────────────────────
app.use('/api/societies', requireAuth, societyRoutes);

// ── Society-scoped action routes (all require auth + plan) ──────────────────
const sc = express.Router();
sc.use(requireAuth);

// Helper: get society db scoped to logged-in user
function db(req) { return getSocietyDb(req.user.societyId); }
function save(req, data) { saveSocietyDb(req.user.societyId, data); }

// ── EXPENSES ────────────────────────────────────────────────────────────────
sc.post('/expenses', requireActivePlan, (req, res) => {
  const d = db(req);
  const { date, category, title, vendor, amount, paymentMode, receiptNo, notes } = req.body;
  if (!title || !amount) return res.status(400).json({ error: 'Title and amount required.' });
  const item = { id: makeId('exp'), date: date || new Date().toISOString().slice(0, 10), category: category || 'Other', title, vendor: vendor || '', amount: Number(amount), paymentMode: paymentMode || 'UPI', receiptNo: receiptNo || `REC-${Math.floor(1000 + Math.random() * 9000)}`, notes: notes || '' };
  d.expenses.unshift(item);
  save(req, d);
  res.status(201).json(item);
});
sc.delete('/expenses/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.expenses = d.expenses.filter(e => e.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── LIGHT BILLS (MSEDCL) ────────────────────────────────────────────────────
sc.post('/light-bills', requireActivePlan, (req, res) => {
  const d = db(req);
  const { consumerNo, buCode, meterLabel, billingMonth, unitsConsumed, dueDate, amount } = req.body;
  if (!/^\d{10,14}$/.test(String(consumerNo || '').replace(/\s+/g, ''))) return res.status(400).json({ error: 'Enter a valid 10-14 digit MSEDCL Consumer Number.' });
  if (!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Enter a valid bill amount.' });
  const bill = { id: makeId('lb'), consumerNo: String(consumerNo).trim(), buCode: String(buCode || '4654'), meterLabel: meterLabel || 'Common Meter', billingMonth: billingMonth || new Date().toISOString().slice(0, 7), unitsConsumed: Number(unitsConsumed || 0), dueDate: dueDate || '', amount: Number(amount), status: 'Unpaid', paidAt: null, transactionRef: null };
  if (!d.lightBills) d.lightBills = [];
  d.lightBills.unshift(bill);
  save(req, d);
  res.status(201).json(bill);
});
sc.post('/light-bills/:id/pay', requireActivePlan, (req, res) => {
  const d = db(req);
  const bill = d.lightBills?.find(b => b.id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Light bill not found' });
  const ref = String(req.body.transactionRef || '').trim();
  if (ref.length < 6) return res.status(400).json({ error: 'Enter a valid UTR / Transaction Reference.' });
  if (bill.status !== 'Paid') {
    bill.status = 'Paid'; bill.paidAt = new Date().toISOString().slice(0, 10); bill.transactionRef = ref;
    d.expenses.unshift({ id: makeId('exp'), date: new Date().toISOString().slice(0, 10), category: 'Electricity (MSEDCL)', title: `MSEDCL Light Bill — ${bill.meterLabel} (${bill.billingMonth})`, vendor: `MSEDCL BU ${bill.buCode}`, amount: bill.amount, paymentMode: req.body.paymentMode || 'UPI', receiptNo: ref, notes: `Consumer No: ${bill.consumerNo}` });
  }
  save(req, d); res.json(bill);
});
sc.delete('/light-bills/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.lightBills = (d.lightBills || []).filter(b => b.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── MAINTENANCE BILLS ────────────────────────────────────────────────────────
sc.post('/bills/generate', requireActivePlan, (req, res) => {
  const d = db(req);
  if (d.units.length === 0) return res.status(400).json({ error: 'Add at least 1 flat before generating bills.' });
  const month = req.body.month || new Date().toISOString().slice(0, 7);
  const sf = Number(req.body.sinkingFund ?? d.settings.defaultSinkingFund ?? 300);
  const wc = Number(req.body.waterCharge ?? d.settings.waterChargePerUnit ?? 250);
  let created = 0;
  for (const unit of d.units) {
    if (d.maintenanceBills.some(b => b.unitId === unit.id && b.month === month)) continue;
    const maint = Number(unit.monthlyBase || d.settings.defaultMaintenanceRate || 2200);
    const water = unit.occupancy === 'Vacant' ? 0 : wc;
    d.maintenanceBills.unshift({ id: makeId('bill'), unitId: unit.id, flatNo: unit.flatNo, residentName: unit.residentName, month, maintenance: maint, sinkingFund: sf, waterCharge: water, penalty: 0, total: maint + sf + water, status: 'Pending', paidAt: null, paymentMode: null, transactionRef: null });
    created++;
  }
  save(req, d); res.json({ created, month });
});
sc.patch('/bills/:id/pay', requireActivePlan, (req, res) => {
  const d = db(req);
  const bill = d.maintenanceBills.find(b => b.id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Bill not found' });
  if (req.body.status !== 'Pending') { bill.status = 'Paid'; bill.paidAt = req.body.paidAt || new Date().toISOString().slice(0, 10); bill.paymentMode = req.body.paymentMode || 'UPI'; bill.transactionRef = req.body.transactionRef || `UPI-${Date.now().toString().slice(-8)}`; }
  else { bill.status = 'Pending'; bill.paidAt = null; bill.paymentMode = null; bill.transactionRef = null; }
  save(req, d); res.json(bill);
});
sc.post('/bills/:id/verify-upi', requireActivePlan, (req, res) => {
  const d = db(req);
  const bill = d.maintenanceBills.find(b => b.id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Bill not found.' });
  if (bill.status === 'Paid') return res.status(400).json({ error: 'Bill is already paid.' });
  const utr = String(req.body.utr || '').trim();
  if (!/^[A-Za-z0-9-]{10,24}$/.test(utr)) return res.status(400).json({ error: 'Invalid UTR. Enter the 12-digit UPI transaction ID.' });
  if (d.maintenanceBills.some(b => b.id !== bill.id && b.transactionRef?.toLowerCase() === utr.toLowerCase())) return res.status(409).json({ error: 'This UTR is already used on another bill.' });
  bill.status = 'Paid'; bill.paidAt = new Date().toISOString().slice(0, 10); bill.paymentMode = 'UPI-QR'; bill.transactionRef = utr;
  save(req, d); res.json({ verified: true, bill });
});
sc.post('/webhooks/upi', (req, res) => {
  const d = db(req);
  const { billId, flatNo, month, amount, transactionRef } = req.body;
  const bill = d.maintenanceBills.find(b => (billId && b.id === billId) || (flatNo && month && b.flatNo === flatNo && b.month === month));
  if (!bill) return res.status(404).json({ error: 'Matching bill not found' });
  if (Number(amount) < bill.total) return res.status(400).json({ error: 'Paid amount is less than billed amount' });
  bill.status = 'Paid'; bill.paidAt = new Date().toISOString().slice(0, 10); bill.paymentMode = 'UPI-Gateway'; bill.transactionRef = transactionRef || `GW-${Date.now().toString().slice(-10)}`;
  save(req, d); res.json({ ok: true, bill });
});
sc.delete('/bills/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.maintenanceBills = d.maintenanceBills.filter(b => b.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── TICKETS ──────────────────────────────────────────────────────────────────
sc.post('/tickets', requireActivePlan, (req, res) => {
  const d = db(req);
  const { flatNo, category, title, description, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const t = { id: makeId('tkt'), flatNo: flatNo || 'Common Area', category: category || 'General', title, description: description || '', priority: priority || 'Medium', status: 'Open', assignedVendor: 'Unassigned', createdAt: new Date().toISOString().slice(0, 10) };
  d.tickets.unshift(t); save(req, d); res.status(201).json(t);
});
sc.patch('/tickets/:id', requireActivePlan, (req, res) => {
  const d = db(req); const t = d.tickets.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  if (req.body.status) t.status = req.body.status;
  if (req.body.assignedVendor !== undefined) t.assignedVendor = req.body.assignedVendor;
  save(req, d); res.json(t);
});
sc.delete('/tickets/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.tickets = d.tickets.filter(t => t.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── UNITS ────────────────────────────────────────────────────────────────────
sc.post('/units', requireActivePlan, (req, res) => {
  const d = db(req);
  const { flatNo, wing, type, areaSqFt, occupancy, residentName, phone, parkingSlot, members, monthlyBase } = req.body;
  if (!flatNo || !residentName) return res.status(400).json({ error: 'Flat number and resident name required' });
  const u = { id: makeId('unit'), flatNo, wing: wing || flatNo.split('-')[0] || 'A', type: type || '2 BHK', areaSqFt: Number(areaSqFt || 950), occupancy: occupancy || 'Owner', residentName, phone: phone || '', email: '', parkingSlot: parkingSlot || 'Unassigned', members: Number(members || 2), monthlyBase: Number(monthlyBase || d.settings.defaultMaintenanceRate || 2200) };
  d.units.push(u); save(req, d); res.status(201).json(u);
});
sc.delete('/units/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.units = d.units.filter(u => u.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── VENDORS ──────────────────────────────────────────────────────────────────
sc.post('/vendors', requireActivePlan, (req, res) => {
  const d = db(req);
  const { name, service, phone, contractType, monthlyOrAnnualCost, expiryDate } = req.body;
  if (!name || !service) return res.status(400).json({ error: 'Name and service required' });
  const v = { id: makeId('vnd'), name, service, phone: phone || '', contractType: contractType || 'Per-Visit', monthlyOrAnnualCost: Number(monthlyOrAnnualCost || 0), expiryDate: expiryDate || '2027-12-31', status: 'Active' };
  d.vendors.unshift(v); save(req, d); res.status(201).json(v);
});
sc.delete('/vendors/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.vendors = d.vendors.filter(v => v.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── STAFF & GATE ─────────────────────────────────────────────────────────────
sc.post('/staff', requireActivePlan, (req, res) => {
  const d = db(req);
  const { name, role, shift, phone, salary } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'Name and role required' });
  const m = { id: makeId('stf'), name, role, shift: shift || '9 AM – 6 PM', phone: phone || '', salary: Number(salary || 8000), salaryStatus: 'Due', attendanceDays: 0 };
  d.staff.push(m); save(req, d); res.status(201).json(m);
});
sc.patch('/staff/:id', requireActivePlan, (req, res) => {
  const d = db(req); const m = d.staff.find(s => s.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Staff not found' });
  if (req.body.salaryStatus) m.salaryStatus = req.body.salaryStatus;
  if (req.body.attendanceDays !== undefined) m.attendanceDays = Number(req.body.attendanceDays);
  save(req, d); res.json(m);
});
sc.delete('/staff/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.staff = d.staff.filter(s => s.id !== req.params.id); save(req, d); res.json({ ok: true });
});
sc.post('/gate-logs', requireActivePlan, (req, res) => {
  const d = db(req);
  const { type, name, flatNo, purpose } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const nowStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const g = { id: makeId('gate'), type: type || 'Visitor', name, flatNo: flatNo || 'Society Gate', purpose: purpose || 'Visit', timeIn: nowStr, timeOut: null, status: 'Inside' };
  d.gateLogs.unshift(g); save(req, d); res.status(201).json(g);
});
sc.patch('/gate-logs/:id/exit', requireActivePlan, (req, res) => {
  const d = db(req); const g = d.gateLogs.find(x => x.id === req.params.id);
  if (!g) return res.status(404).json({ error: 'Log not found' });
  g.status = 'Exited'; g.timeOut = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  save(req, d); res.json(g);
});
sc.delete('/gate-logs/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.gateLogs = d.gateLogs.filter(g => g.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── NOTICES, POLLS, BOOKINGS, DOCUMENTS ──────────────────────────────────────
sc.post('/notices', requireActivePlan, (req, res) => {
  const d = db(req);
  const { title, category, body, pinned } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and message required' });
  const n = { id: makeId('ntc'), title, category: category || 'General', date: new Date().toISOString().slice(0, 10), postedBy: req.user.name || 'Committee', pinned: Boolean(pinned), body };
  d.notices.unshift(n); save(req, d); res.status(201).json(n);
});
sc.delete('/notices/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.notices = d.notices.filter(n => n.id !== req.params.id); save(req, d); res.json({ ok: true });
});
sc.post('/polls', requireActivePlan, (req, res) => {
  const d = db(req);
  const { question, options, closesOn } = req.body;
  if (!question || !Array.isArray(options) || options.length < 2) return res.status(400).json({ error: 'Question and 2+ options required' });
  const p = { id: makeId('poll'), question, closesOn: closesOn || '', totalVoters: d.units.length, options: options.map((label, i) => ({ id: `o${i+1}`, label, votes: 0 })) };
  d.polls.unshift(p); save(req, d); res.status(201).json(p);
});
sc.post('/polls/:id/vote', (req, res) => {
  const d = db(req); const p = d.polls.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Poll not found' });
  const opt = p.options.find(o => o.id === req.body.optionId);
  if (!opt) return res.status(400).json({ error: 'Invalid option' });
  opt.votes += 1; save(req, d); res.json(p);
});
sc.delete('/polls/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.polls = d.polls.filter(p => p.id !== req.params.id); save(req, d); res.json({ ok: true });
});
sc.post('/bookings', requireActivePlan, (req, res) => {
  const d = db(req);
  const { amenity, flatNo, bookedBy, date, slot, purpose } = req.body;
  if (!amenity || !date || !slot) return res.status(400).json({ error: 'Amenity, date and slot required' });
  if (d.bookings.some(b => b.amenity === amenity && b.date === date && b.slot === slot && b.status === 'Confirmed')) return res.status(409).json({ error: 'Slot already booked.' });
  const bk = { id: makeId('bk'), amenity, flatNo: flatNo || '', bookedBy: bookedBy || req.user.name, date, slot, purpose: purpose || '', status: 'Confirmed' };
  d.bookings.unshift(bk); save(req, d); res.status(201).json(bk);
});
sc.delete('/bookings/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.bookings = d.bookings.filter(b => b.id !== req.params.id); save(req, d); res.json({ ok: true });
});
sc.post('/documents', requireActivePlan, (req, res) => {
  const d = db(req);
  const { title, category, refCode } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const doc = { id: makeId('doc'), title, category: category || 'General', updatedAt: new Date().toISOString().slice(0, 10), fileSize: '—', refCode: refCode || `DOC-${Date.now().toString().slice(-5)}.pdf` };
  d.documents.unshift(doc); save(req, d); res.status(201).json(doc);
});
sc.delete('/documents/:id', requireActivePlan, (req, res) => {
  const d = db(req); d.documents = d.documents.filter(d2 => d2.id !== req.params.id); save(req, d); res.json({ ok: true });
});

// ── SUPERADMIN: all societies overview ───────────────────────────────────────
app.get('/api/super/societies', requireAuth, requireSuperAdmin, (_req, res) => {
  res.json(getSocietiesRegistry());
});

app.use('/api', sc);

// Serve built frontend
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => { res.sendFile(path.join(DIST_DIR, 'index.html')); });
}

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => { console.log(`NivasDesk (Sequel Gem) server → http://localhost:${PORT}`); });
