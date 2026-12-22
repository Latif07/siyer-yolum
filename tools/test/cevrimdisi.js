// Çevrimdışı testi: önbellek kurulur, bağlantı kesilince uygulama ve görülmüş fotoğraf açılır; başka uygulamanın önbelleği silinmez.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../www');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
let yayin = '1';
const sunucu = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); if (p === '/sw.js') return r.end(fs.readFileSync(f, 'utf8').replace('SURUM_YER', yayin)); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(c => sunucu.listen(0, c)); const hatalar = [];
  const t = await chromium.launch(), c = await t.newContext({ locale: 'tr-TR' }), p = await c.newPage();
  await p.goto(`http://localhost:${sunucu.address().port}/`);
  await p.evaluate(async () => { await caches.open('baska-uygulama'); await navigator.serviceWorker.ready; });
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const resim = () => p.evaluate(async () => { try { return (await fetch('img/foto/fil-1.jpg')).ok; } catch (e) { return false; } });
  await resim(); await p.waitForTimeout(300);
  // yeni yayın: eski kabuk silinir, fotoğraflar ve başka uygulama kalır
  yayin = '2'; await p.evaluate(async () => { const k = await navigator.serviceWorker.getRegistration(); await k.update(); });
  await p.waitForFunction(async () => { const k = await caches.keys(); return k.includes('siyer-2') && !k.includes('siyer-1'); }, null, { timeout: 8000 }).catch(() => hatalar.push('eski önbellek silinmedi'));
  const k = await p.evaluate(() => caches.keys());
  if (!k.includes('siyer-foto')) hatalar.push('fotoğraf önbelleği silindi'); if (!k.includes('baska-uygulama')) hatalar.push('başka uygulamanın önbelleği silindi');
  await c.setOffline(true); await p.reload();
  if (!(await p.evaluate(() => !!window.SY && document.getElementById('app').innerText.length > 20))) hatalar.push('çevrimdışı açılmadı');
  if (!(await resim())) hatalar.push('görülmüş fotoğraf çevrimdışı gelmedi');
  console.log(`çevrimdışı: ${hatalar.length} hata`); hatalar.forEach(h => console.log('  ' + h));
  await t.close(); sunucu.close(); process.exit(hatalar.length ? 1 : 0);
})();
