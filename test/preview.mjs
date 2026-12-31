/* Render the real view component to static HTML so the stylesheet can be
   reviewed outside the host. Usage: node test/preview.mjs [zh|en]
   Writes test/preview-<lang>.html (light) and test/preview-<lang>-dark.html. */
import { readFileSync, writeFileSync } from 'node:fs';
import { run } from './bootstrap.mjs';

const dir = new URL('../', import.meta.url);
const css = readFileSync(new URL('style.css', dir), 'utf8');
const lang = process.argv[2] === 'en' ? 'en' : 'zh';

const pad = n => String(n).padStart(2, '0');
const day = (start, offset) => new Date(Date.parse(start + 'T12:00:00Z') + offset * 86400000).toISOString().slice(0, 10);

function sample() {
  const from = '2026-12-01', to = '2026-12-30';
  /* Fully synthetic sample data — no real session id, title, provider or model. */
  const sessions = [
    ['session-7c1e9a20', '重构用量聚合模块', 'deepseek', 'deepseek-chat'],
    ['session-2f8b4d61', '排查时区与夏令时边界', 'deepseek', 'deepseek-reasoner'],
    ['session-9a3e5c17', '调整趋势图配色与布局', 'moonshot', 'kimi-k2'],
    ['session-4d6f81b3', '整理插件文档与示例', 'moonshot', 'kimi-k2'],
  ];
  const days = [];
  for (let i = 0; i < 30; i++) {
    const wave = 1 + 0.35 * Math.sin(i / 2.6) + 0.22 * Math.cos(i / 1.3);
    const spike = i % 7 === 4 ? 1.7 : i % 7 === 6 ? 0.35 : 1;
    const total = Math.round(2_400_000 * wave * spike);
    const input = Math.round(total * 0.09), output = Math.round(total * 0.035), cacheWrite = Math.round(total * 0.11);
    const cacheRead = total - input - output - cacheWrite;
    days.push({ day: day(from, i), total, records: Math.round(18 + 14 * wave * spike), input, output, cacheRead, cacheWrite });
  }
  const sum = k => days.reduce((n, d) => n + d[k], 0);
  const total = sum('total');
  const hours = Array.from({ length: 24 }, (_, h) => {
    const base = h >= 9 && h <= 11 ? 0.9 : h >= 14 && h <= 17 ? 1 : h >= 19 && h <= 22 ? 0.55 : 0.08;
    return Math.round(total * base * 0.045 * (1 + 0.2 * Math.sin(h)));
  });
  const models = [
    { provider: 'deepseek', model: 'deepseek-chat', total: Math.round(total * 0.58), records: 512 },
    { provider: 'deepseek', model: 'deepseek-reasoner', total: Math.round(total * 0.29), records: 364 },
    { provider: 'moonshot', model: 'kimi-k2', total: Math.round(total * 0.13), records: 201 },
  ];
  const sessionRows = sessions.map(([id, title, provider, model], i) => ({
    id, title, provider, model, total: [Math.round(total * 0.46), Math.round(total * 0.33), Math.round(total * 0.15), Math.round(total * 0.06)][i],
    records: [486, 318, 148, 125][i],
  }));
  const recent = Array.from({ length: 18 }, (_, i) => {
    const s = sessionRows[i % sessionRows.length];
    const inp = 8000 + i * 730, out = 1200 + i * 140, cw = 22000 + i * 1600, cr = 90000 + i * 8200;
    return {
      ts: Date.parse('2026-12-30T02:50:00Z') - i * 1260000, sessionId: s.id, seq: 716 - i,
      title: s.title, provider: s.provider, model: s.model, input: inp, output: out, cacheRead: cr, cacheWrite: cw,
      total: inp + out + cr + cw,
    };
  });
  return {
    ok: true, ready: true, version: 11, timezone: 'Asia/Shanghai', today: to, from, to, status: 'ready', error: null,
    scannedAt: Date.parse('2026-12-30T11:12:37+08:00'), scanning: false, matched: 4, checked: 1083, records: 1083,
    input: sum('input'), output: sum('output'), cacheRead: sum('cacheRead'), cacheWrite: sum('cacheWrite'), total,
    days, hours, models, sessions: sessionRows, recent,
    detailTotal: 1083, recentNext: 'cursor-2', verdicts: { malformed: 2, conflict: 1, missing: 0, overflow: 0 },
    selectedDay: null, latestDay: to, detailed: true, dates: { min: from, max: to },
    range: { from, to, day: null, hour: null, id: null, provider: null, model: null },
    previous: {
      from: '2026-11-01', to: '2026-11-30', activeDays: 26, records: 952,
      input: Math.round(sum('input') * 0.8), output: Math.round(sum('output') * 0.85),
      cacheRead: Math.round(sum('cacheRead') * 0.83), cacheWrite: Math.round(sum('cacheWrite') * 0.8),
      total: Math.round(total * 0.82),
    },
  };
}

