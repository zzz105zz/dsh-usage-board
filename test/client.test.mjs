/* Renders the generated browser module against a headless React stub. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from './bootstrap.mjs';

const view = {
  ready: true, timezone: 'UTC', from: '2026-06-01', to: '2026-06-30', today: '2026-06-30',
  status: 'ready', error: null, scannedAt: 1782383400000, scanning: false, matched: 1, checked: 1,
  records: 3, input: 30, output: 10, cacheRead: 20, cacheWrite: 5, total: 65,
  days: [
    { day: '2026-06-25', total: 65, records: 3, input: 30, output: 10, cacheRead: 20, cacheWrite: 5 },
    ...['2026-06-26', '2026-06-27', '2026-06-28', '2026-06-29'].map(day => ({ day, total: 0, records: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })),
  ],
  hours: Array.from({ length: 24 }, (_, h) => h === 10 ? 65 : 0),
  models: [{ provider: 'p', model: 'm', total: 65, records: 3 }],
  sessions: [{ id: 's1', title: 'T', provider: 'p', model: 'm', total: 65, records: 3 }],
  recent: [{ ts: 1782383400000, sessionId: 's1', seq: 1, title: 'T', provider: 'p', model: 'm', input: 10, output: 3, cacheRead: 8, cacheWrite: 2, total: 23 }],
  detailTotal: 1, recentNext: null, verdicts: { malformed: 1 }, selectedDay: null, latestDay: '2026-06-25',
  previous: { from: '2026-05-02', to: '2026-05-31', activeDays: 6, records: 5, total: 40, input: 20, output: 8, cacheRead: 10, cacheWrite: 2 },
  activeDays: 1, scopeDays: null,
  range: { from: '2026-06-01', to: '2026-06-30', day: null, hour: null, id: null, provider: null, model: null },
  detailed: true, dates: { min: '2026-06-25', max: '2026-06-25' },
};

/** Recursively evaluate function components; collect class names and text nodes. */
function walk(node, acc) {
  if (Array.isArray(node)) { node.forEach(x => walk(x, acc)); return acc; }
  if (node && typeof node === 'object' && typeof node.k === 'function') return walk(node.k(node.p), acc);
  if (!node || typeof node !== 'object') { if (typeof node === 'string') acc.text.push(node); return acc; }
  if (!node.k) return acc;
  acc.nodes++;
  if (node.p?.className) acc.classes.push(String(node.p.className));
  if (node.p?.title != null) acc.titles.push(String(node.p.title));
  if (Array.isArray(node.c)) node.c.forEach(x => walk(x, acc)); else walk(node.c, acc);
  return acc;
}

function render(harness, lang, states) {
  if (states) harness.inject(states);
  const element = harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  /* Use the production props verbatim: overriding `t` with a dictionary would
     hide the runtime's translate-function contract. */
  return walk(element.k(element.p), { nodes: 0, classes: [], text: [], titles: [] });
}

