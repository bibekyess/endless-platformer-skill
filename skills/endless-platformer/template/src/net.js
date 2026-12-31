// Nickname, the saved log of runs, and the optional shared leaderboard.
// game.json "scores": "device" keeps everything in this browser. "server" also uses server/server.mjs.
import { KEY } from './config.js';
import { cleanName } from './limits.js';
import { addRun, cleanRuns } from './runs.js';
import file from '../game.json';

// VITE_GAME replaces game.json for one build; the tests use it
export const game = import.meta.env.VITE_GAME ? JSON.parse(import.meta.env.VITE_GAME) : file;
export const event = game.event || null; // optional: dates, a message and a number of winners
export const shared = game.scores === 'server';
export { cleanName };

const read = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(KEY + ':' + k)) ?? fallback; } catch { return fallback; }
};
const write = (k, v) => {
  try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); return true; } catch { return false; }
};
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

export const me = {
  id: read('id') || newId(),
  name: read('name', ''),
  mute: read('mute', false),
  runs: cleanRuns(read('runs', [])),
  get best() { return this.runs[0]?.score || 0; },
  save(k, v) { this[k] = v; return write(k, v); },
};
// False when the browser refuses to save: private windows, full storage, or a page embedded in a sandboxed frame.
// Runs then stay in memory and are lost on reload, and the screens must say so.
me.kept = write('id', me.id);

let skew = 0; // the server's clock minus this device's clock
export const now = () => Date.now() + skew;
export const phase = () => !event ? 'open' : now() < Date.parse(event.start) ? 'before' : now() < Date.parse(event.end) ? 'open' : 'over';
// The road changes at midnight UTC, or midnight in the event's time zone
export const today = () => new Date(now() + (event?.utcOffsetHours || 0) * 36e5).toISOString().slice(0, 10);

// Add a finished run to the log. Returns its place among this player's runs, and whether the browser kept it.
export function logRun(run) {
  const { all, place, number } = addRun(me.kept ? cleanRuns(read('runs', me.runs)) : me.runs, { ...run, name: me.name, at: now() });
  me.kept = me.save('runs', all);
  return { place, number, total: all.length, kept: me.kept };
}

// ---- Shared leaderboard, only with "scores": "server" ----
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
async function call(path, body) {
  const r = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  const j = await r.json();
  if (j.now) skew = Date.parse(j.now) - Date.now();
  if (!r.ok) throw Object.assign(new Error(j.error || 'error'), { code: j.error, status: r.status });
  return j;
}

export const board = async () => {
  try { return await call('/api/leaderboard?id=' + me.id); } catch { return null; }
};

// Save the nickname. Returns '' when fine, or a message for the player.
export async function join(name) {
  if (!name) return 'Type a nickname first.';
  if (shared) {
    try { await call('/api/player', { id: me.id, name }); } catch (e) {
      if (e.code === 'name_taken') return 'Someone already uses that nickname. Try another.';
      if (e.status) return 'That nickname can’t be used. Try another.';
    }
  }
  me.save('name', name);
  return '';
}

export async function startRun() {
  if (!shared) return null;
  try { return (await call('/api/run', { id: me.id })).run; } catch { return null; }
}

// Resolves to {status:'device'|'ranked'|'practice'|'offline'|'rejected', rank}
export async function submit(run) {
  if (!shared) return { status: 'device' };
  if (!run.run) return { status: 'offline' };
  const body = { ...run, id: me.id };
  try { return await call('/api/scores', body); } catch (e) {
    if (e.status) return { status: 'rejected' };
    return { status: 'offline', saved: write('pending', body) };
  }
}

export async function retry() {
  const body = shared && read('pending');
  if (!body) return;
  try { await call('/api/scores', body); write('pending', null); } catch (e) { if (e.status) write('pending', null); }
}
