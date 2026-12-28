// Play edition (tools/make-play-edition.js): on a temporary copy of www/, no screen offers sign-in and no
// Firebase file or outside address is requested, even with a leftover "signed in" mark in storage.
// SHOTS=<dir> also saves 390x844 screenshots of the changed screens.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const { makePlayEdition } = require('../make-play-edition');
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'play-www-'));
fs.cpSync(path.resolve(__dirname, '../../www'), ROOT, { recursive: true });
makePlayEdition(ROOT);
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const ACCOUNT = /giriş yap|hesab|hesap|şifre|eşitle|sign[ -]?in|sign up|password|your account|an account|the account(?! is short)|synce?d|firebase/i;
// sentences that say there is no account
const ALLOWED = /hesap ve giriş yoktur|no accounts and no sign-in|oraya e-posta adresi veya şifre yazma|do not write an email address or password/g;

(async () => {
  await new Promise(c => server.listen(0, c));
  const url = `http://localhost:${server.address().port}/`, errors = [], requests = [];
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await context.addInitScript(() => { // Android shell, returning user who once had a signed-in mark
    window.Capacitor = { isNativePlatform: () => true, Plugins: {} };
    if (!localStorage.getItem('siyer-yolum.v1')) {
      localStorage.setItem('siyer-yolum.v1', JSON.stringify({ hosgeldin: 1, dil: 'tr', mod: 'buyuk', biten: { fil: 1 } }));
      localStorage.setItem('siyer-yolum.v1.bulut', '1');
    }
  });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('request', r => requests.push(r.url()));
  await page.goto(url);
  const check = async (label, shot) => {
    await page.evaluate(() => document.querySelectorAll('#app details').forEach(d => { d.open = true; }));
    const found = await page.evaluate(() => ({ text: document.getElementById('app').textContent, ids: [...document.querySelectorAll('#app #hesap-kart, #app #hesap-form, #app #giris-ac, #app .giris-davet')].length }));
    found.text = found.text.replace(ALLOWED, '');
    const hit = found.text.match(ACCOUNT);
    if (found.ids) errors.push(label + ': sign-in element');
    // lesson texts may use these words in their own sense, so words are checked on app screens only
    if (hit && !label.includes('ders')) errors.push(`${label}: "${found.text.slice(Math.max(0, hit.index - 40), hit.index + 40)}"`);
    if (shot && process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, shot + '.png'), fullPage: false });
  };
  for (const lang of ['tr', 'en']) for (const mode of ['buyuk', 'cocuk']) {
    await page.evaluate(([l, m]) => { window.SY.S.mod = m; window.SY.dilAyarla(l); }, [lang, mode]);
    for (const [screen, shot] of [['ana', 'home'], ['ben', 'me'], ['profil', 'profiles'], ['gizlilik', 'privacy'], ['hesapSil']]) {
      await page.evaluate(s => { window.SY.sekme('ana'); if (s !== 'ana') window.SY.git(s); }, screen);
      if (screen === 'gizlilik') await page.waitForFunction(() => document.querySelector('#giz h2'));
      await check(`${lang}/${mode}/${screen}`, shot && `${shot}-${lang}-${mode}`);
    }
    await page.evaluate(() => { window.SY.sekme('ana'); window.SY.git('ders', 'fil'); });
    await check(`${lang}/${mode}/ders`);
  }
  const outside = requests.filter(u => !u.startsWith(url) && !u.startsWith('data:')), firebase = requests.filter(u => /firebase|bulut\.js|googleapis/i.test(u));
  if (outside.length) errors.push('outside requests: ' + outside.join(', '));
  if (firebase.length) errors.push('Firebase requests: ' + firebase.join(', '));
  console.log(`play edition: ${errors.length} errors`); errors.forEach(e => console.log('  ' + e));
  await browser.close(); server.close(); fs.rmSync(ROOT, { recursive: true, force: true });
  process.exit(errors.length ? 1 : 0);
})();
