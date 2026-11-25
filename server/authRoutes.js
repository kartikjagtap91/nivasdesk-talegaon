import express from 'express';
import bcrypt from 'bcryptjs';
import { signToken } from './auth.js';
import {
  getSocietiesRegistry,
  saveSocietiesRegistry,
  getSocietyDb,
  saveSocietyDb,
  getSocietyMeta,
  updateSocietyMeta,
  makeId
} from './db.js';

const router = express.Router();

// ── POST /api/auth/register-society ─────────────────────────────────────────
// First-time setup: create a new society + admin account in one shot.
router.post('/register-society', async (req, res) => {
  const { societyName, tagline, adminName, email, password, inviteCode } = req.body;
  if (!societyName || !email || !password || !adminName) {
    return res.status(400).json({ error: 'Society name, admin name, email and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const registry = getSocietiesRegistry();

  // Check email not already used
  const emailUsed = registry.some((s) => {
    const db = getSocietyDb(s.id);
    return db.users?.some((u) => u.email.toLowerCase() === email.toLowerCase());
  });
  if (emailUsed) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const societyId = makeId('soc');
  const userId = makeId('usr');
  const hash = await bcrypt.hash(password, 10);

  // 30-day free trial
  const trialUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const meta = {
    id: societyId,
    name: societyName,
    tagline: tagline || '',
    adminEmail: email.toLowerCase(),
    plan: 'trial',
    trialUntil,
    paidUntil: null,
    createdAt: new Date().toISOString()
  };
  registry.push(meta);
  saveSocietiesRegistry(registry);

  // Create the society DB with one admin user
  const db = getSocietyDb(societyId); // creates fresh empty db
  db.settings.societyName = societyName;
  db.settings.tagline = tagline || 'Talegaon Dabhade, Pune';
  db.users = [
    {
      id: userId,
      name: adminName,
      email: email.toLowerCase(),
      passwordHash: hash,
      role: 'admin',
      flatNo: null,
      createdAt: new Date().toISOString()
    }
  ];
  saveSocietyDb(societyId, db);

  const token = signToken({ userId, societyId, role: 'admin', name: adminName, email: email.toLowerCase() });
  res.status(201).json({
    token,
    user: { id: userId, name: adminName, email: email.toLowerCase(), role: 'admin' },
    society: { id: societyId, name: societyName, plan: 'trial', trialUntil }
  });
});

// ── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password, societyId } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const registry = getSocietiesRegistry();

  // Find the user across all societies (or just the specified society)
  let foundUser = null;
  let foundSocietyId = null;
  let foundSocietyMeta = null;

  for (const meta of registry) {
    if (societyId && meta.id !== societyId) continue;
    const db = getSocietyDb(meta.id);
    const user = db.users?.find((u) => u.email.toLowerCase() === email.toLowerCase());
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

  // Also check superadmin env credentials
  const SUPER_EMAIL = (process.env.SUPER_EMAIL || 'admin@sequelgem.com').toLowerCase();
  const SUPER_PASS = process.env.SUPER_PASS || 'SequelGem@2026';
  if (!foundUser && email.toLowerCase() === SUPER_EMAIL && password === SUPER_PASS) {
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
    email: foundUser.email
  });

  res.json({
    token,
    user: { id: foundUser.id, name: foundUser.name, email: foundUser.email, role: foundUser.role, flatNo: foundUser.flatNo },
    society: {
      id: foundSocietyId,
      name: foundSocietyMeta.name,
      plan: foundSocietyMeta.plan,
      trialUntil: foundSocietyMeta.trialUntil,
      paidUntil: foundSocietyMeta.paidUntil
    }
  });
});

// ── POST /api/auth/add-member ────────────────────────────────────────────────
// Admin invites a resident to join their society.
router.post('/add-member', async (req, res) => {
  const { name, email, password, role, flatNo, societyId } = req.body;
  if (!name || !email || !password || !societyId) {
    return res.status(400).json({ error: 'Name, email, password, and societyId required.' });
  }

  const db = getSocietyDb(societyId);
  if (!db) return res.status(404).json({ error: 'Society not found.' });

  if (db.users?.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'A member with this email already exists in this society.' });
  }

  const hash = await bcrypt.hash(password, 10);
  const member = {
    id: makeId('usr'),
    name,
    email: email.toLowerCase(),
    passwordHash: hash,
    role: role === 'admin' ? 'admin' : 'resident',
    flatNo: flatNo || null,
    createdAt: new Date().toISOString()
  };

  if (!Array.isArray(db.users)) db.users = [];
  db.users.push(member);
  saveSocietyDb(societyId, db);

  res.status(201).json({ id: member.id, name: member.name, email: member.email, role: member.role, flatNo: member.flatNo });
});

// ── GET /api/auth/members ────────────────────────────────────────────────────
router.get('/members', (req, res) => {
  const { societyId } = req.query;
  if (!societyId) return res.status(400).json({ error: 'societyId required' });
  const db = getSocietyDb(societyId);
  const safe = (db.users || []).map(({ passwordHash: _, ...u }) => u);
  res.json(safe);
});

// ── DELETE /api/auth/members/:id ─────────────────────────────────────────────
router.delete('/members/:id', (req, res) => {
  const { societyId } = req.query;
  if (!societyId) return res.status(400).json({ error: 'societyId required' });
  const db = getSocietyDb(societyId);
  db.users = (db.users || []).filter((u) => u.id !== req.params.id);
  saveSocietyDb(societyId, db);
  res.json({ ok: true });
});

export default router;
