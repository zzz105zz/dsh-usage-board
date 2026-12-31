/* Headless harness for the generated browser module. No DOM, no network, no React. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const fs = require('node:fs'), vm = require('node:vm');
const dir = new URL('../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const read = p => fs.readFileSync(dir + p, 'utf8');
const locale = name => vm.runInNewContext('(' + read('locale/board-' + name + '.js').replace(/^export default\s*/, '').replace(/;\s*$/, '').trim() + ')');

export async function run(lang = 'en', from, to, filter = {}) {
  let mod, rendered, stateQueue = [], hook = 0, effects = [], stateSets = [];
  const React = {
    createElement(k, p, ...c) {
      const n = { k, p, ...(c.length === 1 ? { c: c[0] } : { c: c.length ? c : undefined }) };
      if (k === 'div' && p?.className === 'ub-page') rendered = n;
      return n;
    },
    Fragment: 'Fragment',
    useMemo: f => f(), useRef: init => ({ current: init }), useCallback: f => f,
    useState: init => { const i = hook++; return [i < stateQueue.length ? stateQueue[i] : init, v => stateSets.push([i, v])]; },
    useEffect(f) { effects.push(f); },
  };
  const listeners = new Map();
  globalThis.window = {
    __ModuleLoader__: { load(m) { mod = m; } },
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
  };
  globalThis.document = {
    querySelector() {}, head: { append() {} }, body: { append() {} },
    createElement() { return { dataset: {}, style: {}, remove() {}, click() {} }; },
  };
  vm.runInNewContext(read('client.js'), {
    window, document, URL, Blob, Intl, Date, Math, Number, String, Object, Array, Map, Set, JSON,
    Promise, setTimeout, clearTimeout, crypto, AbortController, AbortSignal, console,
  });
  const factory = mod.factory(k => { if (k === 'react') return React; throw Error(k); });
  const dict = locale(lang === 'zh' ? 'zh' : 'en');
  let panel, sidebar, mainView;
  const ctx = {
    on() {}, getLocale: () => ({ active: lang === 'zh' ? 'zh-CN' : 'en-US' }), bind: () => k => dict[k],
    locale: { register() {}, bind: () => k => dict[k], getLocale: () => ({ active: lang === 'zh' ? 'zh-CN' : 'en-US' }) },
    slots: {
      inject(k, f) { f(); },
      register(e, component) {
        if (e.name === 'main') { panel = e; mainView = component; } else sidebar = e;
        return e;
      },
    },
    connection: {
      rpc: {
        async call(channel, method, payload) {
          process.send?.({ channel, method, payload });
          const msg = await new Promise(resolve => { globalThis.__respond = resolve; });
          return { ok: true, value: msg.account };
        },
      },
    },
    effect(f) { f(); },
    layout: { selectPanel() {} },
  };
  factory.apply(ctx);
  if (!panel || !sidebar || typeof mainView !== 'function') throw Error('No sidebar, main slot or view component');
  void from; void to; void filter;
  return {
    client: factory, ctx, React, mod, locale: dict, effects, stateSets,
    get rendered() { return rendered; },
    getView() { return mainView; },
    /** Override the initial hook states in useUsageBoard order: view, notice, busy, filter, control. */
    inject(states) { stateQueue = states; hook = 0; },
    /** Run the effects registered by the most recent render. */
    runEffects() { return effects.map(f => f()); },
    /** Feed the pending RPC with a view payload. */
    respond(value) { globalThis.__respond?.({ account: value }); },
    /** Dispatch a single keydown to the shortcut handler registered by the last render. */
    press(key, extra = {}) { const fn = listeners.get('keydown'); if (fn) fn({ key, preventDefault() {}, target: null, ...extra }); },
  };
}