const ATTRS = {
  className: 'class', strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin',
  textAnchor: 'text-anchor', tabIndex: 'tabindex', viewBox: 'viewBox', ariaPressed: 'aria-pressed',
  vectorEffect: 'vector-effect', preserveAspectRatio: 'preserveAspectRatio',
};
const SKIP = /^(on[A-Z]|key$|ref$|children$)/;
const VOID = new Set(['input', 'br', 'hr', 'img', 'meta', 'link']);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const style = s => Object.entries(s).map(([k, v]) => `${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}:${v}`).join(';');

function html(node) {
  if (node == null || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return esc(node);
  if (Array.isArray(node)) return node.map(html).join('');
  if (typeof node !== 'object') return '';
  const { k, p, c } = node;
  if (k === 'Fragment') return html(c);
  if (typeof k === 'function') return html(k(p || {}));
  const attrs = Object.entries(p || {}).filter(([name]) => !SKIP.test(name)).map(([name, v]) => {
    if (name === 'style') return ` style="${esc(style(v))}"`;
    if (name.startsWith('aria-') || name.startsWith('data-')) return v == null ? '' : ` ${name}="${esc(String(v))}"`;
    if (v == null || v === false) return '';
    const a = ATTRS[name] || name;
    if (v === true) return ` ${a}`;
    return ` ${a}="${esc(v)}"`;
  }).join('');
  if (VOID.has(k)) return `<${k}${attrs}>`;
  return `<${k}${attrs}>${html(c)}</${k}>`;
}

const LIGHT = `
:root {
  --dsw-static-deepseek-50: rgb(237,243,254); --dsw-static-deepseek-100: rgb(228,237,253);
  --dsw-static-deepseek-200: rgb(211,226,255); --dsw-static-deepseek-400: rgb(122,170,255);
  --dsw-static-deepseek-450: rgb(86,134,254); --dsw-static-deepseek-500: rgb(65,118,230);
  --dsw-static-blue-300: rgb(147,197,253); --dsw-static-blue-500: rgb(59,130,246);
  --dsw-static-green-100: rgb(230,250,237); --dsw-static-green-400: rgb(78,209,126); --dsw-static-green-500: rgb(34,197,94);
  --dsw-static-violet-400: rgb(167,139,250); --dsw-static-violet-600: rgb(124,58,237);
  --dsw-static-amber-100: rgb(254,245,231); --dsw-static-amber-500: rgb(245,158,11);
  --dsw-static-red-100: rgb(254,226,226); --dsw-static-red-500: rgb(239,68,68); --dsw-static-red-600: rgb(236,19,19);
  --dsw-alias-bg-base: rgb(255,255,255);
  --dsw-alias-bg-layer-1: rgb(255,255,255); --dsw-alias-bg-layer-2: rgb(255,255,255); --dsw-alias-bg-layer-3: rgb(255,255,255);
  --dsw-alias-label-primary: rgb(15,17,21); --dsw-alias-label-secondary: rgb(97,102,107); --dsw-alias-label-tertiary: rgb(129,133,140);
  --dsw-alias-label-on-color: rgb(255,255,255);
  --dsw-alias-border-l1: rgba(0,0,0,0.06); --dsw-alias-border-l2: rgba(0,0,0,0.10); --dsw-alias-border-l3: rgba(0,0,0,0.14);
  --dsw-alias-brand-primary: rgb(15,17,21);
  --dsw-alias-state-success-primary: rgb(34,197,94); --dsw-alias-state-success-secondary: rgb(78,209,126); --dsw-alias-state-success-tertiary: rgb(230,250,237);
  --dsw-alias-state-warn-primary: rgb(245,158,11); --dsw-alias-state-warn-secondary: rgb(247,173,49); --dsw-alias-state-warn-tertiary: rgb(254,245,231);
  --dsw-alias-state-error-primary: rgb(236,19,19); --dsw-alias-state-error-secondary: rgb(242,90,90);
  --dsw-alias-link: rgb(65,118,230);
}`;

const DARK = `
:root {
  --dsw-static-deepseek-50: rgb(237,243,254); --dsw-static-deepseek-100: rgb(228,237,253);
  --dsw-static-deepseek-200: rgb(211,226,255); --dsw-static-deepseek-400: rgb(122,170,255);
  --dsw-static-deepseek-450: rgb(86,134,254); --dsw-static-deepseek-500: rgb(65,118,230);
  --dsw-static-blue-300: rgb(147,197,253); --dsw-static-blue-500: rgb(59,130,246);
  --dsw-static-green-100: rgb(230,250,237); --dsw-static-green-400: rgb(78,209,126); --dsw-static-green-500: rgb(34,197,94);
  --dsw-static-violet-400: rgb(167,139,250); --dsw-static-violet-600: rgb(124,58,237);
  --dsw-static-amber-100: rgb(254,245,231); --dsw-static-amber-500: rgb(245,158,11);
  --dsw-static-red-100: rgb(254,226,226); --dsw-static-red-500: rgb(239,68,68); --dsw-static-red-600: rgb(236,19,19);
  --dsw-alias-bg-base: rgb(21,21,23);
  --dsw-alias-bg-layer-1: rgb(35,35,36); --dsw-alias-bg-layer-2: rgb(44,44,46); --dsw-alias-bg-layer-3: rgb(53,54,56);
  --dsw-alias-label-primary: rgb(249,250,251); --dsw-alias-label-secondary: rgb(173,178,184); --dsw-alias-label-tertiary: rgb(151,157,166);
  --dsw-alias-label-on-color: rgb(255,255,255);
  --dsw-alias-border-l1: rgba(255,255,255,0.06); --dsw-alias-border-l2: rgba(255,255,255,0.12); --dsw-alias-border-l3: rgba(255,255,255,0.16);
  --dsw-alias-brand-primary: rgb(249,250,251);
  --dsw-alias-state-success-primary: rgb(34,197,94); --dsw-alias-state-success-secondary: rgb(78,209,126); --dsw-alias-state-success-tertiary: rgb(35,60,44);
  --dsw-alias-state-warn-primary: rgb(245,158,11); --dsw-alias-state-warn-secondary: rgb(247,173,49); --dsw-alias-state-warn-tertiary: rgb(39,36,31);
  --dsw-alias-state-error-primary: rgb(236,19,19); --dsw-alias-state-error-secondary: rgb(242,90,90);
  --dsw-alias-link: rgb(86,134,254);
}`;

function page(root, theme) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Usage board preview (${lang}, ${theme})</title>
<style>${theme === 'dark' ? DARK : LIGHT}</style>
<style>${css.replaceAll('</style', '<\\/style')}</style>
<style>
  html, body { margin: 0; height: 100%; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
    font-family: "Segoe UI", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 13px; -webkit-font-smoothing: antialiased; }
  #app { height: 100%; }
</style>
</head>
<body${theme === 'dark' ? ' data-ds-dark-theme' : ''}>
<div id="app">${root}</div>
</body>
</html>`;
}

const view = sample();
const from = view.from, to = view.to;
const filter = { from, to, day: '', hour: null, model: '', session: '', more: false };
const control = { from, to };
const emptyFilter = { from: '2026-11-01', to: '2026-11-30', day: '', hour: null, model: '', session: '', more: false };
const emptyView = {
  ready: true, timezone: 'Asia/Shanghai', from: '2026-11-01', to: '2026-11-30', today: '2026-11-30', status: 'ready', error: null,
  scannedAt: Date.UTC(2026, 11, 30, 3, 12), scanning: false, matched: 0, checked: 0,
  records: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0, days: [], hours: Array(24).fill(0), models: [], sessions: [],
  recent: [], detailTotal: 0, recentNext: null, verdicts: {}, selectedDay: null, latestDay: null, detailed: true, dates: { min: null, max: null },
};
/* Seven-day range with two active days: the compact trend layout. */
const shortRange = { from: '2026-12-24', to: '2026-12-30' };
const shortView = {
  ...view, from: shortRange.from, to: shortRange.to, today: shortRange.to, activeDays: 2, previous: null,
  range: { ...view.range, ...shortRange },
  days: view.days.filter(d => d.day >= '2026-12-29'),
};
const cases = [
  ['', 'light', view, filter, false, ''],
  ['-short', 'light', shortView, { ...filter, ...shortRange }, false, '', '', shortRange],
  ['-dark', 'dark', view, filter, false, ''],
  ['-selected', 'light', view, { from, to, day: '2026-12-19', hour: 15, model: 'deepseek\u001Fdeepseek-chat', session: 'session-7c1e9a20', more: false }, false, ''],
  ['-notice', 'light', view, filter, false, 'Host has not loaded this plugin yet — fully quit and restart DeepSeek Harness (transport failure for /usage-board/attach: HTTP 405)'],
  ['-empty', 'light', emptyView, emptyFilter, false, ''],
  ['-loading', 'light', null, filter, true, ''],
  ['-copied', 'light', view, filter, false, '', lang === 'zh' ? '已复制' : 'Copied'],
];
for (const [suffix, theme, payload, f, busy, notice, flash = '', ctl = control] of cases) {
  const harness = await run(lang, from, to);
  harness.inject([payload, notice, busy, f, ctl, flash]);
  const element = harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  const tree = element.k(element.p);
  const file = new URL(`preview-${lang}${suffix}.html`, import.meta.url);
  writeFileSync(file, page(html(tree), theme));
  console.log('wrote', file.pathname);
}
