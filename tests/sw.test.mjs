// The service worker's caching rules, run in a sandbox with fake caches and network.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { instrument, WWW } from './sources.mjs';

const { code } = instrument(readFileSync(WWW + 'sw.js', 'utf8'), 'sw.js');
const ORIGIN = 'https://app.example';
const sandboxes = [];
after(() => {
  const RAW = fileURLToPath(new URL('coverage/raw/', import.meta.url));
  mkdirSync(RAW, { recursive: true });
  sandboxes.forEach((s, i) => writeFileSync(`${RAW}sw-${i}.json`, JSON.stringify(s.__coverage__)));
});

function worker(network, { fast = false } = {}) {
  const stores = new Map(), handlers = {}, state = { skipped: 0, claimed: 0 };
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, ORIGIN + '/').href.split('?')[0];
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      addAll: async (list) => list.forEach((r) => m.set(key(r), 'cached ' + key(r))),
      match: async (r) => m.get(key(r)),
      put: async (r, v) => m.set(key(r), v),
    };
  };
  const sandbox = vm.createContext({
    URL, location: new URL(ORIGIN + '/sw.js'), Request: class { constructor(url) { this.url = new URL(url, ORIGIN + '/').href; } },
    caches: { open, keys: async () => [...stores.keys()], delete: async (k) => stores.delete(k) },
    self: { addEventListener: (n, f) => { handlers[n] = f; }, skipWaiting: () => state.skipped++, clients: { claim: () => state.claimed++ } },
    fetch: (r) => network(r), setTimeout: (f) => setTimeout(f, fast ? 5 : 4000).unref(),
  });
  vm.runInContext(code, sandbox);
  sandboxes.push(sandbox);
  const lifecycle = async (name) => { let done; handlers[name]({ waitUntil: (p) => { done = p; } }); await done; };
  const request = (path, extra = {}) => {
    let answer;
    handlers.fetch({ request: { url: new URL(path, ORIGIN + '/').href, method: 'GET', ...extra }, respondWith: (p) => { answer = p; } });
    return answer;
  };
  return { stores, state, lifecycle, request, open };
}
const ok = (body) => ({ ok: true, body, clone() { return body; } });
const offline = () => Promise.reject(new Error('offline'));
const tick = () => new Promise((r) => setTimeout(r, 0));

test('install stores the shell; activate removes only old caches of this app', async () => {
  const w = worker(offline);
  await w.lifecycle('install');
  assert.ok(w.stores.get('siyer-SURUM_YER').size > 20);
  assert.equal(w.state.skipped, 1);
  for (const name of ['siyer-old', 'siyer-foto', 'tecvid-v1']) await w.open(name);
  await w.lifecycle('activate');
  assert.deepEqual([...w.stores.keys()].sort(), ['siyer-SURUM_YER', 'siyer-foto', 'tecvid-v1']);
  assert.equal(w.state.claimed, 1);
});

test('only own GET requests are handled', () => {
  const w = worker(offline);
  assert.equal(w.request('https://other.example/x.js'), undefined);
  assert.equal(w.request('api', { method: 'POST' }), undefined);
});

test('network first; the cache answers when offline, navigations fall back to the page', async () => {
  let online = true;
  const w = worker(async () => (online ? ok('new') : offline()));
  assert.equal((await w.request('js/app.js')).body, 'new');
  await tick();
  online = false;
  assert.equal(await w.request('js/app.js?v=2'), 'new');
  await (await w.open('siyer-SURUM_YER')).put('index.html', 'home');
  assert.equal(await w.request('somewhere', { mode: 'navigate' }), 'home');
  await assert.rejects(w.request('missing.js'), /offline/);
});

test('a slow network is not waited for when a copy exists', async () => {
  const w = worker(() => new Promise((r) => setTimeout(() => r(ok('late')), 40)), { fast: true });
  assert.equal((await w.request('a.js')).body, 'late', 'nothing cached: wait');
  await (await w.open('siyer-SURUM_YER')).put('b.js', 'copy');
  assert.equal(await w.request('b.js'), 'copy');
  await new Promise((r) => setTimeout(r, 60));
});

test('photos: cache first, refreshed in the background, failures are not cached', async () => {
  let answer = () => Promise.resolve(ok('v1'));
  const w = worker(() => answer());
  assert.equal((await w.request('img/foto/a.jpg')).body, 'v1');
  answer = () => Promise.resolve({ ok: false });
  assert.equal(await w.request('img/foto/a.jpg'), 'v1');
  answer = offline;
  assert.equal(await w.request('img/foto/a.jpg'), 'v1');
  await assert.rejects(w.request('img/foto/b.jpg'), /offline/);
});
