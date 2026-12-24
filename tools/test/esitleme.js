// Eşitleme testi: sahte bulutla iki "telefon". Gerçek Firebase'e bağlanmaz.
// Çalıştır: node tools/test/esitleme.js
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../www');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const sunucu = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const SAHTE = `let u = localStorage.getItem('sahte') ? { uid: 'x', email: 'a@b.c' } : null; const d = new Set(); const bildir = () => d.forEach(f => f(u));
window.Bulut = { kullanici: () => u, dinle(f) { d.add(f); f(u); return () => d.delete(f); },
 async giris(e) { u = { uid: 'x', email: e }; localStorage.setItem('sahte', '1'); return u; }, async cikis() { u = null; localStorage.removeItem('sahte'); bildir(); },
 async indir() { return JSON.parse(await bulutOku()); }, async yukle(v) { await bulutYaz(JSON.stringify(v)); }, async sil() { await bulutYaz('null'); }, async hesapVarMi() { return !!u; } };
window.dispatchEvent(new Event('bulut-hazir'));`;
let bulut = 'null'; const hatalar = [];
const bekle = (ad, ok) => { if (!ok) hatalar.push(ad); };
(async () => {
  await new Promise(c => sunucu.listen(0, c));
  const url = `http://localhost:${sunucu.address().port}/`, t = await chromium.launch();
  const telefon = async () => {
    const c = await t.newContext({ serviceWorkers: 'block', locale: 'tr-TR' }), p = await c.newPage();
    p.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
    await c.exposeFunction('bulutOku', () => bulut); await c.exposeFunction('bulutYaz', v => { bulut = v; });
    await p.route('**/js/bulut.js', r => r.fulfill({ contentType: 'text/javascript', body: SAHTE }));
    await p.goto(url); return p;
  };
  const gir = async p => { await p.evaluate(() => { window.SY.S.mod = 'buyuk'; window.SY.sekme('ben'); }); await p.fill('#eposta', 'a@b.c'); await p.fill('#sifre', '123456'); await p.click('#giris'); await p.waitForSelector('#cikis'); await p.waitForTimeout(250); };
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.SY.S)));
  const yaz = p => p.waitForTimeout(1900); // bulutaYaz 1,5 sn bekler
  const A = await telefon();
  await A.evaluate(() => { Object.assign(window.SY.S, { yazi: 120, tema: 'koyu', hedef: 3 }); window.SY.git('ders', 'fil'); document.querySelector('#fav').click(); document.querySelector('#ileri').click(); document.querySelector('#okudum').click(); });
  await gir(A); await yaz(A);
  bekle('A ilerlemesi buluta yazılmadı', JSON.parse(bulut) && JSON.parse(bulut).biten.fil);
  const B = await telefon(); await gir(B); let s = await S(B);
  bekle('ilerleme B’ye gelmedi', s.biten.fil); bekle('kayıtlı ders B’ye gelmedi', s.favori.fil);
  bekle('ayarlar B’ye gelmedi', s.yazi === 120 && s.tema === 'koyu' && s.hedef === 3);
  // B kaydı kaldırır; A yeniden açılınca kayıt geri gelmemeli ve A kendi ayarını korumalı
  await B.evaluate(() => { window.SY.git('ders', 'fil'); document.querySelector('#fav').click(); window.SY.sekme('ben'); document.querySelector('[data-t="acik"]').click(); }); await yaz(B);
  await A.reload(); await gir2(A); s = await S(A);
  bekle('kaldırılan kayıt A’da geri geldi', !s.favori.fil); bekle('açılışta A’nın teması değişti', s.tema === 'koyu');
  // A sıfırlar; B yeniden açılınca eski ilerleme geri gelmemeli
  await A.evaluate(() => { window.SY.sekme('ben'); document.querySelector('#sifirla').click(); document.querySelector('#sifirla').click(); }); await yaz(A);
  await B.reload(); await gir2(B); s = await S(B);
  bekle('sıfırlanan ilerleme B’de kaldı', !s.biten.fil && !s.yildiz.fil);
  // Buluttan silme
  await B.evaluate(() => window.SY.sekme('ben')); await B.click('#veri-sil'); await B.click('#veri-sil'); await B.waitForSelector('#hesap-form'); await yaz(B);
  bekle('bulut verisi silinmedi', bulut === 'null');
  console.log(`eşitleme: ${hatalar.length} hata`); hatalar.forEach(h => console.log('  ' + h));
  await t.close(); sunucu.close(); process.exit(hatalar.length ? 1 : 0);
  // Uygulama yeniden açıldığında oturum kendiliğinden sürer (kullanıcı formu doldurmaz)
  async function gir2(p) { await p.waitForFunction(() => window.Bulut, null, { timeout: 5000 }); await p.waitForTimeout(500); }
})();
