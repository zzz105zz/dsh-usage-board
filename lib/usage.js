/** Accounting is derived only from committed native reports. */
export const CACHE_VERSION = 11;
export const COUNTS = ['records', 'input', 'output', 'cacheRead', 'cacheWrite', 'reasoning', 'reportedTotal', 'totalMismatch', 'cacheOverflow'];
export const zero = () => Object.fromEntries(COUNTS.map(k => [k, 0]));
export const totalOf = r => (r?.input || 0) + (r?.output || 0) + (r?.cacheRead || 0) + (r?.cacheWrite || 0);
export const nonneg = n => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
export const clean = (s, n = 300) => typeof s === 'string' ? s.trim().slice(0, n) : '';
export const validDate = ts => typeof ts === 'number' && Number.isFinite(ts) && ts >= 0 && ts <= 8640000000000000 && !Number.isNaN(new Date(ts).getTime());
export function dayList(from, to, maxDays = 366) {
  if(maxDays===Infinity)maxDays=Number.MAX_SAFE_INTEGER;
  if (typeof from !== 'string' || typeof to !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return [];
  const a = Date.parse(`${from}T00:00:00Z`), b = Date.parse(`${to}T00:00:00Z`), days = (b - a) / 86400000;
  if (![a, b].every((t,i) => Number.isFinite(t) && t >= 0 && new Date(t).toISOString().slice(0, 10) === [from,to][i]) || !Number.isInteger(days) || days < 0 || days + 1 > maxDays) return [];
  return Array.from({ length: days + 1 }, (_, i) => new Date(a + i * 86400000).toISOString().slice(0, 10));
}
export function calendar(from, to, cap = 366) {
  const dates = dayList(from, to, Infinity);
  return dates.length ? { from: dates[0], to: dates[Math.min(dates.length, cap) - 1], truncated: dates.length > cap } : null;
}
/* Intl.DateTimeFormat construction is expensive and every aggregation, filter
   pass and view re-derives the local date/hour of each row. One formatter per
   time zone plus a timestamp -> parts memo turns those passes into map lookups. */
const formatters = new Map(), stamps = new Map();
function formatter(timezone) {
  let f = formatters.get(timezone);
  if (!f) { f = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); if (formatters.size < 64) formatters.set(timezone, f); }
  return f;
}
const EMPTY_STAMP = { day: '', hour: '', stamp: '' };
/** Local date, hour and minute of a timestamp in one formatting pass (cached). */
export function stampOf(ts, timezone) {
  if (!validDate(ts)) return EMPTY_STAMP;
  const key = timezone + '\u001f' + ts;
  const hit = stamps.get(key);
  if (hit) return hit;
  let out = EMPTY_STAMP;
  try {
    let y = '', mo = '', d = '', h = '', mi = '';
    for (const p of formatter(timezone).formatToParts(ts)) {
      if (p.type === 'year') y = p.value; else if (p.type === 'month') mo = p.value; else if (p.type === 'day') d = p.value; else if (p.type === 'hour') h = p.value; else if (p.type === 'minute') mi = p.value;
    }
    if (y && mo && d && h) { const day = `${y}-${mo}-${d}`; out = { day, hour: h, stamp: `${day}T${h}:${mi}` }; }
  } catch { out = EMPTY_STAMP; }
  if (stamps.size > 200000) stamps.clear();
  stamps.set(key, out);
  return out;
}
export function localStamp(ts, timezone) {
  if (!validDate(ts) || ts <= 0) return '';
  return stampOf(ts, timezone).stamp;
}
export const dayOf = (ts, tz) => (ts > 0 ? stampOf(ts, tz).day : '');
export const hourOf = (ts, tz) => stampOf(ts, tz).hour;
export function parseTitle(events) {
  let title = null;
  for (const e of events || []) {
    if (!e || !nonneg(e.seq) || e.type !== 'session/title') continue;
    const v = clean(e.data?.title ?? e.data?.text, 140);
    if (v && (!title || e.seq >= title.seq)) title = { seq: e.seq, v };
  }
  return title;
}
export const payloadOf = r => ['ready', 'missing', 'malformed', 'overflow', 'invalidTime'].includes(r.status) && Number.isSafeInteger(r.input + r.output + r.cacheRead + r.cacheWrite) ? JSON.stringify([r.provider, r.model, r.status, r.input, r.output, r.cacheRead, r.cacheWrite, r.reasoning || 0, r.reportedTotal || 0, r.totalMismatch || 0, r.cacheOverflow || 0]) : null;
function report(e, meta) {
  const src = e.data?.message?.source || e.data?.usageSource || e.data?.source;
  const provider = clean(src?.provider) || meta.provider, model = clean(src?.model) || meta.model;
  const u = e.type === 'assistant/message' ? (e.data && Object.hasOwn(e.data, 'usage') ? e.data.usage : e.usage) : undefined;
  let status = e.type === 'assistant/attempt' ? 'attempt' : u == null ? 'missing' : 'malformed';
  if (u && typeof u === 'object' && u.totalTokens !== undefined && !nonneg(u.totalTokens)) status = 'overflow';
  const counters = zero();
  if (status !== 'attempt' && status !== 'overflow' && u && typeof u === 'object' && !Array.isArray(u) && ['inputTokens', 'outputTokens'].every(k => nonneg(u[k])) && (u.cacheReadTokens === undefined || nonneg(u.cacheReadTokens)) && (u.cacheWriteTokens === undefined || nonneg(u.cacheWriteTokens)) && (u.reasoningTokens === undefined || nonneg(u.reasoningTokens)) && (u.totalTokens === undefined || nonneg(u.totalTokens) || u.totalTokens === 9007199254740992)) {
    Object.assign(counters, { input: u.inputTokens, output: u.outputTokens, cacheRead: u.cacheReadTokens || 0, cacheWrite: u.cacheWriteTokens || 0, reasoning: u.reasoningTokens || 0, reportedTotal: u.totalTokens || 0 });
    const total = totalOf(counters);
    if (![counters.input + counters.cacheRead, counters.output + counters.cacheWrite, total].every(nonneg)) status = 'overflow';
    else { status = 'ready'; Object.assign(counters, { records: 1, totalMismatch: Number(u.totalTokens !== undefined && u.totalTokens !== total), cacheOverflow: Number(counters.cacheRead + counters.cacheWrite > counters.input) }); }
  }
  return { status, provider, model, ...counters };
}
export function jsonValue(value, depth = 0) {
  if (depth > 24) return null;
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : String(value);
  if (Array.isArray(value)) return value.map(v => jsonValue(v, depth + 1));
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => typeof value[k] !== 'function').map(k => [k, jsonValue(value[k], depth + 1)]));
  return null;
}
/** A session is one observation of normalized data. Its digest covers only immutable order, report identity,
 * native counters, title resolution and inherited cut. It does not hash transcript bodies or replay state. */
