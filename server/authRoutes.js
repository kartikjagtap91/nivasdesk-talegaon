import express from 'express';
import bcrypt from 'bcryptjs';
import { signToken, requireAuth, requireAdmin } from './auth.js';
import {
  getSocietiesRegistry,
  saveSocietiesRegistry,
  getSocietyDb,
  saveSocietyDb,
  getSocietyMeta,
  isValidSocietyId,
  generateSocietyCode,
  makeId
} from './db.js';

const router = express.Router();

// Simple in-memory rate limiter for auth endpoints
const attempts = new Map();
function rateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 15 * 60 * 1000;
  }
  entry.count += 1;
  attempts.set(key, entry);
  if (entry.count > 40) {
    return res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
  }
  next();
}

// ── GET /api/auth/societies-list ─────────────────────────────────────────────
// Public list of society IDs + names ONLY (no emails, no codes, no member data)
// Used so residents can pick their Society Name and enter their Society Code.
router.get('/societies-list', (_req, res) => {
  const list = getSocietiesRegistry().map((s) => ({
    id: s.id,
    name: s.name,
    tagline: s.tagline || ''
  }));
  res.json(list);
});

// ── POST /api/auth/member-enter ──────────────────────────────────────────────
// Resident quick-enter: Society Name (societyId) + Society Code. No email/password signup needed!
router.post('/member-enter', rateLimit, (req, res) => {
  const { societyId, societyCode, memberName, flatNo } = req.body;
  if (!societyId || !societyCode) {
    return res.status(400).json({ error: 'Please select your Society and enter the Society Code.' });
  }
  if (!isValidSocietyId(societyId)) {
    return res.status(400).json({ error: 'Invalid society selected.' });
  }

  const meta = getSocietyMeta(societyId);
  if (!meta) {
    return res.status(404).json({ error: 'Society not found.' });
  }

  const db = getSocietyDb(societyId);
  const expectedCode = String(db.settings?.societyCode || meta.societyCode || '').trim().toUpperCase();
  const enteredCode = String(societyCode).trim().toUpperCase();

  if (!expectedCode || enteredCode !== expectedCode) {
    return res.status(401).json({ error: 'Incorrect Society Code. Ask your Society Head or Treasurer for the code.' });
  }

  const cleanFlat = flatNo ? String(flatNo).trim() : null;
  const cleanName = memberName ? String(memberName).trim().slice(0, 60) : (cleanFlat ? `Flat ${cleanFlat} Resident` : 'Society Resident');
  const guestId = `res_${cleanFlat || 'member'}_${Date.now().toString(36)}`;

  const token = signToken({
    userId: guestId,
    societyId: meta.id,
    role: 'resident',
    name: cleanName,
    flatNo: cleanFlat
  });

  res.json({
    token,
    user: { id: guestId, name: cleanName, role: 'resident', flatNo: cleanFlat },
    society: {
      id: meta.id,
      name: meta.name,
      plan: meta.plan,
      trialUntil: meta.trialUntil,
      paidUntil: meta.paidUntil
    }
  });
});

