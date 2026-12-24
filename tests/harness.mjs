// Serves www/ with measured scripts and fakes everything outside: Google's SDK, speech, audio, Android plugins.
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { after, afterEach } from 'node:test';
import { chromium } from 'playwright';
import { served, WWW } from './sources.mjs';
import { FAKE_SDK } from './fake-firebase.mjs';

const RAW = fileURLToPath(new URL('coverage/raw/', import.meta.url));
mkdirSync(RAW, { recursive: true });
export const save = (data) => writeFileSync(RAW + randomUUID() + '.json', JSON.stringify(data));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const cache = new Map();
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path === '/__coverage') {
    let body = ''; q.on('data', (c) => { body += c; });
    q.on('end', () => { save(JSON.parse(body)); r.writeHead(204); r.end(); });
    return;
  }
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (name.startsWith('js/firebase/')) { r.writeHead(200, { 'content-type': TYPES['.js'] }); return r.end(FAKE_SDK[name.slice('js/firebase/'.length)]); }
  if (name.includes('..') || !existsSync(WWW + name) || statSync(WWW + name).isDirectory()) { r.writeHead(404); return r.end(); }
  if (!cache.has(name)) cache.set(name, served(name) ?? readFileSync(WWW + name));
  r.writeHead(200, { 'content-type': TYPES[extname(name)] || 'application/octet-stream' });
  r.end(cache.get(name));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
export const BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const open = [];
afterEach(async () => {
  const errors = [];
  for (const { context, page, problems } of open.splice(0)) {
    const data = await page.evaluate(() => globalThis.__coverage__).catch(() => null);
    if (data) save(data);
    errors.push(...problems);
    await context.close();
  }
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
});
after(async () => { await browser.close(); server.close(); server.closeAllConnections(); });

// Stands in for the browser's speech and audio and, when asked, the Android (Capacitor) shell.
function stubs({ native, speech = true, audio }) {
  window.said = [];
  if (speech) Object.defineProperty(window, 'speechSynthesis', { value: { speak: (u) => { window.said.push(u); }, cancel() {} } });
  else delete window.speechSynthesis, delete Window.prototype.speechSynthesis;
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  window.played = [];
  window.audioMode = audio || 'ok';
  window.Audio = class {
    play() { window.played.push(this.src); window.lastAudio = this; return window.audioMode === 'refused' ? Promise.reject(new Error('no')) : Promise.resolve(); }
    pause() {}
  };
  window.printed = 0;
  window.print = () => { window.printed++; };
  if (native) {
    const n = window.native = { scheduled: [], cancelled: 0, permission: 'prompt', answer: 'granted', minimized: 0, back: null, fail: false };
    window.Capacitor = { isNativePlatform: () => true, Plugins: {
      App: { addListener: (name, f) => { n.back = f; }, minimizeApp: () => { n.minimized++; } },
      LocalNotifications: {
        cancel: async () => { if (n.fail) throw new Error('plugin'); n.cancelled++; n.scheduled = []; },
        checkPermissions: async () => ({ display: n.permission }),
        requestPermissions: async () => ({ display: (n.permission = n.answer) }),
        schedule: async ({ notifications }) => { n.scheduled = notifications; },
      },
    } };
  }
}

/** Thursday 24 December 2026, noon. */
export const NOW = new Date('2026-12-24T12:00:00');
export const day = (offset) => { const d = new Date(NOW); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA'); };

/**
 * Opens a page. `state` is the stored progress (skips the first-run screen), `storage` other stored keys,
 * `cloud` the fake Firebase project.
 */
export async function visit({ path = '', state, storage = {}, cloud, locale = 'tr-TR', now = NOW, native, speech, audio, initScript } = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block', locale, viewport: { width: 390, height: 800 } });
  await context.route((url) => !url.href.startsWith(BASE), (route) => route.abort());
  const items = { ...storage };
  if (state) items['siyer-yolum.v1'] = JSON.stringify({ hosgeldin: 1, ...state });
  if (cloud) items['fake-cloud'] = JSON.stringify({ users: {}, current: null, docs: {}, fail: [], log: [], ...cloud });
  await context.addInitScript(([items, origin]) => {
    addEventListener('pagehide', () => {
      if (!globalThis.__coverage__) return;
      // a page that is leaving can only send 64 KB: counters without the source maps
      const counts = Object.entries(globalThis.__coverage__).map(([file, c]) => [file, { s: c.s, f: c.f, b: c.b }]);
      navigator.sendBeacon(origin + '__coverage', JSON.stringify(Object.fromEntries(counts)));
    });
    if (!localStorage.getItem('test:seeded')) {
      localStorage.setItem('test:seeded', '1');
      for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
    }
  }, [items, BASE]);
  await context.addInitScript(stubs, { native, speech, audio });
  if (initScript) await context.addInitScript(initScript);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.clock.setFixedTime(now);
  open.push({ context, page, problems });
  await page.goto(BASE + path);
  return page;
}
export const go = (page, ...screen) => page.evaluate((s) => window.SY.sekme(...s), screen);
export const push = (page, ...screen) => page.evaluate((s) => window.SY.git(...s), screen);
export const S = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.SY.S)));
export const stack = (page) => page.evaluate(() => window.SY.durum().map((x) => x[0]).join('>'));
export const text = (page, selector = '#app') => page.locator(selector).first().innerText();
export const cloudState = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('fake-cloud')));
/** Solves the parent gate's sum. */
export async function passGate(page) {
  const [, a, b] = (await text(page)).match(/(\d+) \+ (\d+) = \?/);
  await page.fill('#kcev', String(+a + +b));
  await page.click('#kok');
}
