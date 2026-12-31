/* Presentation helpers. Read-only: every number is supplied by the host RPC payload. */
const ICONS = {
  refresh: ['M20 11a8 8 0 0 0-14.6-4.5L3 10', 'M3 4v6h6', 'M4 13a8 8 0 0 0 14.6 4.5L21 14', 'M21 20v-6h-6'],
  download: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 16v4h14v-4'],
  close: ['m6 6 12 12', 'M18 6 6 18'],
  warn: ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', 'M12 9v4', 'M12 17h.01'],
  chart: ['M4 20h16', 'M7 17v-5', 'M12 17V7', 'M17 17v-8'],
  copy: ['M11 9h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z', 'M5 15V6a2 2 0 0 1 2-2h9'],
  zap: ['M13 2 4 14h7l-1 8 9-12h-7l1-8Z'],
  pulse: ['M3 12h4l2-7 4 14 2-7h6'],
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'M3 13l9 5 9-5'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  chat: ['M4 5h16v11H9l-5 4V5Z', 'M8 9h8', 'M8 12h5'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
};
const fill = (tpl, vars) => String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, (_, k) => (vars && k in vars ? vars[k] : ''));
const hitOf = d => { const den = (d?.input || 0) + (d?.cacheRead || 0) + (d?.cacheWrite || 0); return den > 0 ? (d.cacheRead || 0) / den : 0; };
const sumOf = a => (a || []).reduce((n, x) => n + (Number(x) || 0), 0);
function Svg({ name, size = 15 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, (ICONS[name] || []).map(d => h('path', { key: d, d })));
}
/** Compact trend line used inside KPI cards. `max` pins the scale (hit rate: 1). */
function Sparkline({ values, tone = 'input', max = null }) {
  const vals = (values || []).map(v => Number.isFinite(v) ? Math.max(0, v) : 0);
  if (vals.length < 2) return h('span', { className: 'ub-spark is-flat ub-spark-' + tone, 'aria-hidden': true });
  const W = 120, H = 36, top = Math.max(...vals, max || 0, 1e-9), step = W / (vals.length - 1);
  const px = i => i * step, py = v => H - 3 - (v / top) * (H - 8);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ');
  return h('svg', { className: 'ub-spark ub-spark-' + tone, viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': true },
    h('path', { className: 'ub-spark-area', d: `${line} L${W} ${H} L0 ${H} Z` }),
    h('path', { className: 'ub-spark-line', d: line, vectorEffect: 'non-scaling-stroke' }));
}
function Delta({ cur, prev, kind = 'pct' }) {
  if (!(prev > 0) || !Number.isFinite(cur)) return null;
  const diff = kind === 'pp' ? (cur - prev) * 100 : ((cur - prev) / prev) * 100;
  if (!Number.isFinite(diff)) return null;
  const flat = Math.abs(diff) < 0.05;
  const txt = Math.abs(diff) >= 100 && kind === 'pct' ? String(Math.round(Math.abs(diff))) : Math.abs(diff).toFixed(1);
  return h('span', { className: 'ub-delta ' + (flat ? 'is-flat' : diff > 0 ? 'is-up' : 'is-down') }, `${flat ? '→' : diff > 0 ? '↑' : '↓'} ${txt}${kind === 'pp' ? ' pp' : '%'}`);
}
function Kpis({ data, days, t, lang, sum, prev }) {
  const den = (data.input || 0) + (data.cacheRead || 0) + (data.cacheWrite || 0);
  /* KPI numbers follow the active scope; the sparkline keeps the full-range
     series as context even while a day or hour is selected. */
  const scopeDays = Array.isArray(data.scopeDays) && data.scopeDays.length ? [...data.scopeDays].sort((a, b) => String(a.day).localeCompare(String(b.day))) : days;
  const activeCount = Number.isFinite(data.activeDays) ? data.activeDays : scopeDays.filter(d => total(d) > 0).length;
  const avg = activeCount ? sum / activeCount : 0, per = data.records ? sum / data.records : 0, hit = den > 0 ? (data.cacheRead || 0) / den : 0;
  const peak = scopeDays.reduce((best, d) => total(d) > (best ? total(best) : -1) ? d : best, null);
  const pDen = prev ? (prev.input || 0) + (prev.cacheRead || 0) + (prev.cacheWrite || 0) : 0;
  const prevHit = pDen > 0 ? (prev.cacheRead || 0) / pDen : 0;
  const cards = [
    { key: 'avg', icon: 'zap', tone: 'input', label: t.kpiAvg, value: compact(Math.round(avg)), sub: `${n(Math.round(avg))} tokens · ${n(activeCount)} ${t.activeDays}`, spark: days.map(d => total(d)), delta: prev ? h(Delta, { cur: avg, prev: prev.activeDays ? prev.total / prev.activeDays : 0 }) : null },
    { key: 'per', icon: 'pulse', tone: 'cacheWrite', label: t.kpiPerCall, value: compact(Math.round(per)), sub: `${n(data.records || 0)} ${t.reportCount}`, spark: days.map(d => d.records ? total(d) / d.records : 0), delta: prev ? h(Delta, { cur: per, prev: prev.records ? prev.total / prev.records : 0 }) : null },
    { key: 'hit', icon: 'layers', tone: 'cacheRead', label: t.kpiHit, value: den > 0 ? rate(data.cacheRead || 0, den) : '—', sub: t.hitNote, spark: days.map(d => hitOf(d)), max: 1, delta: prev ? h(Delta, { cur: hit, prev: prevHit, kind: 'pp' }) : null },
    { key: 'peak', icon: 'calendar', tone: 'output', label: t.kpiPeak, value: peak ? formatDate(peak.day, lang) : '—', sub: peak ? `${compact(total(peak))} tokens · ${n(peak.records || 0)} ${t.reportCount}` : t.emptyDay, spark: days.map(d => total(d)), delta: null },
  ];
  return h('div', { className: 'ub-kpis' }, cards.map(c => h('div', { key: c.key, className: 'ub-kpi ub-kpi-' + c.key },
    h('div', { className: 'ub-kpi-head' },
      h('span', { className: 'ub-kpi-label' }, h('i', { className: 'ub-kpi-ico ub-kpi-ico-' + c.tone }, h(Svg, { name: c.icon, size: 13 })), c.label),
      c.delta && prev ? h('span', { 'data-tip': `${t.vsPrev} · ${prev.from} — ${prev.to}`, title: `${t.vsPrev} · ${prev.from} — ${prev.to}` }, c.delta) : null),
    h('strong', { className: 'ub-kpi-value' }, c.value),
    h('span', { className: 'ub-kpi-sub' }, c.sub),
    h(Sparkline, { values: c.spark, tone: c.tone, max: c.max || null }))));
}
function Trend({ days, t, onSelect, selected }) {
  const keys = ['input', 'cacheRead', 'cacheWrite', 'output'], width = 840, height = 248, left = 50, right = 16, top = 20, bottom = 34;
  const count = Math.max(1, days.length), plotW = width - left - right, peak = Math.max(1, ...days.map(d => total(d)));
  const magnitude = Math.pow(10, Math.floor(Math.log10(peak))), ceil = magnitude * Math.ceil(peak / magnitude);
  const y = v => top + (height - top - bottom) * (1 - v / ceil);
  /* A handful of days must not stretch one bar across the whole canvas: keep a
     comfortable fixed slot, centre the group and label the bar values. */
  const few = count <= 12;
  const slot = few ? Math.min(84, plotW / count) : plotW / count;
  const origin = few ? left + Math.max(0, (plotW - slot * count) / 2) : left;
  const bw = Math.min(slot * (few ? 0.5 : 0.62), few ? 44 : 64);
  const x = i => origin + slot * i;
  const every = few ? 1 : Math.max(1, Math.ceil(count / (count > 50 ? 7 : 12)));
  const ma = days.map((_, i) => { const s = Math.max(0, i - 6); let acc = 0; for (let j = s; j <= i; j++) acc += total(days[j]); return acc / (i - s + 1); });
  const maLine = ma.map((v, i) => `${i ? 'L' : 'M'}${(x(i) + slot / 2).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return h('div', { className: 'ub-chart-scroll' },
    h('svg', { className: 'ub-chart' + (few ? ' is-compact' : ''), viewBox: `0 0 ${width} ${height}`, style: { minWidth: count > 20 ? Math.max(560, count * 26) + 'px' : '0' }, role: 'group', 'aria-label': `${t.trend} · ${t.widthNote}` },
      h('g', { 'aria-hidden': true, className: 'ub-gridlines' }, [0, 1, 2, 3, 4].map(i => h('g', { key: i }, h('line', { x1: left, x2: width - right, y1: y(i * ceil / 4), y2: y(i * ceil / 4), className: i === 0 ? 'ub-baseline' : '' }), h('text', { x: left - 10, y: y(i * ceil / 4) + 3.5, textAnchor: 'end' }, compact(i * ceil / 4))))),
      days.map((d, i) => {
        let acc = 0; const active = selected === d.day, label = formatDate(d.day, lang), v = total(d);
        return h('g', { key: d.day, className: 'ub-day-bars' + (active ? ' is-active' : ''), tabIndex: 0, role: 'img', 'aria-label': `${label}: ${t.total} ${n(v)}, ${t.records} ${n(d.records)}`, 'aria-pressed': active,
          onClick: () => onSelect(active ? '' : d.day), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(active ? '' : d.day); } } },
          h('title', null, `${label} · ${t.total} ${n(v)} · ${t.records} ${n(d.records)}`),
          h('rect', { className: 'ub-day-hit', x: x(i) + slot * .08, y: top - 8, width: Math.max(4, slot * .84), height: height - top - bottom + 8, rx: 6 }),
          keys.map(k => { const a = acc; acc += d[k] || 0; return h('rect', { key: k, className: 'ub-fill-' + k, x: x(i) + (slot - bw) / 2, y: y(acc), width: bw, height: Math.max(0, y(a) - y(acc)), rx: Math.min(2.5, bw / 4) }); }),
          few && v > 0 ? h('text', { key: 'value', x: x(i) + slot / 2, y: Math.max(11, y(v) - 7), textAnchor: 'middle', className: 'ub-day-value' }, compact(v)) : null,
          i % every === 0 || active ? h('text', { key: 'label', x: x(i) + slot / 2, y: height - 10, textAnchor: 'middle', className: active ? 'ub-day-label-active' : '' }, label) : null);
      }),
      days.length >= 5 && h('g', { className: 'ub-ma', 'aria-hidden': true },
        h('path', { className: 'ub-ma-line', d: maLine, vectorEffect: 'non-scaling-stroke' }),
        h('circle', { className: 'ub-ma-dot', cx: x(days.length - 1) + slot / 2, cy: y(ma[ma.length - 1]), r: 3 }))));
}
function Hours({ data, selected, onSelect, t }) {
  const values = Array.isArray(data) && data.length === 24 ? data : Array(24).fill(0), peak = Math.max(1, ...values);
  if (!values.some(Boolean)) return h('p', { className: 'ub-muted' }, t.nogroup);
  return h('div', { className: 'ub-hours' },
    h('div', { className: 'ub-hours-grid' }, values.map((value, hour) => {
      const on = selected === hour;
      return h('button', { type: 'button', key: hour, className: 'ub-hour' + (value ? '' : ' is-empty') + (on ? ' is-active' : ''), disabled: value === 0, 'aria-pressed': on,
        title: `${pad(hour)}:00 · ${t.total} ${n(value)}`, 'aria-label': `${t.hour} ${pad(hour)}:00, ${t.total} ${n(value)}`, onClick: () => onSelect(on ? null : hour) },
        h('span', { className: 'ub-hour-value' }, compact(value)),
        h('span', { className: 'ub-hour-bar', 'aria-hidden': true }, h('i', { style: { height: value ? Math.max(4, value / peak * 100) + '%' : '0' } })),
        h('span', { className: 'ub-hour-tick' }, hour % 3 === 0 ? pad(hour) : ''));
    })));
}
function Copy({ label, value, note }) {
  const t = dict(), keys = ['input', 'cacheRead', 'cacheWrite', 'output'], sum = total(value);
  const hitDen = (value.input || 0) + (value.cacheRead || 0) + (value.cacheWrite || 0);
  return h('section', { className: 'ub-panel ub-panel-compose', 'aria-label': label },
    h('div', { className: 'ub-panel-head' }, h('div', null, h('h2', { className: 'ub-panel-title' }, label), note && h('p', { className: 'ub-panel-note' }, note))),
    h('div', { className: 'ub-compose', dir: 'ltr', role: 'img', 'aria-label': t.totalCheck }, keys.map(k => h('i', { key: k, className: 'ub-compose-' + k, style: { width: (value[k] || 0) > 0 ? Math.max(0.6, pct(value[k] || 0, sum)) + '%' : '0' }, title: `${t[k]} · ${n(value[k] || 0)}` }))),
    h('div', { className: 'ub-compose-kv' }, keys.map(k => h('div', { key: k }, h('span', null, h('i', { className: 'ub-dot ub-' + k }), t[k]), h('strong', null, n(value[k] || 0))))),
    h('div', { className: 'ub-compose-rates' },
      h('div', { key: 'hit', className: 'ub-rate-card' }, h('span', null, t.hit), h('strong', null, rate(value.cacheRead || 0, hitDen))),
      h('div', { key: 'share', className: 'ub-rate-card' }, h('span', null, t.share), h('strong', null, n(sum)))),
    h('p', { className: 'ub-chart-hint' }, t.hitNote));
}
function daySeq(from, to) {
  const a = Date.parse(String(from) + 'T00:00:00Z'), b = Date.parse(String(to) + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return [];
  const n = Math.round((b - a) / 86400000) + 1;
  if (n < 1 || n > 800) return [];
  return Array.from({ length: n }, (_, i) => new Date(a + i * 86400000).toISOString().slice(0, 10));
}
function monthLabel(day, lang) {
  if (lang === 'zh') return Number(day.slice(5, 7)) + '月';
  return new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(Date.parse(day + 'T00:00:00Z'));
}
function Heatmap({ days, from, to, selected, onSelect, t, lang }) {
  const seq = daySeq(from, to);
  if (!seq.length) return null;
  const map = new Map(days.map(d => [d.day, d])), peak = Math.max(1, ...days.map(d => total(d)));
  const offset = (new Date(seq[0] + 'T00:00:00Z').getUTCDay() + 6) % 7, cols = Math.ceil((offset + seq.length) / 7);
  const cell = cols <= 6 ? 26 : cols <= 12 ? 19 : cols <= 26 ? 14 : 10;
  const level = v => v <= 0 ? 0 : Math.min(4, 1 + Math.floor((v / peak) * 3.999));
  const cells = [], months = []; let lastMonth = '', lastLabel = -9;
  for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) {
    const idx = c * 7 + r - offset;
    if (idx < 0 || idx >= seq.length) { cells.push(h('span', { key: c + ':' + r, className: 'ub-hm-cell is-pad', 'aria-hidden': true })); continue; }
    const d = seq[idx], rec = map.get(d), v = rec ? total(rec) : 0, on = selected === d, label = formatDate(d, lang);
    if (idx === 0 || d.slice(8) === '01') { const m = d.slice(0, 7); if (m !== lastMonth && c - lastLabel >= 3) { lastMonth = m; lastLabel = c; months.push(h('span', { key: m + ':' + c, className: 'ub-hm-month', style: { gridColumn: String(c + 1), gridRow: '1' } }, monthLabel(d, lang))); } }
    cells.push(h('button', { key: d, type: 'button', className: 'ub-hm-cell is-' + level(v) + (on ? ' is-active' : ''), disabled: v <= 0, 'aria-pressed': on, title: `${label} · ${t.total} ${n(v)} · ${t.records} ${n(rec && rec.records || 0)}`, 'aria-label': `${label}: ${t.total} ${n(v)}`, onClick: () => onSelect(on ? '' : d) }));
  }
  const wd = lang === 'zh' ? ['一', '', '三', '', '五', '', ''] : ['Mon', '', 'Wed', '', 'Fri', '', ''];
  return h('div', { className: 'ub-heat-scroll' },
    h('div', { className: 'ub-heat', style: { '--ub-cols': String(cols), '--ub-hm': cell + 'px' } },
      h('div', { className: 'ub-heat-months', 'aria-hidden': true }, months),
      h('div', { className: 'ub-heat-main' },
        h('div', { className: 'ub-heat-days', 'aria-hidden': true }, wd.map((x, i) => h('span', { key: i }, x))),
        h('div', { className: 'ub-heat-grid', role: 'group', 'aria-label': t.calendar }, cells))));
}
function CalendarPanel({ days, from, to, selected, onSelect, t, lang }) {
  const seq = daySeq(from, to), map = new Map(days.map(d => [d.day, d]));
  const totals = seq.map(d => { const r = map.get(d); return r ? total(r) : 0; });
  const active = totals.filter(v => v > 0).length;
  let streak = 0, run = 0; for (const v of totals) { run = v > 0 ? run + 1 : 0; if (run > streak) streak = run; }
  const weekday = new Array(7).fill(0);
  seq.forEach((d, i) => { weekday[(new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7] += totals[i]; });
  const busiest = weekday.reduce((b, v, i) => v > weekday[b] ? i : b, 0), weekSum = sumOf(weekday);
  const names = lang === 'zh' ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return h('section', { className: 'ub-panel ub-panel-calendar', 'aria-label': t.calendar },
    h('div', { className: 'ub-panel-head' },
      h('div', null, h('h2', { className: 'ub-panel-title' }, t.calendar), h('p', { className: 'ub-panel-note' }, t.calendarNote)),
      h('div', { className: 'ub-heat-legend', 'aria-hidden': true }, h('span', null, t.hmLess), [0, 1, 2, 3, 4].map(l => h('i', { key: l, className: 'ub-hm-cell is-' + l })), h('span', null, t.hmMore))),
    h('div', { className: 'ub-calendar-body' },
      h(Heatmap, { days, from, to, selected, onSelect, t, lang }),
      seq.length ? h('div', { className: 'ub-cstats' },
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatActive), h('strong', null, `${n(active)} / ${n(seq.length)}`), h('small', null, rate(active, seq.length))),
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatStreak), h('strong', null, `${n(streak)} ${t.streakUnit}`), h('small', null, rate(streak, seq.length))),
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatWeekday), h('strong', null, weekSum > 0 ? names[busiest] : '—'), h('small', null, weekSum > 0 ? rate(weekday[busiest], weekSum) : ''))) : null));
}
function Insights({ data, days, t, lang, sum }) {
  const hours = Array.isArray(data.hours) ? data.hours : [], hourSum = sumOf(hours);
  let peakHour = -1, peakVal = 0; hours.forEach((v, i) => { if ((v || 0) > peakVal) { peakVal = v || 0; peakHour = i; } });
  const den = (data.input || 0) + (data.cacheRead || 0) + (data.cacheWrite || 0), hit = den > 0 ? (data.cacheRead || 0) / den : 0;
  const models = data.models || [], sessions = data.sessions || [], topModel = models[0], topSession = sessions[0];
  const cards = [];
  if (den > 0) cards.push({ key: 'cache', icon: 'zap', tone: 'cacheRead', label: t.insightCache, value: rate(data.cacheRead || 0, den), desc: fill(t.insightCacheBody, { p: (Math.round(hit * 1000) / 10).toFixed(1) }) });
  if (peakHour >= 0 && peakVal > 0) cards.push({ key: 'hour', icon: 'clock', tone: 'input', label: t.insightHour, value: `${pad(peakHour)}:00–${pad((peakHour + 1) % 24)}:00`, desc: fill(t.insightHourBody, { v: compact(peakVal), p: rate(peakVal, hourSum) }) });
  if (topModel) cards.push({ key: 'model', icon: 'layers', tone: 'cacheWrite', label: t.insightModel, value: topModel.model, isText: true, desc: fill(t.insightModelBody, { provider: topModel.provider, p: rate(topModel.total, sum), n: n(topModel.records) }) });
  if (topSession) cards.push({ key: 'session', icon: 'chat', tone: 'output', label: t.insightSession, value: topSession.title, isText: true, desc: fill(t.insightSessionBody, { p: rate(topSession.total, sum), n: n(topSession.total), r: n(topSession.records) }) });
  if (!cards.length) return null;
  return h('section', { className: 'ub-panel ub-panel-insights', 'aria-label': t.insights },
    h('div', { className: 'ub-panel-head' }, h('div', null, h('h2', { className: 'ub-panel-title' }, t.insights), h('p', { className: 'ub-panel-note' }, t.insightsNote))),
    h('div', { className: 'ub-insights' }, cards.map(c => h('div', { key: c.key, className: 'ub-insight ub-insight-' + c.key },
      h('span', { className: 'ub-insight-ico ub-tone-' + c.tone }, h(Svg, { name: c.icon, size: 15 })),
      h('div', { className: 'ub-insight-body' },
        h('span', { className: 'ub-insight-label' }, c.label),
        h('strong', { className: 'ub-insight-value' + (c.isText ? ' is-text' : ''), title: String(c.value) }, c.value),
        h('p', { className: 'ub-insight-desc' }, c.desc))))));
}
function View({ view, filter, control, setControl, sum, ready, busy, syncing, issues, selectedModels, selectedSessions, noFilters, onRange:applyDates, retargetPreset: pickPreset, handleView: refresh, exportDetail: exportCsv, copySummary, flash, setNotice, patch, fetchFilter, options, lang }) {
  /* `t` arrives from the runtime as a translate function; the view builds its
     own dictionary binding for the `t.key` labels. */
  setLang(lang); const t=dict();
  const days=[...(view?.days||[])].sort((a,b)=>String(a.day).localeCompare(String(b.day)));
  const model=filter.model ? filter.model.split('\u001F') : [], value = view?.ready ? view : null;
  const data = value || {records:0,input:0,output:0,cacheRead:0,cacheWrite:0,verdicts:{}};
  const hasData=Boolean(value && (sum>0 || days.some(d=>total(d)>0))), quality=data.verdicts||{}, sessionInfo=selectedSessions.find(s=>s.id===filter.session);
  const qualityNames={missing:t.missing,malformed:t.malformed,overflow:t.overflow,conflict:t.conflict,unreadable:t.unreadable,invalidTime:t.invalidTime};
  const prev=data.previous&&data.previous.total>0?data.previous:null, comparable=Boolean(value&&prev&&!filter.day&&filter.hour===null);
  const rangeFrom=value?.range?.from||filter.from, rangeTo=value?.range?.to||filter.to;
  /* The trend keeps a continuous calendar axis for short ranges, so a quiet
     stretch reads as zero days rather than collapsing into one fat bar. */
  const spanDays=daySeq(rangeFrom,rangeTo);
  const trendDays=spanDays.length&&spanDays.length<=120&&spanDays.length>days.length
    ? (()=>{const m=new Map(days.map(d=>[d.day,d]));return spanDays.map(d=>m.get(d)||{day:d,total:0,records:0,input:0,output:0,cacheRead:0,cacheWrite:0});})()
    : days;
  return h('div',{className:'ub-page'}, h('div',{className:'ub-container'},
    h('header',{className:'ub-head'},
      h('div',{className:'ub-hero'},h('span',{className:'ub-eyebrow'},'DSH / USAGE'),h('h1',null,t.heading),h('p',{className:'ub-subtitle'},t.subtitle)),
      h('div',{className:'ub-actions'},
        h('button',{className:'ub-btn',type:'button',disabled:busy||syncing,title:`${t.refreshHint} (R)`,onClick:()=>refresh(filter)},h(Svg,{name:'refresh'}),t.refresh),
        h('button',{className:'ub-btn',type:'button',disabled:busy||!value,title:`${t.copyHint} (C)`,onClick:copySummary},h(Svg,{name:'copy'}),t.copy),
        h('button',{className:'ub-btn',type:'button',disabled:busy||!data.recent?.length,title:`${t.exportHint} (E)`,onClick:exportCsv},h(Svg,{name:'download'}),t.export))),
    h('div',{className:'ub-toolbar'},
      h('div',{className:'ub-date'},h('span',{className:'ub-fieldname'},t.range),['7','30','90','all'].map((d,i)=>{const label=d==='all'?t.all:t['preset'+d];return h('button',{key:d,type:'button',className:'ub-preset',title:`${label} (${i+1})`,disabled:busy,'aria-pressed':!filter.day&&(d==='all'?filter.all:filter.from===date(today(),-(Number(d)-1))&&filter.to===today()),onClick:()=>pickPreset(d)},label);})),
      h('div',{className:'ub-date-fields'},h('label',{className:'ub-date-field'},h('span',null,t.from),h('input',{type:'date',value:control.from,onChange:e=>setControl(v=>({...v,from:e.target.value}))})),h('span',{'aria-hidden':true},'—'),h('label',{className:'ub-date-field'},h('span',null,t.to),h('input',{type:'date',value:control.to,onChange:e=>setControl(v=>({...v,to:e.target.value}))})),h('button',{type:'button',className:'ub-btn primary',onClick:applyDates,disabled:busy||!control.from||!control.to||control.from>control.to},t.apply))),
    h('div',{className:'ub-status','role':'status','aria-live':'polite'},h('span',{className:'ub-status-live'},(busy||syncing||issues)&&h('i',{className:'ub-status-dot'+(issues&&!busy&&!syncing?' is-error':' is-busy')}),busy||syncing?t.verifying:issues?t.error:t.ready,value?.checked!=null&&` · ${n(value.checked||0)} ${t.count}`),h('span',{className:'ub-status-meta'},options?.snap||`${filter.from} — ${filter.to}`)),
    (busy||syncing)&&h('div',{className:'ub-progress','aria-label':t.verifying,role:'progressbar','aria-valuemin':0,'aria-valuemax':1,'aria-valuenow':1},h('i',{style:{width:'100%'}})),
    issues&&h('div',{className:'ub-notice',role:'alert'},h('span',null,h(Svg,{name:'warn',size:14}),h('span',null,issues)),h('button',{type:'button',className:'ub-btn quiet',onClick:()=>setNotice(''),'aria-label':t.dismiss},h(Svg,{name:'close',size:13}))),
    h('section',{className:'ub-overview','aria-label':noFilters?t.total:t.scope},
      h('div',{className:'ub-overview-lead'},
        h('div',{className:'ub-overview-top'},h('span',{className:'ub-overview-label'},noFilters?t.total:t.scope),comparable&&h('span',{className:'ub-overview-delta',title:`${t.vsPrev} · ${prev.from} — ${prev.to} · ${n(prev.total)} tokens`},h(Delta,{cur:sum,prev:prev.total}),h('small',null,t.vsPrev))),
        h('strong',{className:'ub-overview-value'+(value?'':' is-placeholder')},!value&&!issues?'—':compact(sum)),
        h('span',null,n(sum),' ',t.tokens),
        h('span',null,`${n(data.records||0)} ${t.reportCount} · ${n(selectedSessions.length)} ${t.count}`)),
      h('div',{className:'ub-metrics'},['input','cacheRead','cacheWrite','output'].map(k=>h('div',{key:k,className:'ub-metric ub-metric-'+k},h('span',{className:'ub-metric-label'},h('i',{className:'ub-dot ub-'+k}),t[k]),h('strong',null,n(data[k]||0)),h('span',{className:'ub-metric-track','aria-hidden':true},h('i',{className:'ub-track ub-'+k,style:{width:data[k]?Math.max(2,Math.min(100,pct(data[k]||0,sum)))+'%':'0'}})),h('small',null,rate(data[k],sum),' · ',compact(data[k]||0)))))),
    h('div',{className:'ub-scope'},h('span',null,noFilters?`${t.allModels} · ${t.allSessions}`:[model.length&&model.join(' / '),sessionInfo?.title,filter.day,filter.hour!==null&&pad(filter.hour)+':00'].filter(Boolean).join(' · ')),h('div',{className:'ub-scope-end'},h('span',null,`${filter.day||rangeFrom} — ${filter.day||rangeTo}`),!noFilters&&h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({model:'',session:'',day:'',hour:null})},t.exclusive))),
    busy&&!value?h('div',{className:'ub-loading','aria-label':t.loading},h('div',{className:'ub-skeleton ub-skeleton-overview'},h('i'),h('i'),h('i')),h('div',{className:'ub-skeleton ub-skeleton-panel'},h('i'),h('i'),h('i'),h('i')),h('div',{className:'ub-loading-row'},h('i'),h('span',null,t.loading))):value&&h(React.Fragment,null,
      hasData&&h(Kpis,{data,days:trendDays,t,lang,sum,prev:comparable?prev:null}),
      h('section',{className:'ub-panel ub-panel-trend','aria-label':t.trend},
        h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.trend),h('p',{className:'ub-panel-note'},t.widthNote)),h('div',{className:'ub-legend'},['input','cacheRead','cacheWrite','output'].map(k=>h('span',{key:k},h('i',{className:'ub-dot ub-'+k}),t[k])),days.length>=5&&h('span',{className:'ub-legend-ma'},h('i',{className:'ub-ma-key','aria-hidden':true}),t.ma))),
        !hasData?h('div',{className:'ub-empty'},h('span',{className:'ub-empty-icon'},h(Svg,{name:'chart',size:22})),h('strong',null,t.empty),h('p',null,t.emptyHint)):h(Trend,{days:trendDays,t,onSelect:d=>patch({day:d,hour:null}),selected:filter.day}),
        h('p',{className:'ub-chart-hint'},filter.day?`${filter.day} · ${t.selectedDay}`:t.chartHint)),
      h('div',{className:'ub-comparison'},
        h(Copy,{label:t.compose,value:data,note:t.outputNote}),
        h('section',{className:'ub-panel ub-panel-hours','aria-label':t.hour},
          h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.hour),h('p',{className:'ub-panel-note'},t.hourNote)),filter.hour!==null&&h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({hour:null})},t.clearHour)),
          h(Hours,{data:data.hours||Array(24).fill(0),selected:filter.hour,onSelect:hour=>patch({day:filter.day,hour:filter.hour===hour?null:hour}),t}))),
      hasData&&h('div',{className:'ub-duo'},
        h(CalendarPanel,{days,from:rangeFrom,to:rangeTo,selected:filter.day,onSelect:d=>patch({day:d,hour:null}),t,lang}),
        h(Insights,{data,days,t,lang,sum})),
      h('div',{className:'ub-split'},
        h('section',{className:'ub-panel ub-panel-models','aria-label':t.models},h('h2',{className:'ub-panel-title'},t.models),!selectedModels.length?h('p',{className:'ub-muted ub-pad'},t.nogroup):h('div',{className:'ub-model-list'},selectedModels.map(m=>{const key=m.provider+'\u001F'+m.model, chosen=filter.model===key;return h('button',{key,type:'button',className:'ub-model'+(chosen?' selected':''),'aria-pressed':chosen,disabled:busy,title:`${m.provider} / ${m.model}`,onClick:()=>patch({model:chosen?'':key})},h('span',{className:'ub-model-name'},m.model,h('small',null,m.provider)),h('span',{className:'ub-model-bar','aria-hidden':true},h('i',{style:{width:Math.max(1,pct(m.total,sum))+'%'}})),h('span',{className:'ub-model-value'},n(m.total),h('small',null,rate(m.total,sum))));}))),
        h('section',{className:'ub-panel ub-panel-sessions','aria-label':t.sessions},h('h2',{className:'ub-panel-title'},t.sessions),!selectedSessions.length?h('p',{className:'ub-muted ub-pad'},t.nogroup):h('div',{className:'ub-session-list'},selectedSessions.map(s=>h('button',{key:s.id,type:'button',className:'ub-session'+(filter.session===s.id?' selected':''),disabled:busy,'aria-pressed':filter.session===s.id,onClick:()=>patch({session:filter.session===s.id?'':s.id})},h('span',{className:'ub-session-name'},s.title,h('small',null,`${s.provider} / ${s.model} · ${n(s.records)} ${t.reportCount}`)),h('span',{className:'ub-session-value'},n(s.total),h('small',null,rate(s.total,sum)))))))),
      h('section',{className:'ub-panel ub-panel-detail','aria-label':t.detail},h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.detail),h('p',{className:'ub-panel-note'},t.detailNote)),h('button',{type:'button',className:'ub-btn',onClick:exportCsv,disabled:busy||!data.recent?.length},h(Svg,{name:'download',size:13}),t.exportDetail)),
        h('div',{className:'ub-table-scroll'},h('table',{className:'ub-table'},h('thead',null,h('tr',null,[t.time,t.session,t.model,t.input,t.cacheRead,t.cacheWrite,t.output,t.tokens].map((label,i)=>h('th',{key:String(i),scope:'col',className:i>=3?'num':''},label)))),h('tbody',null,data.recent?.map(r=>h('tr',{key:r.sessionId+'|'+r.seq},h('td',{className:'ub-time-cell'},formatStamp(r.ts,data.timezone,lang)),h('td',{className:'ub-row-session'},h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({session:r.sessionId}),title:t.filterCount},r.title)),h('td',null,r.model,h('small',{className:'ub-provider'},r.provider)),[r.input,r.cacheRead,r.cacheWrite,r.output].map((v,j)=>h('td',{key:j,className:'num'},n(v))),h('td',{key:'t',className:'num ub-strong'},n(total(r)))))))),
        !data.recent?.length&&h('p',{className:'ub-muted ub-pad'},busy?t.loading:t.noMore),
        h('div',{className:'ub-detail-foot'},h('span',null,`${n(data.recent?.length||0)} / ${n(data.detailTotal||0)} ${t.reportCount}`),data.recentNext?h('button',{type:'button',className:'ub-btn',onClick:()=>fetchFilter({},true),disabled:busy},t.more):data.recent?.length?h('span',null,t.end):null)),
      h('section',{className:'ub-panel ub-panel-quality ub-quality','aria-label':t.quality},h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.quality),h('p',{className:'ub-panel-note'},t.totalCheck)),h('span',{className:'ub-muted'},t.sourceNote)),h('div',{className:'ub-quality-cards'},Object.entries(quality).filter(([k,v])=>k in qualityNames&&v>0).map(([k,v])=>h('div',{key:k,className:'ub-q ub-q-'+k},h('span',null,h('i',{className:'ub-q-dot'}),qualityNames[k]),h('strong',null,n(v)))),Object.entries(quality).every(([k,v])=>!(k in qualityNames)||v===0)&&h('p',{className:'ub-muted'},t.qualityZero)))),
    h('footer',{className:'ub-footer'},
      h('span',null,`${t.timezoneLabel} · ${data.timezone || tz()}`),
      h('span',{className:'ub-footer-sep','aria-hidden':true}),
      h('span',null,t.privacy),
      h('span',{className:'ub-footer-sep','aria-hidden':true}),
      h('span',{className:'ub-footer-keys'},t.shortcutsHint))),
    flash&&h('div',{className:'ub-toast',role:'status','aria-live':'polite'},flash));
}