for (const lang of ['zh', 'en']) {
  test(`generated client renders the ${lang} board`, async () => {
    const harness = await run(lang, '2026-06-01', '2026-06-30');
    assert.equal(typeof harness.getView(), 'function');
    assert.ok(Object.keys(harness.locale).length > 90);
    const loading = render(harness, lang, null);
    assert.ok(loading.nodes > 10);
    assert.ok(loading.classes.includes('ub-page'));

    const states = [view, '', false,
      { from: '2026-06-01', to: '2026-06-30', day: '', hour: null, model: '', session: '', more: false },
      { from: '2026-06-01', to: '2026-06-30' }];
    const tree = render(harness, lang, states);
    const classes = new Set(tree.classes.flatMap(c => c.split(/\s+/)));
    for (const name of ['ub-page', 'ub-chart', 'ub-hours', 'ub-compose', 'ub-table', 'ub-footer', 'ub-quality'])
      assert.ok(classes.has(name), `missing ${name}`);
    /* Structure the stylesheet hangs its richer pieces on. */
    for (const name of ['ub-hours-grid', 'ub-hour', 'ub-day-hit', 'ub-metric-track', 'ub-rate-card', 'ub-day-bars'])
      assert.ok(classes.has(name), `missing ${name}`);
    /* Added in the open-source pass: KPI cards with sparklines, moving average,
       activity calendar, insights and a previous-period delta. */
    for (const name of ['ub-kpis', 'ub-kpi', 'ub-spark', 'ub-spark-line', 'ub-ma-line', 'ub-heat-grid', 'ub-hm-cell', 'ub-hm-month', 'ub-insights', 'ub-insight', 'ub-delta'])
      assert.ok(classes.has(name), `missing ${name}`);
    assert.ok(tree.nodes > 400);
    assert.ok(tree.text.includes(harness.locale.heading));
    assert.ok(tree.text.some(s => s.includes(harness.locale.timezoneLabel)));
    assert.ok(tree.text.some(s => s.includes(harness.locale.privacy)));
    assert.deepEqual(tree.text.filter(s => /undefined|NaN/.test(s)), []);
    assert.ok(tree.titles.every(s => !/undefined|NaN/.test(s)), 'no tooltip may leak an undefined label');
    for (const label of [harness.locale.preset7, harness.locale.preset30, harness.locale.preset90, harness.locale.all])
      assert.ok(tree.text.includes(label), `missing preset label ${label}`);
    /* Every insight placeholder must be filled with a number, never left raw. */
    assert.deepEqual(tree.text.filter(s => /\{[a-z]+\}/.test(s)), []);
  });
}

test('keyboard shortcuts drive copy, presets and ignore typing targets', async () => {
  const harness = await run('zh', '2026-06-01', '2026-06-30');
  const states = [view, '', false,
    { from: '2026-06-01', to: '2026-06-30', day: '', hour: null, model: '', session: '', more: false },
    { from: '2026-06-01', to: '2026-06-30' }];
  render(harness, 'zh', states);
  harness.runEffects();
  /* No clipboard in the headless environment: the failure still reaches the toast. */
  harness.press('c');
  assert.ok(harness.stateSets.some(([i, v]) => i === 5 && v === harness.locale.copyFailed), 'copy failure must flash');
  harness.press('4');
  assert.ok(harness.stateSets.some(([i, v]) => i === 3 && v && v.all === true), 'key 4 selects all history');
  const before = harness.stateSets.length;
  harness.press('1', { target: { tagName: 'INPUT' } });
  assert.equal(harness.stateSets.length, before, 'typing in an input must not trigger shortcuts');
});

test('the first paint comes from the cached view before the scan runs', async () => {
  const harness = await run('en', '2026-06-01', '2026-06-30');
  const calls = [];
  let viewSetBeforeScan = false;
  harness.ctx.connection.rpc.call = async (channel, method) => {
    calls.push(method);
    if (method === 'attach') return { ok: true, value: { accepted: true, from: '2026-06-01', to: '2026-06-30' } };
    if (method === 'view') return { ok: true, value: view };
    if (method === 'scan') {
      const views = harness.stateSets.filter(([i]) => i === 0).map(([, v]) => typeof v === 'function' ? v(null) : v);
      viewSetBeforeScan = views.some(v => v && v.ready && v.total === view.total);
      return { ok: true, value: { ready: true } };
    }
    throw Error('unexpected ' + method);
  };
  harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  harness.runEffects();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(calls, ['attach', 'view', 'attach', 'scan', 'attach', 'view']);
  assert.equal(viewSetBeforeScan, true, 'cached view must paint before the scan');
  const busy = harness.stateSets.filter(([i]) => i === 2).map(([, v]) => v);
  assert.equal(busy.at(-1), false, 'busy clears once the background scan settles');
});

