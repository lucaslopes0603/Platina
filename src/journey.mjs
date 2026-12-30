import { validateRoadmap } from '../server/validation.mjs';

export const MAX_BACKUP_BYTES = 8 * 1024 * 1024;
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const idOK = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
const fail = () => { throw new Error('Backup inválido ou incompatível. Use um arquivo exportado pelo Platina.'); };

function inspect(value, depth = 0, budget = { nodes: 0 }) {
  if (depth > 24 || ++budget.nodes > 200000) fail();
  if (typeof value === 'string' && value.length > 150000) fail();
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (['__proto__', 'constructor', 'prototype'].includes(key) || /^(?:.*api[_-]?key|.*npsso|authorization|access[_-]?token|refresh[_-]?token|password|\.env)$/i.test(key)) fail();
    if (['url', 'image', 'screenshot', 'trophyIconUrl', 'avatar', 'avatarUrl'].includes(key) && child != null && child !== '') {
      if (typeof child !== 'string' || (!/^\/(?!\/)/.test(child) && !/^https?:\/\//i.test(child))) fail();
    }
    if (['title', 'name', 'description', 'summary', 'warning', 'edition', 'genre', 'tip', 'category', 'time', 'missable'].includes(key) && child != null && typeof child !== 'string') fail();
    if (['difficulty', 'total', 'baseline', 'year', 'playthroughs', 'rawgId'].includes(key) && child != null && (typeof child !== 'number' || !Number.isFinite(child))) fail();
    if (key === 'hours' && child != null && typeof child !== 'string' && !(typeof child === 'number' && Number.isFinite(child))) fail();
    inspect(child, depth + 1, budget);
  }
}

export function readJourneyNotes(storage) {
  const notes = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith('platina-notes-')) continue;
    const id = key.slice('platina-notes-'.length);
    if (!idOK(id)) continue;
    try { const value = JSON.parse(storage.getItem(key)); if (typeof value === 'string') notes[id] = value; } catch {}
  }
  return notes;
}

export function createJourneyBackup({ library, roadmaps, profile, notes = {}, preferences = {} }) {
  return { format: 'platina-journey', version: 2, exportedAt: new Date().toISOString(), library, roadmaps, profile, notes, preferences };
}

export function parseJourneyBackup(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) fail();
  let value;
  try { value = JSON.parse(text); } catch { fail(); }
  if (!record(value) || !record(value.library) || !record(value.roadmaps)) fail();
  if ((value.format && value.format !== 'platina-journey') || (value.version !== undefined && value.version !== 2)) fail();
  if (typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt))) fail();
  inspect(value);
  if (Object.keys(value.library).length > 1000 || Object.keys(value.roadmaps).length > 300) fail();
  const aliases = new Set();
  for (const [id, entry] of Object.entries(value.library)) {
    if (!idOK(id) || !record(entry) || !['playing', 'backlog', 'completed'].includes(entry.status)) fail();
    if (!Array.isArray(entry.completed) || entry.completed.length > 1000 || entry.completed.some((id) => !idOK(id)) || new Set(entry.completed).size !== entry.completed.length) fail();
    if (!Number.isSafeInteger(entry.baseline ?? 0) || (entry.baseline ?? 0) < 0) fail();
    if (entry.game && (!record(entry.game) || entry.game.id !== id || typeof entry.game.title !== 'string' || !entry.game.title.trim())) fail();
    if (entry.game?.trophies !== undefined) {
      try { validateRoadmap({ summary: '', phases: [{}], sources: [{url:'https://www.playstation.com/'}], trophies: entry.game.trophies }); } catch { fail(); }
    }
    if (entry.linkedRawgIds && (!Array.isArray(entry.linkedRawgIds) || entry.linkedRawgIds.some((rawg) => !/^rawg-\d+$/.test(rawg)))) fail();
    if (entry.linkedRawgIds?.length) {
      if (!entry.game?.npCommunicationId || id !== `psn-${entry.game.npCommunicationId}` || entry.game.platform === 'PS4') fail();
      for (const alias of entry.linkedRawgIds) {
        if (aliases.has(alias) || Object.hasOwn(value.library, alias)) fail();
        aliases.add(alias);
      }
    }
  }
  for (const [id, roadmap] of Object.entries(value.roadmaps)) {
    if (!idOK(id) || !record(roadmap)) fail();
    try { validateRoadmap(roadmap); } catch { fail(); }
    if (roadmap.phases.some((phase) => !record(phase) || typeof phase.title !== 'string' || (phase.tasks !== undefined && (!Array.isArray(phase.tasks) || phase.tasks.some((task) => typeof task !== 'string'))))) fail();
    if (roadmap.sources.some((source) => !record(source))) fail();
    for (const trophy of roadmap.trophies) {
      if (trophy.references !== undefined && (!Array.isArray(trophy.references) || trophy.references.some((ref) => !record(ref) || typeof ref.title !== 'string' || typeof ref.url !== 'string'))) fail();
    }
  }
  const notes = value.notes ?? {};
  if (!record(notes) || Object.entries(notes).some(([id, note]) => !idOK(id) || typeof note !== 'string' || note.length > 100000)) fail();
  if (value.profile != null && (!record(value.profile) || typeof value.profile.onlineId !== 'string')) fail();
  return { ...value, notes };
}

