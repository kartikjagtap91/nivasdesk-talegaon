import express from 'express';
import {
  getSocietiesRegistry,
  saveSocietiesRegistry,
  getSocietyMeta,
  getSocietyDb,
  saveSocietyDb,
  updateSocietyMeta,
  resetSocietyToSeed,
  clearSocietyData,
  makeId,
  isPlanActive
} from './db.js';

const router = express.Router();

/** Middleware: verify user belongs to this society */
function guardSociety(req, res, next) {
  const { societyId } = req.user;
  const paramId = req.params.societyId || req.body.societyId || req.query.societyId;
  if (req.user.role === 'superadmin') return next();
  if (!paramId || paramId !== societyId) {
    return res.status(403).json({ error: 'You can only access your own society.' });
  }
  next();
}

/** Subscription guard — allow reads, block writes for expired/unknown */
function requireActivePlan(req, res, next) {
  if (req.user.role === 'superadmin') return next();
  const meta = getSocietyMeta(req.user.societyId);
  if (!meta) return res.status(403).json({ error: 'Society not found.' });
  if (!isPlanActive(meta)) {
    return res.status(402).json({
      error: 'Your 30-day free trial has ended. Please subscribe (₹99/month) to continue adding or editing data.',
      planExpired: true
    });
  }
  next();
};

// ── GET /api/societies ─── Superadmin: list all; User: their own ────────────
router.get('/', (req, res) => {
  if (req.user.role === 'superadmin') {
    return res.json(getSocietiesRegistry());
  }
  const meta = getSocietyMeta(req.user.societyId);
  return meta ? res.json([meta]) : res.status(404).json({ error: 'Society not found.' });
});

// ── GET /api/societies/:societyId/state ──────────────────────────────────────
router.get('/:societyId/state', guardSociety, (req, res) => {
  const db = getSocietyDb(req.params.societyId);
  // Strip password hashes before sending
  const safe = {
    ...db,
    users: (db.users || []).map(({ passwordHash: _, ...u }) => u)
  };
  const meta = getSocietyMeta(req.params.societyId);
  res.json({ ...safe, _plan: meta });
});

// ── PUT /api/societies/:societyId/settings ───────────────────────────────────
router.put('/:societyId/settings', guardSociety, requireActivePlan, (req, res) => {
  const db = getSocietyDb(req.params.societyId);
  db.settings = { ...db.settings, ...req.body };
  saveSocietyDb(req.params.societyId, db);
  res.json(db.settings);
});

// ── POST /api/societies/:societyId/reset ─────────────────────────────────────
router.post('/:societyId/reset', guardSociety, (req, res) => {
  const data = resetSocietyToSeed(req.params.societyId);
  res.json(data);
});

// ── POST /api/societies/:societyId/clear ─────────────────────────────────────
router.post('/:societyId/clear', guardSociety, (req, res) => {
  const data = clearSocietyData(req.params.societyId);
  res.json(data);
});

// ── Superadmin: extend subscription ─────────────────────────────────────────
router.post('/:societyId/subscribe', (req, res) => {
  if (req.user.role !== 'superadmin') return res.status(403).json({ error: 'Super-admin only.' });
  const months = Number(req.body.months || 1);
  const meta = getSocietyMeta(req.params.societyId);
  if (!meta) return res.status(404).json({ error: 'Society not found.' });
  const base = new Date(meta.paidUntil && new Date(meta.paidUntil) > new Date() ? meta.paidUntil : new Date());
  base.setMonth(base.getMonth() + months);
  const updated = updateSocietyMeta(req.params.societyId, {
    plan: 'active',
    paidUntil: base.toISOString(),
    lastPaymentAt: new Date().toISOString(),
    lastPaymentMonths: months
  });
  res.json(updated);
});

// Generic per-society CRUD factory
function societyCrud(router) {
  const makeRoutes = (resource, getArr, setArr) => {
    // GET all
    router.get(`/:societyId/${resource}`, guardSociety, (req, res) => {
      const db = getSocietyDb(req.params.societyId);
      res.json(getArr(db));
    });

    // POST add
    router.post(`/:societyId/${resource}`, guardSociety, requireActivePlan, (req, res) => {
      res.status(405).json({ error: `Use the main /api/societies/:id/state endpoint for mutations on ${resource}` });
    });

    // DELETE one
    router.delete(`/:societyId/${resource}/:itemId`, guardSociety, requireActivePlan, (req, res) => {
      const db = getSocietyDb(req.params.societyId);
      const arr = getArr(db).filter((x) => x.id !== req.params.itemId);
      setArr(db, arr);
      saveSocietyDb(req.params.societyId, db);
      res.json({ ok: true });
    });
  };

  makeRoutes('expenses', (db) => db.expenses, (db, v) => { db.expenses = v; });
  makeRoutes('light-bills', (db) => db.lightBills, (db, v) => { db.lightBills = v; });
  makeRoutes('tickets', (db) => db.tickets, (db, v) => { db.tickets = v; });
  makeRoutes('units', (db) => db.units, (db, v) => { db.units = v; });
  makeRoutes('vendors', (db) => db.vendors, (db, v) => { db.vendors = v; });
  makeRoutes('staff', (db) => db.staff, (db, v) => { db.staff = v; });
  makeRoutes('notices', (db) => db.notices, (db, v) => { db.notices = v; });
  makeRoutes('polls', (db) => db.polls, (db, v) => { db.polls = v; });
  makeRoutes('bookings', (db) => db.bookings, (db, v) => { db.bookings = v; });
  makeRoutes('documents', (db) => db.documents, (db, v) => { db.documents = v; });
}

societyCrud(router);

export { requireActivePlan, guardSociety };
export default router;