export function parseLog(log, h, { inherited = 0 } = {}) {
  const events = log?.events || [], cut = inherited, meta = { provider: 'Unknown', model: 'Unknown' };
  const createdAt = validDate(h?.createdAt) && h.createdAt > 0 ? h.createdAt : 0;
  if (!Array.isArray(events) || !nonneg(cut) || cut > events.length) throw Error('Invalid session log');
  const reports = new Map(), titles = new Map(), digest = [], invalid = [];
  let previous = null, prior = new Map();
  const statuses=new Map();
  for (const e of events) {
    if (!e || typeof e !== 'object') continue;
    if (nonneg(e.seq) && e.seq >= cut && ((!validDate(e.time) || e.time < createdAt) && (e.type === 'assistant/message' || e.type === 'assistant/attempt'))) { if (e.time == null) { invalid.push({seq:e.seq,status:'invalidTime',ts:0,provider:'',model:'',conflict:false,...zero()}); } digest.push(['invalidTime',e.seq]); } if (!nonneg(e.seq) || !validDate(e.time)) continue;
    if (!e.data || typeof e.data !== 'object' || Array.isArray(e.data)) e.data = {};
    const request = e.type === 'request/header' ? e.data?.header?.config : e.type === 'request/context' ? e.data : null;
    if (request) meta.provider = clean(request.provider || request.model?.provider) || meta.provider;
    if (request) { let m = request.model; if(typeof m==='string' && request.models && typeof request.models==='object') m=request.models[m]||m; meta.model=clean((typeof m==='string'?m:m?.id||m?.model||m?.name)||'')||meta.model; }
    const title = e.type === 'session/title' ? clean(e.data?.title ?? e.data?.text, 140) : '';
    const current = e.type === 'assistant/message' || e.type === 'assistant/attempt' ? report(e, meta) : null;
    const hash = JSON.stringify([e.type, e.time, title, current?.status, current?.provider, current?.model, payloadOf((current && current.status !== 'attempt') ? current : { ...current, status: current?.status || 'other' })]);
    if (e.seq === previous?.seq) {
      /* Signatures are only compared when two events share a seq. Hashing every
         event eagerly dominated parse time on long sessions, so keep a reference
         to the previous event and hash on demand. */
      if (previous.signature === undefined) previous.signature = JSON.stringify(jsonValue(previous.event));
      const signature = JSON.stringify(jsonValue(e));
      if (hash !== previous.hash || signature !== previous.signature || prior.has(e.seq)) {
        digest.push(['conflict',e.seq]);
        statuses.delete(e.seq);
        statuses.set(e.seq,{seq:e.seq,status:'malformed',ts:e.time,provider:'',model:'',conflict:true,...zero()});
      }
      reports.delete(e.seq); titles.delete(e.seq);
      continue;
    }
    reports.delete(e.seq); if (current) titles.delete(e.seq);
    if(title && e.seq>=cut) titles.set(e.seq,title);
    statuses.delete(e.seq);
    if(e.seq>=cut)statuses.set(e.seq,{seq:e.seq,status:current?current.status:'notReport',ts:validDate(e.time)?e.time:0,provider:current?.provider||'',model:current?.model||'',conflict:false,...zero()});
    if (current && current.status !== 'attempt') {
      digest.push([e.type,e.seq,e.time,JSON.stringify(jsonValue(current))]);
      previous={grid:true,seq:e.seq,hash,event:e};
    } else previous = null;
    if (e.seq < cut) continue;
    if (current && current.status !== 'attempt') reports.set(e.seq, { ...current, seq: e.seq, type: e.type, time: e.time });
    else if (e.type === 'assistant/attempt') digest.push(['attempt', e.seq, e.time]);
  }
  const rows = [], diagnostics = new Map();
  for (const s of statuses.values()) {
    if (s.status === 'notReport') continue;
    if (s.conflict) { rows.push({ seq: s.seq, status: 'conflict', ts: s.ts, provider: '', model: '', payload: null, conflict: true, ...zero() }); continue; }
    diagnostics.set(s.seq, diagnosticShape(s, createdAt));
  }
  for (const r of invalid) if (r.status === 'invalidTime') diagnostics.set(r.seq, diagnosticShape(r, createdAt));
  for(const [seq,v] of titles){const at=rows.findIndex(x=>x.seq===seq);const r={seq,status:'title',v};if(at>=0)rows[at]=r;else rows.push(r);}
  for (const [seq, r] of reports) {
    diagnostics.delete(seq);
    if (r.status === 'ready') {
      let ts = r.time > 0 && r.time >= createdAt && validDate(r.time) ? r.time : 0;
      if(r.input+r.output+r.cacheRead+r.cacheWrite <=0) ts=0;
      const status = ts ? 'ready' : 'invalidTime';
      const row = { seq, status, ts, provider: r.provider, model: r.model, input: r.input, output: r.output, cacheRead: r.cacheRead, cacheWrite: r.cacheWrite, reasoning: r.reasoning, reportedTotal: r.reportedTotal, records: ts ? 1 : 0, totalMismatch: ts ? r.totalMismatch : 0, cacheOverflow: ts ? r.cacheOverflow : 0, validTime: Number(r.input+r.output+r.cacheRead+r.cacheWrite>0) };
      rows.push({ ...row, payload: payloadOf(row) });
    } else {
      diagnostics.set(seq, diagnosticShape({ seq, status: r.status, ts: r.time, provider: r.provider, model: r.model, conflict: false, ...zero() }, createdAt));
    }
  }
  return { rows:rows.sort((a,b)=>a.seq-b.seq), invalid:[...diagnostics.values()].sort((a,b)=>a.seq-b.seq), eventCount: events.length, createdAt, live: !!h.live, persisted: !!h.persisted, cut, title: titles.size?[...titles.entries()].sort((a,b)=>b[0]-a[0])[0][1]:'', provider: meta.provider, model: meta.model, signature: digest.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) };
}
const reportTime = n => Number.isSafeInteger(n) && n > 0 && n <= 8640000000000000;
/** Diagnostics are cache-trusted: counters stay zero, timestamps stay valid, no transcript content is kept. */
function diagnosticShape(s, fallbackTs = 0) {
  const status = ['conflict','missing','malformed','overflow','attempt'].includes(s.status) ? s.status : 'malformed';
  const ts = reportTime(s.ts) ? s.ts : reportTime(fallbackTs) ? fallbackTs : 1;
  return { seq: nonneg(s.seq) ? s.seq : 0, status, ts, provider: clean(s.provider, 300), model: clean(s.model, 300), conflict: false, ...zero() };
}
export function parseOwned(events, cut, { startedAt = 0 } = {}) {
  const p = parseLog({ events }, { createdAt: startedAt }, { inherited: cut });
  return { rows: p.rows, invalid: p.invalid, conflicts: p.rows.filter(r => r.status === 'conflict').length, title: parseTitle(events.filter(e => e?.seq >= cut)), provider: p.provider, model: p.model };
}
export function add(dst, src) { for (const k of COUNTS) dst[k] = (dst[k] || 0) + (src[k] || 0); return dst; }
export const newTarget = (extra = {}) => ({ ...zero(), total: 0, ...extra });
export function addReport(dst, r) { for (const k of ['input', 'output', 'cacheRead', 'cacheWrite', 'reasoning', 'reportedTotal', 'totalMismatch', 'cacheOverflow']) dst[k] += r[k] || 0; dst.records++; dst.total += totalOf(r); }
/** Filters apply to one complete row-level source. Unlike aggregate(), the visible page cannot truncate any sum. */
export function filtered(sessions, filter, source, timezone) {
  const {from, to, day, hour, id, provider, model} = filter;
  const sums=emptyTotals(), days=new Map(), hours=Array(24).fill(0), models=new Map(), bySession=new Map();
  const valid=new Set(dateList(from,to)), wanted = day ? (valid.has(day) ? day : null) : null;
  if (!valid.size || day && !wanted) return { sums, days:[], hours, models:[], sessions:[], selected:[], total:0 };
  const m=(r)=>provider === undefined || provider === null ? true : r.provider===provider && r.model===model;
  for (const r of source||[]) {
    const st=stampOf(r.ts,timezone), d=st.day, h=Number(st.hour);
    if (!valid.has(d) || wanted && d!==wanted || hour!=null && hour!==h || id && r.id!==id || !m(r)) continue;
    hours[h]+=totalOf(r);
    if (!days.has(d)) days.set(d,newTarget({day:d}));
    addReport(days.get(d),r);
    const mk=r.provider+'\u001f'+r.model;
    if(!models.has(mk)) models.set(mk,newTarget({provider:r.provider,model:r.model}));
    addReport(models.get(mk),r);
    if(!bySession.has(r.id)) bySession.set(r.id,newTarget({id:r.id,sessionId:r.id,title:r.title||r.id,models:new Set()}));
    const session=bySession.get(r.id); session.models.add(mk); session.title=r.title || session.title || r.id; addReport(session,r);
  }
  for(const d of days.values()) add(sums,d);
  sums.total=days.values().reduce((n,d)=>n+d.total,0);
  const outModels=[...models.values()].sort((a,b)=>b.total-a.total||b.records-a.records||a.model.localeCompare(b.model));
  const sessionsOut=[...bySession.values()].map(({models:m,...s})=>({...s,provider:m.size===1?[...m][0].split('\u001f')[0]:'Mixed',model:m.size===1?[...m][0].split('\u001f')[1]:'Mixed'})).sort((a,b)=>b.total-a.total||b.records-a.records||a.id.localeCompare(b.id));
  return {sums,days:[...days.values()],hours,models:outModels,sessions:sessionsOut,total:sums.total,records:sums.records};
}
function emptyTotals(){return {...zero(),total:0};}
function dateList(from,to){return dayList(from,to,Infinity);}
export function titleAt(session, seq) { let latest = null; for (const r of session?.rows || []) if (r.status === 'title' && nonneg(r.seq) && r.v && r.seq <= seq && (!latest || r.seq >= latest.seq)) latest = r; return latest?.v || session?.title || ''; }
export function aggregate(sessions, timezone) {
  const out = newTarget({ verdicts: { missing: 0, malformed: 0, overflow: 0, conflict: 0, unreadable: 0, invalidTime: 0 }, providers: {}, models: [], sessions: [], rows: [], dates: { min: null, max: null } });
  const models = new Map(), providers = new Map(), rowsBySession = new Map();
  for (const [id, s] of Object.entries(sessions || {})) {
    if (!s || s.unreadable) { out.verdicts.unreadable++; continue; }
    for (const r of s.rows || []) if (r.status === 'invalidTime' && r.validTime) out.verdicts.invalidTime++;
    for (const r of s.invalid || []) {
      if (r.conflict || r.status === 'conflict') out.verdicts.conflict++;
      else if (r.status !== 'attempt') out.verdicts[Object.hasOwn(out.verdicts, r.status) ? r.status : 'malformed']++;
    }
  }
  for (const [id, s] of Object.entries(sessions || {})) {
    if (!s || s.unreadable) continue;
    for (const r of s.rows || []) {
      if (r.status === 'title') continue;
      if (r.status === 'ready' && r.ts > 0) {
        const day = dayOf(r.ts, timezone); if (!day) continue;
        addReport(out, r); out.rows.push({...r, id, day, title:titleAt(s,r.seq)});
        if (!out.dates.min || day < out.dates.min) out.dates.min = day; if (!out.dates.max || day > out.dates.max) out.dates.max = day;
        const mk = r.provider + '\u001f' + r.model;
        if (!models.has(mk)) models.set(mk, newTarget({ provider: r.provider, model: r.model })); addReport(models.get(mk), r);
        if (!providers.has(r.provider)) providers.set(r.provider, newTarget({ provider: r.provider })); addReport(providers.get(r.provider), r);
        if (!rowsBySession.has(id)) rowsBySession.set(id, newTarget({ id, sessionId: id, title: titleAt(s, r.seq), day, provider: r.provider, model: r.model, models: new Set(), refreshed: r.ts }));
        const d = rowsBySession.get(id); d.title = titleAt(s, r.seq) || d.title; d.models.add(mk); if (d.models.size > 1) d.provider = d.model = 'Mixed';
        if (r.ts > d.refreshed) { d.refreshed = r.ts; d.day = day; } addReport(d, r);
      } else if (r.status === 'conflict') out.verdicts.conflict++;
    }
  }
  out.models = [...models.values()].sort((a, b) => b.total - a.total || b.records - a.records || a.model.localeCompare(b.model));
  out.sessions = [...rowsBySession.values()].map(({ refreshed, models, ...d }) => d).sort((a, b) => b.total - a.total || b.records - a.records || a.id.localeCompare(b.id));
  out.providers = Object.fromEntries(providers); return out;
}
export function breakDown(sessions, { timezone, from, to, day, hour, id, provider, model, details = false, limit = 18 } = {}) {
  const dates = dayList(from, to), onlyModel = provider !== undefined || model !== undefined;
  const result = { days: [], hours: Array(24).fill(0), recent: [], recentMore: false, detailTotal: 0 };
  if (!dates.length || (day && !dates.includes(day)) || (hour !== undefined && hour !== null && (!nonneg(hour) || hour >= 24)) || (id !== undefined && (!id || typeof id !== 'string')) || (onlyModel && (typeof provider !== 'string' || !provider || typeof model !== 'string' || !model))) return result;
  const groups = new Map(dates.map(day => [day, newTarget({ day })]));
  for (const [sid, s] of Object.entries(sessions || {})) {
    if (!s || s.unreadable || (id && sid !== id)) continue;
    for (const r of s.rows || []) {
      if (r.status !== 'ready' || r.ts <= 0 || onlyModel && (r.provider !== provider || r.model !== model)) continue;
      const at = dayOf(r.ts, timezone), hh = hourOf(r.ts, timezone), h = Number(hh);
      if (!groups.has(at) || !Number.isInteger(h) || h < 0 || h > 23 || day && at !== day || hour !== undefined && hour !== null && h !== hour) continue;
      addReport(groups.get(at), r); result.hours[h] += totalOf(r); result.detailTotal++;
      if (details) result.recent.push({ ts: r.ts, title: titleAt(s, r.seq), id: sid, sessionId: sid, seq: r.seq, provider: r.provider, model: r.model, input: r.input, output: r.output, cacheRead: r.cacheRead, cacheWrite: r.cacheWrite, reasoning: r.reasoning, total: totalOf(r), hour: hh });
    }
  }
  result.recent.sort((a, b) => b.ts - a.ts || a.sessionId.localeCompare(b.sessionId) || b.seq - a.seq);
  result.recentMore = result.detailTotal > Math.max(0, limit); result.recent = result.recent.slice(0, Math.max(0, limit)); result.days = [...groups.values()];
  return result;
}