test('switching preset or filters only refetches the view, never rescans', async () => {
  const harness = await run('zh', '2026-06-01', '2026-06-30');
  const calls = [];
  harness.ctx.connection.rpc.call = async (channel, method, payload) => {
    calls.push(method);
    if (method === 'attach') return { ok: true, value: { accepted: true, from: payload.client.from, to: payload.client.to } };
    if (method === 'view') return { ok: true, value: { ...view, from: payload.from, to: payload.to, error: null } };
    if (method === 'scan') return { ok: true, value: { ready: true } };
    throw Error('unexpected ' + method);
  };
  harness.inject([view, '', false,
    { from: '2026-06-01', to: '2026-06-30', day: '', hour: null, model: '', session: '', more: false },
    { from: '2026-06-01', to: '2026-06-30' }]);
  harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  harness.runEffects();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(calls, ['attach', 'view', 'attach', 'scan', 'attach', 'view'], 'mount paints cache, then scans in the background');
  calls.length = 0;
  const busyBefore = harness.stateSets.filter(([i]) => i === 2).length;
  harness.press('2');
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(calls, ['attach', 'view'], 'preset switch must not rescan sessions');
  assert.equal(harness.stateSets.filter(([i]) => i === 2).length, busyBefore, 'switching must not flip the blocking busy state');
});

test('short ranges render a compact, calendar-continuous trend', async () => {
  const shortRange = { from: '2026-12-29', to: '2026-12-30' };
  const tiny = {
    ...view, from: shortRange.from, to: shortRange.to, today: shortRange.to, activeDays: 1, previous: null,
    range: { ...view.range, ...shortRange },
    days: [{ day: '2026-12-30', total: 65, records: 3, input: 30, output: 10, cacheRead: 20, cacheWrite: 5 }],
  };
  const harness = await run('zh', shortRange.from, shortRange.to);
  const tree = render(harness, 'zh', [tiny, '', false,
    { ...shortRange, day: '', hour: null, model: '', session: '', more: false },
    { ...shortRange }]);
  const bars = tree.classes.filter(c => c.split(/\s+/).includes('ub-day-bars'));
  assert.equal(bars.length, 2, 'both calendar days keep a slot');
  assert.ok(tree.classes.some(c => c.split(/\s+/).includes('is-compact')), 'short range uses the compact chart');
  assert.ok(tree.text.includes('2026-12-29') && tree.text.includes('2026-12-30'), 'both days are labelled');
  assert.ok(tree.classes.some(c => c.split(/\s+/).includes('ub-day-value')), 'bar value label present');
  assert.deepEqual(tree.text.filter(s => /undefined|NaN/.test(s)), []);
});

test('a stale host context explains how to recover', async () => {
  const harness = await run('zh', '2026-06-01', '2026-06-30');
  harness.ctx.connection.rpc.call = async () => ({ ok: false, error: { message: 'usage.contextExpired' } });
  harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  harness.runEffects();
  await new Promise(resolve => setTimeout(resolve, 0));
  const notices = harness.stateSets.filter(([i]) => i === 1).map(([, v]) => String(v));
  assert.ok(notices.some(v => v.includes(harness.locale.contextExpired)), 'contextExpired must be explained');
  const busy = harness.stateSets.filter(([i]) => i === 2).map(([, v]) => v);
  assert.equal(busy.at(-1), false);
});

test('a failed initial scan reports the error and clears the busy spinner', async () => {
  const harness = await run('en', '2026-06-01', '2026-06-30');
  harness.ctx.connection.rpc.call = async () => { throw Error('transport failure for /usage-board/attach'); };
  harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
  harness.runEffects();
  await new Promise(resolve => setTimeout(resolve, 0));
  const notices = harness.stateSets.filter(([i]) => i === 1).map(([, v]) => String(v));
  const busy = harness.stateSets.filter(([i]) => i === 2).map(([, v]) => v);
  assert.ok(notices.some(v => v.includes('transport failure')), 'error must reach the notice');
  assert.equal(busy.at(-1), false, 'busy must be cleared');
});

test('an unmounted RPC channel tells the user to restart the host', async () => {
  for (const lang of ['zh', 'en']) {
    const harness = await run(lang, '2026-06-01', '2026-06-30');
    harness.ctx.connection.rpc.call = async () => { throw Error('transport failure for /usage-board/attach: HTTP 405'); };
    harness.getView()({ connection: { rpc: harness.ctx.connection.rpc, locale: harness.ctx.getLocale() } });
    harness.runEffects();
    await new Promise(resolve => setTimeout(resolve, 0));
    const notices = harness.stateSets.filter(([i]) => i === 1).map(([, v]) => String(v));
    assert.ok(notices.some(v => v.includes(harness.locale.hostStale)), lang + ' must explain the restart');
  }
});
