import { readNativeLog } from './native-log.mjs';
import { parseLog } from '../lib/usage.js';
const records = readNativeLog(process.argv[2]);
const header = records.find(r => r && r.createdAt !== undefined && r.id);
console.log('format', records.map(r => Object.keys(r).join(',') === 'type,meta' ? `{dictionary:${r.type}:${Object.keys(r.meta).length}}` : `${r.type||'header'}:${r.seq}`).slice(0,12));
if (header) {
  const events = records.filter(e => typeof e.seq === 'number');
  const p = parseLog({ events }, { live: false, persisted: false, createdAt: header.createdAt }, { inherited: 0 });
  const ready = p.rows.filter(r => r.status === 'ready');
  console.log('reports', JSON.stringify({ createdAt: header.createdAt, inherited: events.find(e => e.type === 'session/end-seed'), attempt: events.filter(e => e.type === 'assistant/attempt').length, events: events.length, reports: ready.length, total: ready.reduce((n, r) => n + r.input + r.output + r.cacheRead + r.cacheWrite, 0), missing: p.invalid.filter(r=>r.status==='missing').length, malformed: p.invalid.filter(r=>r.status==='malformed').length, overflow: p.invalid.filter(r=>r.status==='overflow').length, title: p.title, provider: p.provider, model: p.model }));
  console.log('report shapes', JSON.stringify(events.filter(e=>e.type==='assistant/message' && e.data?.usage).slice(0,3).map(e=>({ type:e.type, keys:Object.keys(e.data), usageKeys:Object.keys(e.data.usage), source:e.data.message?.source, time:e.time, seq:e.seq }))));
  console.log('event types', JSON.stringify([...new Set(events.map(e => e.type))]));
} else {
  console.log('tails', records.slice(1, 7).map(r=>r.type));
}
