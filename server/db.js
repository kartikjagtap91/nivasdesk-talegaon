import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEmptyData, createSeedData } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const SOCIETIES_FILE = path.join(DATA_DIR, 'societies.json');
const SOCIETIES_DIR = path.join(DATA_DIR, 'societies');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SOCIETIES_DIR)) fs.mkdirSync(SOCIETIES_DIR, { recursive: true });
}

function writeAtomic(filePath, data) {
  ensureDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function isValidSocietyId(societyId) {
  if (typeof societyId !== 'string') return false;
  if (!/^[a-zA-Z0-9_-]{3,64}$/.test(societyId)) return false;
  const resolved = path.resolve(SOCIETIES_DIR, `${societyId}.json`);
  return resolved.startsWith(SOCIETIES_DIR + path.sep);
}

export function getIstDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

export function getIstMonth() {
  return getIstDate().slice(0, 7);
}

export function getIstTime() {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function generateSocietyCode(societyName = '') {
  const prefix = String(societyName)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6) || 'SOC';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

// --- Society Registry ---
export function getSocietiesRegistry() {
  ensureDir();
  if (!fs.existsSync(SOCIETIES_FILE)) {
    writeAtomic(SOCIETIES_FILE, []);
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(SOCIETIES_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSocietiesRegistry(list) {
  writeAtomic(SOCIETIES_FILE, list);
}

export function getSocietyMeta(societyId) {
  if (!isValidSocietyId(societyId)) return null;
  return getSocietiesRegistry().find((s) => s.id === societyId) || null;
}

export function updateSocietyMeta(societyId, patch) {
  if (!isValidSocietyId(societyId)) return null;
  const list = getSocietiesRegistry();
  const idx = list.findIndex((s) => s.id === societyId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  saveSocietiesRegistry(list);
  return list[idx];
}

// --- Per-Society Data ---
function societyFile(societyId) {
  if (!isValidSocietyId(societyId)) {
    throw new Error('Invalid society ID');
  }
  ensureDir();
  return path.resolve(SOCIETIES_DIR, `${societyId}.json`);
}

function normalizeDb(raw) {
  const empty = createEmptyData();
  return {
    ...empty,
    ...raw,
    settings: { ...empty.settings, ...(raw?.settings || {}) },
    lightBills: Array.isArray(raw?.lightBills) ? raw.lightBills : [],
    users: Array.isArray(raw?.users) ? raw.users : []
  };
}

export function getSocietyDb(societyId) {
  const file = societyFile(societyId);
  if (!fs.existsSync(file)) {
    const fresh = { ...createEmptyData(), users: [] };
    writeAtomic(file, fresh);
    return fresh;
  }
  const rawText = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(rawText);
  return normalizeDb(parsed);
}

export function saveSocietyDb(societyId, data) {
  const file = societyFile(societyId);
  writeAtomic(file, data);
}

export function resetSocietyToSeed(societyId) {
  const seed = createSeedData();
  const db = getSocietyDb(societyId);
  const merged = {
    ...seed,
    settings: {
      ...seed.settings,
      societyCode: db.settings?.societyCode || ''
    },
    users: db.users || []
  };
  saveSocietyDb(societyId, merged);
  return merged;
}

export function clearSocietyData(societyId) {
  const db = getSocietyDb(societyId);
  const empty = {
    ...createEmptyData(),
    settings: {
      ...createEmptyData().settings,
      societyName: db.settings?.societyName || 'My Building CHS',
      tagline: db.settings?.tagline || '',
      upiId: db.settings?.upiId || 'society@upi',
      societyCode: db.settings?.societyCode || ''
    },
    users: db.users || []
  };
  saveSocietyDb(societyId, empty);
  return empty;
}

export function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// --- Subscription helpers ---
export function isPlanActive(meta) {
  if (!meta) return false;
  if (meta.plan === 'active') {
    const paid = new Date(meta.paidUntil || 0);
    return paid > new Date();
  }
  if (meta.plan === 'trial') {
    const trial = new Date(meta.trialUntil || 0);
    return trial > new Date();
  }
  return false;
}

export function getPlanSummary(meta) {
  if (!meta) return { planExpired: true, planType: 'none', daysLeft: 0 };
  const targetDate = meta.plan === 'active' ? meta.paidUntil : meta.trialUntil;
  const msLeft = targetDate ? new Date(targetDate).getTime() - Date.now() : 0;
  const daysLeft = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
  return {
    ...meta,
    planType: meta.plan,
    daysLeft,
    planExpired: !isPlanActive(meta)
  };
}
