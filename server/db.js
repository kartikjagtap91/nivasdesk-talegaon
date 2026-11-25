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

// --- Society Registry ---
export function getSocietiesRegistry() {
  ensureDir();
  if (!fs.existsSync(SOCIETIES_FILE)) {
    fs.writeFileSync(SOCIETIES_FILE, JSON.stringify([], null, 2));
    return [];
  }
  try { return JSON.parse(fs.readFileSync(SOCIETIES_FILE, 'utf8')); }
  catch { return []; }
}

export function saveSocietiesRegistry(list) {
  ensureDir();
  fs.writeFileSync(SOCIETIES_FILE, JSON.stringify(list, null, 2));
}

export function getSocietyMeta(societyId) {
  return getSocietiesRegistry().find((s) => s.id === societyId) || null;
}

export function updateSocietyMeta(societyId, patch) {
  const list = getSocietiesRegistry();
  const idx = list.findIndex((s) => s.id === societyId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  saveSocietiesRegistry(list);
  return list[idx];
}

// --- Per-Society Data ---
function societyFile(societyId) {
  ensureDir();
  return path.join(SOCIETIES_DIR, `${societyId}.json`);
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
    fs.writeFileSync(file, JSON.stringify(fresh, null, 2));
    return fresh;
  }
  try { return normalizeDb(JSON.parse(fs.readFileSync(file, 'utf8'))); }
  catch { return { ...createEmptyData(), users: [] }; }
}

export function saveSocietyDb(societyId, data) {
  const file = societyFile(societyId);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function resetSocietyToSeed(societyId) {
  const seed = createSeedData();
  const db = getSocietyDb(societyId);
  const merged = { ...seed, users: db.users || [] };
  saveSocietyDb(societyId, merged);
  return merged;
}

export function clearSocietyData(societyId) {
  const db = getSocietyDb(societyId);
  const empty = { ...createEmptyData(), users: db.users || [] };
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
