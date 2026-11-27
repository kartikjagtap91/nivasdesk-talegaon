import express from 'express';
import { requireAdmin } from './auth.js';
import {
  getSocietiesRegistry,
  getSocietyMeta,
  getSocietyDb,
  saveSocietyDb,
  updateSocietyMeta,
  resetSocietyToSeed,
  clearSocietyData,
  isValidSocietyId,
  isPlanActive,
  getPlanSummary
} from './db.js';

const router = express.Router();

/** Middleware: verify user belongs to this society & societyId is safe */
function guardSociety(req, res, next) {
  const { societyId } = req.user;
  const paramId = req.params.societyId || req.body.societyId || req.query.societyId;
  if (paramId && !isValidSocietyId(paramId)) {
    return res.status(400).json({ error: 'Invalid society ID.' });
  }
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
}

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
  const meta = getSocietyMeta(req.params.societyId);
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';

  // Privacy: residents do not receive user account emails or other flats' private phone/email
  const safeUsers = isAdmin
    ? (db.users || []).map(({ passwordHash: _, ...u }) => u)
    : [];

  const safeUnits = isAdmin
    ? db.units
    : (db.units || []).map((u) => {
        const isOwnFlat = req.user.flatNo && u.flatNo === req.user.flatNo;
        return {
          ...u,
          phone: isOwnFlat ? u.phone : '',
          email: isOwnFlat ? u.email : ''
        };
      });

  const safeSettings = {
    ...db.settings,
    societyCode: isAdmin ? (db.settings?.societyCode || meta?.societyCode || '') : undefined
  };

  res.json({
    ...db,
    settings: safeSettings,
    units: safeUnits,
    users: safeUsers,
    _plan: getPlanSummary(meta)
  });
});

// ── PUT /api/societies/:societyId/settings ───────────────────────────────────
// Only Committee Head / Treasurer (admin) can update settings, UPI ID, rates, or Society Code
router.put('/:societyId/settings', guardSociety, requireAdmin, requireActivePlan, (req, res) => {
  const db = getSocietyDb(req.params.societyId);
  const allowed = [
    'societyName',
    'tagline',
    'registrationNo',
    'upiId',
    'bankName',
    'openingBankBalance',
    'defaultMaintenanceRate',
    'defaultSinkingFund',
    'waterChargePerUnit',
    'lateFeePerMonth',
    'secretaryName',
    'treasurerName',
    'societyCode'
  ];

  const patch = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      patch[key] = req.body[key];
    }
  }

  if (patch.upiId !== undefined) {
    const upi = String(patch.upiId).trim();
    if (!upi || !upi.includes('@')) {
      return res.status(400).json({ error: 'Enter a valid UPI ID (e.g., treasurer@okaxis).' });
    }
    patch.upiId = upi;
  }

  if (patch.societyCode !== undefined) {
    const code = String(patch.societyCode).trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (code.length < 4) {
      return res.status(400).json({ error: 'Society Code must be at least 4 characters (letters/numbers).' });
    }
    patch.societyCode = code;
  }

  db.settings = { ...db.settings, ...patch };
  saveSocietyDb(req.params.societyId, db);

  // Sync name / tagline / societyCode to registry metadata
  const metaPatch = {};
  if (patch.societyName) metaPatch.name = String(patch.societyName).trim();
  if (patch.tagline !== undefined) metaPatch.tagline = String(patch.tagline).trim();
  if (patch.societyCode) metaPatch.societyCode = patch.societyCode;
  if (Object.keys(metaPatch).length > 0) {
    updateSocietyMeta(req.params.societyId, metaPatch);
  }

  res.json(db.settings);
});

// ── POST /api/societies/:societyId/reset ─────────────────────────────────────
router.post('/:societyId/reset', guardSociety, requireAdmin, requireActivePlan, (req, res) => {
  const data = resetSocietyToSeed(req.params.societyId);
  res.json(data);
});

// ── POST /api/societies/:societyId/clear ─────────────────────────────────────
router.post('/:societyId/clear', guardSociety, requireAdmin, requireActivePlan, (req, res) => {
  const data = clearSocietyData(req.params.societyId);
  res.json(data);
});

// ── Superadmin: extend subscription ─────────────────────────────────────────
router.post('/:societyId/subscribe', (req, res) => {
  if (req.user.role !== 'superadmin') return res.status(403).json({ error: 'Super-admin only.' });
  if (!isValidSocietyId(req.params.societyId)) return res.status(400).json({ error: 'Invalid society ID.' });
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

export { requireActivePlan, guardSociety };
export default router;
