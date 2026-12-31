/* Local performance check: cold scan, warm scan and a filtered view against
   the real sessions on this machine (or DSH_SESSIONS_DIR).
   Usage: node test/bench.mjs [sessions-dir] */
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { readNativeLog } from './native-log.mjs';
import { UsageBoard } from '../lib/core.js';

const root = process.argv[2] || process.env.DSH_SESSIONS_DIR || join(homedir(), '.dsh', 'sessions');
const found = [];
for (const cwd of readdirSync(root, { withFileTypes: true })) {
  if (!cwd.isDirectory()) continue;
  for (const s of readdirSync(join(root, cwd.name), { withFileTypes: true })) {
    if (!s.isDirectory()) continue;
    const file = join(root, cwd.name, s.name, 'session.v4.jsonl.zstd');
    try { statSync(file); found.push({ id: s.name, file }); } catch {}
  }
}
if (!found.length) { console.error('no sessions under', root); process.exit(1); }
const logs = new Map();
const t0 = performance.now();
for (const { id, file } of found) {
  try { const lines = readNativeLog(file); logs.set(id, { header: lines[0], events: lines.filter(e => typeof e.seq === 'number') }); } catch {}
}
const tDisk = performance.now() - t0;
const api = {
  filterSessions: async () => [...logs.values()].map(l => ({ header: l.header, live: false, persisted: true })),
  readSession: async id => { const l = logs.get(id); return l ? { session: l.header, events: structuredClone(l.events), inheritedEventCount: 0 } : null; },
  readTitle: async () => undefined,
};
const dir = mkdtempSync(join(tmpdir(), 'usage-board-bench-')), cachePath = join(dir, 'cache.json');
process.env.DSH_SESSIONS_DIR = root;
const board = new UsageBoard({ get: name => name === 'sessionQuery' ? api : null }, { cachePath });
const c = { timezone: 'Asia/Shanghai', from: '2026-12-01', to: '2026-12-31', today: '2026-12-31' };
const q = { timezone: c.timezone, from: c.from, to: c.to, day: null, hour: null, id: null, provider: null, model: null, all: false, cursor: null, limit: 18, range: true };
const ms = async (label, fn) => { const a = performance.now(); const r = await fn(); console.log(label.padEnd(40), (performance.now() - a).toFixed(0).padStart(5), 'ms'); return r; };
try {
  console.log('sessions'.padEnd(40), String(logs.size).padStart(5), ` (${found.length} files, ${tDisk.toFixed(0)} ms to load from disk)`);
  await board.request({ action: 'attach', client: c });
  const cold = await ms('cold scan (parse every session)', () => board.request({ action: 'scan', client: { ...c }, timezone: c.timezone }));
  const warmScan = await ms('warm scan (unchanged, reused)', () => board.request({ action: 'scan', client: { ...c }, timezone: c.timezone }));
  const warm = await ms('view (attach + aggregate + filters)', () => board.request({ action: 'view', client: { ...c }, ...q }));
  const filtered = await ms('view with day + model filter', () => board.request({ action: 'view', client: { ...c }, ...q, day: '2026-12-30', provider: warm.models[0]?.provider || null, model: warm.models[0]?.model || null }));
  console.log('records'.padEnd(40), String(cold.records).padStart(5), '| total tokens', cold.total, '| warm scan same:', warmScan.total === cold.total);
  console.log('view total'.padEnd(40), String(warm.total).padStart(5), '| recent rows', warm.recent.length, '| filtered total', filtered.total);
  /* Disk round-trip: a fresh process-like board loading the saved cache. */
  board.dispose();
  const b2 = new UsageBoard({ get: name => name === 'sessionQuery' ? api : null }, { cachePath });
  await b2.request({ action: 'attach', client: c });
  await ms('fresh board: attach + first view', () => b2.request({ action: 'view', client: { ...c }, ...q }));
  await ms('fresh board: warm scan', () => b2.request({ action: 'scan', client: { ...c }, timezone: c.timezone }));
  b2.dispose();
} finally { rmSync(dir, { recursive: true, force: true }); }
