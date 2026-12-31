/* Host-contract regression: the board must mount its RPC channel through a
   connection+webServer scope (Connection binds rpc.handle's owner to the
   caller's context), reach session-query via ctx.get, and keep working when
   Cordis suspends effect scheduling. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as entry from '../index.js';

function host(api, { runEffects = true, webServer = true } = {}) {
  const effects = [], services = { sessionQuery: api };
  if (webServer) services.webServer = { register: () => () => Promise.resolve() };
  let handler;
  const makeCtx = injected => {
    const ctx = {
      get(name) { return services[name]; },
      logger: { warn() {}, info() {} },
      /* A suspended Cordis fiber records effects without running them. */
      effect(f, label) { effects.push([label, runEffects ? f() : undefined]); return () => {}; },
      inject(names, callback) { return callback(makeCtx(new Set([...injected, ...names]))); },
      /* Cordis binds a Service's this.ctx to the accessing scope, so the
         Connection service checks webServer on whichever scope called handle. */
      connection: { rpc: { handle(channel, fn) {
        if (!injected.has('webServer')) throw Error('connection: RPC channels require a WebServer');
        assert.equal(channel, '/usage-board');
        handler = fn;
        return () => Promise.resolve();
      } } },
    };
    /* Cordis refuses ctx.<service> access from a fiber that did not inject it. */
    Object.defineProperty(ctx, 'sessionQuery', { get() { throw Error('cannot get property "sessionQuery" without inject'); } });
    return ctx;
  };
  const ctx = makeCtx(new Set(['connection']));
  return { ctx, effects, get handler() { return handler; } };
}

test('a scope without webServer cannot mount an RPC channel', () => {
  /* Why the plugin must not call ctx.connection.rpc.handle directly: Connection
     binds this.ctx to the caller, and that scope has not injected webServer. */
  const h = host({ filterSessions: async () => [] });
  assert.throws(() => h.ctx.connection.rpc.handle('/usage-board', () => {}), /require a WebServer/);
});

test('RPC channel is registered during apply, before any effect runs', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-usage-board-'));
  const previous = process.env.DSH_PROFILE_DIR;
  process.env.DSH_PROFILE_DIR = dir;
  try {
    /* Regression for HTTP 405 on /usage-board/attach: when the channel was
       registered inside an effect callback, a suspended fiber left the host
       routing POSTs to its static handler (405 / 404). */
    const h = host({ filterSessions: async () => [] }, { runEffects: false });
    entry.apply(h.ctx);
    assert.equal(typeof h.handler, 'function');
    const attached = await h.handler('attach', { timezone: 'UTC', client: { timezone: 'UTC', from: '2026-12-01', to: '2026-12-30' } });
    assert.equal(attached.ok, true, attached.error?.message);
  } finally {
    if (previous === undefined) delete process.env.DSH_PROFILE_DIR; else process.env.DSH_PROFILE_DIR = previous;
    await rm(dir, { recursive: true, force: true });
  }
});

test('entry declares the connection service and registers the RPC handler', async () => {
  assert.deepEqual(entry.inject, ['connection']);
  const dir = await mkdtemp(join(tmpdir(), 'dsh-usage-board-'));
  const previous = process.env.DSH_PROFILE_DIR;
  process.env.DSH_PROFILE_DIR = dir;
  try {
    const h = host({ filterSessions: async () => [] });
    entry.apply(h.ctx);
    assert.equal(typeof h.handler, 'function');
    assert.deepEqual(h.effects.map(([label]) => label), ['usage-board: lifecycle']);

    const client = { timezone: 'UTC', from: '2026-12-01', to: '2026-12-30' };
    const attached = await h.handler('attach', { timezone: 'UTC', client });
    assert.equal(attached.ok, true, attached.error?.message);
    assert.equal(attached.value.accepted, true);

    const scanned = await h.handler('scan', { timezone: 'UTC', client });
    assert.equal(scanned.ok, true, scanned.error?.message);
    assert.equal(scanned.value.error, null);
    assert.equal(scanned.value.checked, 0);

    const viewed = await h.handler('view', { timezone: 'UTC', ...client, day: null, hour: null, id: null, provider: null, model: null });
    assert.equal(viewed.ok, true, viewed.error?.message);
    assert.equal(viewed.value.ready, true);
    assert.equal(viewed.value.total, 0);
  } finally {
    if (previous === undefined) delete process.env.DSH_PROFILE_DIR; else process.env.DSH_PROFILE_DIR = previous;
    await rm(dir, { recursive: true, force: true });
  }
});