export function planJourneyRestore(current, backup) {
  const library = { ...current.library }, roadmaps = { ...current.roadmaps }, notes = { ...current.notes };
  const aliases = Object.fromEntries(Object.entries(current.library).flatMap(([id, entry]) => (entry.linkedRawgIds || []).map((alias) => [alias, id])));
  const summary = { gamesAdded: 0, gamesKept: 0, roadmapsAdded: 0, roadmapsKept: 0, roadmapsSkipped: 0, notesAdded: 0, notesKept: 0 };
  for (const [id, entry] of Object.entries(backup.library)) {
    if (Object.hasOwn(library, id) || aliases[id]) summary.gamesKept++;
    else {
      library[id] = { ...entry, ...(entry.linkedRawgIds ? { linkedRawgIds: entry.linkedRawgIds.filter((alias) => !Object.hasOwn(current.library, alias) && !Object.hasOwn(current.roadmaps, alias) && !current.notes?.[alias]?.trim() && !Object.values(current.library).some((existing) => existing.linkedRawgIds?.includes(alias))) } : {}) };
      summary.gamesAdded++;
    }
  }
  for (const [id, roadmap] of Object.entries(backup.roadmaps)) {
    const target = aliases[id] || id;
    if (Object.hasOwn(roadmaps, target)) summary.roadmapsKept++;
    else if (aliases[id] && (roadmap.trophies?.length !== current.library[target].game?.trophies?.length || !roadmap.trophies?.every((trophy) => current.library[target].game?.trophies?.some((official) => official.id === trophy.id && official.name === trophy.name && official.type === trophy.type)))) summary.roadmapsSkipped++;
    else { roadmaps[target] = roadmap; summary.roadmapsAdded++; }
  }
  for (const [id, note] of Object.entries(backup.notes || {})) {
    const target = aliases[id] || id;
    if (notes[target]?.trim()) summary.notesKept++;
    else if (note.trim()) { notes[target] = note; summary.notesAdded++; }
  }
  return { next: { ...current, library, roadmaps, notes, preferences: { ...current.preferences, demo: false } }, summary };
}

export function persistJourney(storage, next, previous) {
  const values = {
    ...(previous ? { 'platina-recovery-v1': createJourneyBackup(previous) } : {}),
    'platina-library-v1': next.library,
    'platina-roadmaps-v1': next.roadmaps,
    'platina-profile-v1': next.profile ?? null,
    'platina-demo-v1': Boolean(next.preferences?.demo),
    'platina-spoilers-v1': Boolean(next.preferences?.spoilers),
    ...Object.fromEntries(Object.entries(next.notes || {}).map(([id, note]) => [`platina-notes-${id}`, note])),
  };
  const old = Object.fromEntries(Object.keys(values).map((key) => [key, storage.getItem(key)]));
  try { for (const [key, value] of Object.entries(values)) storage.setItem(key, JSON.stringify(value)); }
  catch {
    for (const [key, value] of Object.entries(old)) {
      try { if (value === null) storage.removeItem(key); else storage.setItem(key, value); } catch {}
    }
    throw new Error('Não foi possível salvar: o armazenamento do navegador pode estar cheio. Sua jornada anterior foi mantida.');
  }
}
