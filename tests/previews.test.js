import test from 'node:test';
import assert from 'node:assert/strict';
import { Previews, trimPreviews } from '../extension/previews.js';

function fixture() {
  const state = { previews: {} };
  const tab = { id: 1, active: true, incognito: false, url: 'https://example.test/', windowId: 1 };
  let calls = 0;
  let reads = 0;
  let writes = 0;
  const api = {
    storage: { session: {
      get: async () => { reads++; return structuredClone(state); },
      set: async value => { writes++; Object.assign(state, value); },
    } },
    windows: { get: async () => ({ focused: true }) },
    tabs: {
      get: async () => ({ ...tab }),
      sendMessage: async () => ({ safe: true, url: tab.url }),
      captureVisibleTab: async () => { calls++; return 'data:image/jpeg;base64,'; },
    },
  };
  return { state, tab, api, manager: new Previews(api), calls: () => calls,
    reads: () => reads, writes: () => writes };
}

test('preview cache has count and byte limits', () => {
  const entries = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i, { at: i, image: 'a'.repeat(100000) }]));
  const result = trimPreviews(entries);
  assert.ok(Object.keys(result).length <= 20);
  assert.ok(Object.values(result).reduce((total, value) => total + value.image.length * 2, 0) < 4_000_000);
  assert.ok(result[29]); assert.equal(result[0], undefined);
});
test('cache cannot attach a screenshot to another URL or window', async () => {
  const { state, manager } = fixture();
  state.previews[1] = { image: 'image', url: 'https://example.test/', windowId: 1, at: 1 };
  assert.equal((await manager.attach([{ id: 1, url: 'https://example.test/' }], 1))[0].thumbnail, 'image');
  assert.equal((await manager.attach([{ id: 1, url: 'https://other.test/' }], 1))[0].thumbnail, null);
  assert.equal((await manager.attach([{ id: 1, url: 'https://example.test/' }], 2))[0].thumbnail, null);
  await manager.invalidate(1); assert.deepEqual(state.previews, {});
});

test('preview attachments reuse the session read and skip empty invalidation writes', async () => {
  const f = fixture();
  f.state.previews[1] = { image: 'image', url: f.tab.url, windowId: 1, at: 1 };
  await f.manager.attach([{ id: 1, url: f.tab.url }], 1);
  await f.manager.attach([{ id: 1, url: f.tab.url }], 1);
  assert.equal(f.reads(), 1);
  await f.manager.invalidate(99);
  assert.equal(f.writes(), 0);
  await f.manager.invalidate(1);
  assert.equal(f.writes(), 1);
});

test('failed preview writes do not mutate the in-memory cache', async () => {
  const f = fixture();
  f.state.previews[1] = { image: 'image', url: f.tab.url, windowId: 1, at: 1 };
  await f.manager.attach([{ id: 1, url: f.tab.url }], 1);
  f.api.storage.session.set = async () => { throw new Error('storage unavailable'); };
  await assert.rejects(f.manager.invalidate(1), /storage unavailable/);
  assert.equal((await f.manager.attach([{ id: 1, url: f.tab.url }], 1))[0].thumbnail, 'image');
});
test('internal pages, inactive tabs, incognito and open overlays are never captured', async () => {
  for (const change of [{ url: 'chrome://settings' }, { active: false }, { incognito: true }]) {
    const f = fixture(); Object.assign(f.tab, change); await f.manager.capture(1); assert.equal(f.calls(), 0);
  }
  const f = fixture(); f.api.tabs.sendMessage = async () => ({ safe: false });
  await f.manager.capture(1); assert.equal(f.calls(), 0);
});
test('navigation during capture drops the result before decoding or storage', async () => {
  const f = fixture();
  f.api.tabs.captureVisibleTab = async () => {
    f.tab.url = 'https://new.test/'; await f.manager.invalidate(1); return 'not-an-image';
  };
  await f.manager.capture(1);
  assert.deepEqual(f.state.previews, {});
});
test('a switcher opened and closed during capture invalidates the image', async () => {
  const f = fixture(); let epoch = 0;
  f.api.tabs.sendMessage = async () => ({ safe: true, url: f.tab.url, epoch });
  f.api.tabs.captureVisibleTab = async () => { epoch++; return 'not-an-image'; };
  await f.manager.capture(1); assert.deepEqual(f.state.previews, {});
});

test('scheduled capture retries transient failures and stops after success', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const f = fixture(); let calls = 0;
  f.manager.capture = async () => { if (++calls === 1) throw new Error('image readback failed'); return true; };
  f.manager.schedule(1);
  t.mock.timers.tick(200); await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  t.mock.timers.tick(750); await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 2);
  t.mock.timers.tick(5000); assert.equal(calls, 2);
});

test('retry is bounded and a newly scheduled tab supersedes old work', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const f = fixture(); const ids = [];
  f.manager.capture = async id => { ids.push(id); return false; };
  f.manager.schedule(1);
  t.mock.timers.tick(200); await new Promise(resolve => setImmediate(resolve));
  f.manager.schedule(2);
  for (const delay of [200, 750, 750, 5000]) {
    t.mock.timers.tick(delay); await new Promise(resolve => setImmediate(resolve));
  }
  assert.deepEqual(ids, [1, 2, 2, 2]);
});