// ── POST /api/auth/register-society ──────────────────────────────────────────
// First-time setup by Society Head / Secretary / Treasurer: create a new society + admin account.
router.post('/register-society', rateLimit, async (req, res) => {
  const { societyName, tagline, adminName, email, password, societyCode } = req.body;
  if (!societyName || !email || !password || !adminName) {
    return res.status(400).json({ error: 'Society name, your name, email and password are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const registry = getSocietiesRegistry();

  // Check email not already used
  const emailUsed = registry.some((s) => {
    if (!isValidSocietyId(s.id)) return false;
    const db = getSocietyDb(s.id);
    return db.users?.some((u) => u.email.toLowerCase() === email.toLowerCase());
  });
  if (emailUsed) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const societyId = makeId('soc');
  const userId = makeId('usr');
  const hash = await bcrypt.hash(password, 10);
  const code = (societyCode ? String(societyCode).trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') : '') || generateSocietyCode(societyName);

  // 30-day free trial
  const trialUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const meta = {
    id: societyId,
    name: societyName.trim(),
    tagline: (tagline || '').trim(),
    societyCode: code,
    adminEmail: email.toLowerCase().trim(),
    plan: 'trial',
    trialUntil,
    paidUntil: null,
    createdAt: new Date().toISOString()
  };
  registry.push(meta);
  saveSocietiesRegistry(registry);

  // Create the society DB with one admin user
  const db = getSocietyDb(societyId);
  db.settings.societyName = societyName.trim();
  db.settings.tagline = (tagline || 'Talegaon Dabhade, Pune').trim();
  db.settings.societyCode = code;
  db.users = [
    {
      id: userId,
      name: adminName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: hash,
      role: 'admin',
      flatNo: null,
      createdAt: new Date().toISOString()
    }
  ];
  saveSocietyDb(societyId, db);

  const token = signToken({ userId, societyId, role: 'admin', name: adminName.trim(), email: email.toLowerCase().trim() });
  res.status(201).json({
    token,
    user: { id: userId, name: adminName.trim(), email: email.toLowerCase().trim(), role: 'admin' },
    society: { id: societyId, name: societyName.trim(), societyCode: code, plan: 'trial', trialUntil }
  });
});

// ── POST /api/auth/login ─────────────────────────────────────────────────────
// Head / Treasurer / Registered member login with email & password
router.post('/login', rateLimit, async (req, res) => {
  const { email, password, societyId } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  if (societyId && !isValidSocietyId(societyId)) {
    return res.status(400).json({ error: 'Invalid society ID.' });
  }

  const registry = getSocietiesRegistry();

  let foundUser = null;
  let foundSocietyId = null;
  let foundSocietyMeta = null;

  for (const meta of registry) {
    if (!isValidSocietyId(meta.id)) continue;
    if (societyId && meta.id !== societyId) continue;
    const db = getSocietyDb(meta.id);
    const user = db.users?.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (user) {
      const match = await bcrypt.compare(password, user.passwordHash);
      if (match) {
        foundUser = user;
        foundSocietyId = meta.id;
        foundSocietyMeta = meta;
        break;
      }
    }
  }

  // Superadmin login — ONLY active when SUPER_EMAIL & SUPER_PASS env vars are configured
  const SUPER_EMAIL = process.env.SUPER_EMAIL ? process.env.SUPER_EMAIL.toLowerCase().trim() : null;
  const SUPER_PASS = process.env.SUPER_PASS || null;
  if (!foundUser && SUPER_EMAIL && SUPER_PASS && email.toLowerCase().trim() === SUPER_EMAIL && password === SUPER_PASS) {
    const token = signToken({ userId: 'superadmin', societyId: null, role: 'superadmin', name: 'Sequel Gem Admin', email: SUPER_EMAIL });
    return res.json({
      token,
      user: { id: 'superadmin', name: 'Sequel Gem Admin', email: SUPER_EMAIL, role: 'superadmin' },
      society: null
    });
  }

  if (!foundUser) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken({
    userId: foundUser.id,
    societyId: foundSocietyId,
    role: foundUser.role,
    name: foundUser.name,
    email: foundUser.email,
    flatNo: foundUser.flatNo || null
  });

  res.json({
    token,
    user: { id: foundUser.id, name: foundUser.name, email: foundUser.email, role: foundUser.role, flatNo: foundUser.flatNo },
    society: {
      id: foundSocietyId,
      name: foundSocietyMeta.name,
      societyCode: foundSocietyMeta.societyCode,
      plan: foundSocietyMeta.plan,
      trialUntil: foundSocietyMeta.trialUntil,
      paidUntil: foundSocietyMeta.paidUntil
    }
  });
});

// ── POST /api/auth/add-member ────────────────────────────────────────────────
// Protected: Only logged-in Committee Head / Treasurer can add members to their own society
router.post('/add-member', requireAuth, requireAdmin, async (req, res) => {
  const { name, email, password, role, flatNo } = req.body;
  const targetSocietyId = req.user.role === 'superadmin' ? req.body.societyId : req.user.societyId;

  if (!name || !email || !password || !targetSocietyId) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (!isValidSocietyId(targetSocietyId)) {
    return res.status(400).json({ error: 'Invalid society ID.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const meta = getSocietyMeta(targetSocietyId);
  if (!meta) return res.status(404).json({ error: 'Society not found.' });

  const db = getSocietyDb(targetSocietyId);
  if (db.users?.some((u) => u.email.toLowerCase() === email.toLowerCase().trim())) {
    return res.status(409).json({ error: 'A member with this email already exists in this society.' });
  }

  const hash = await bcrypt.hash(password, 10);
  const member = {
    id: makeId('usr'),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: hash,
    role: role === 'admin' ? 'admin' : 'resident',
    flatNo: flatNo ? flatNo.trim() : null,
    createdAt: new Date().toISOString()
  };

  if (!Array.isArray(db.users)) db.users = [];
  db.users.push(member);
  saveSocietyDb(targetSocietyId, db);

  res.status(201).json({ id: member.id, name: member.name, email: member.email, role: member.role, flatNo: member.flatNo });
});

// ── GET /api/auth/members ────────────────────────────────────────────────────
// Protected: Only logged-in Committee Head / Treasurer can list members of their own society
router.get('/members', requireAuth, requireAdmin, (req, res) => {
  const targetSocietyId = req.user.role === 'superadmin' ? req.query.societyId : req.user.societyId;
  if (!targetSocietyId || !isValidSocietyId(targetSocietyId)) {
    return res.status(400).json({ error: 'Valid societyId required.' });
  }
  const db = getSocietyDb(targetSocietyId);
  const safe = (db.users || []).map(({ passwordHash: _, ...u }) => u);
  res.json({ members: safe });
});

// ── DELETE /api/auth/members/:id ─────────────────────────────────────────────
// Protected: Only logged-in Committee Head / Treasurer; prevents deleting the last admin
router.delete('/members/:id', requireAuth, requireAdmin, (req, res) => {
  const targetSocietyId = req.user.role === 'superadmin' ? req.query.societyId : req.user.societyId;
  if (!targetSocietyId || !isValidSocietyId(targetSocietyId)) {
    return res.status(400).json({ error: 'Valid societyId required.' });
  }
  const db = getSocietyDb(targetSocietyId);
  const target = (db.users || []).find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Member not found.' });

  if (target.role === 'admin') {
    const adminCount = (db.users || []).filter((u) => u.role === 'admin').length;
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Cannot remove the last Committee Head / Admin of the society.' });
    }
  }

  db.users = (db.users || []).filter((u) => u.id !== req.params.id);
  saveSocietyDb(targetSocietyId, db);
  res.json({ ok: true });
});

export default router;
