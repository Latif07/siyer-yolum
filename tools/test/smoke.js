// Duman testi: uygulama açılıyor mu, ekranlar hata vermeden çiziliyor mu, ders zinciri baştan sona gidiyor mu?
// Çalıştır: npm run test:smoke   (Playwright gerekir: npm i -D playwright)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../www');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const sunucu = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
// Çizilmesi gereken ekranlar. Yeni ekran eklenince buraya ekle.
const EKRANLAR = [['ana'], ['yol'], ['ben'], ['tekrar'], ['mola'], ['ilk'], ['kapi'], ['gizlilik'], ['profil'], ['hesapSil'], ['kisiler'], ['cizgi'], ['ramazan'], ['yazdir', 'fil'], ['oyun', 'fil']];

(async () => {
  await new Promise(c => sunucu.listen(0, c));
  const url = `http://localhost:${sunucu.address().port}/`;
  const tarayici = await chromium.launch();
  const sayfa = await (await tarayici.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' })).newPage();
  const hatalar = [];
  sayfa.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
  sayfa.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) hatalar.push('console: ' + m.text()); });
  const kayip = new Set(); sayfa.on('response', r => { if (r.url().startsWith(url) && r.status() >= 400) kayip.add(r.url().slice(url.length)); });
  await sayfa.goto(url);
  let sayi = 0;
  const dene = async (ad, arg) => {
    try {
      await sayfa.evaluate(([a, g]) => { window.SY.sekme('ana'); window.SY.git(a, ...g); }, [ad, arg]);
      const bos = await sayfa.evaluate(() => document.getElementById('app').innerText.trim().length < 5);
      if (bos) hatalar.push(`bos ekran: ${ad} ${JSON.stringify(arg)}`); else sayi++;
    } catch (e) { hatalar.push(`${ad} ${JSON.stringify(arg)}: ${e.message.split('\n')[0]}`); }
  };
  for (const dil of ['tr', 'en']) for (const mod of ['buyuk', 'cocuk']) {
    await sayfa.evaluate(([m, d]) => { window.SY.S.mod = m; window.SY.dilAyarla(d); }, [mod, dil]);
    for (const [ad, ...a] of EKRANLAR) await dene(ad, a[0] || []);
    const idler = await sayfa.evaluate(() => window.SY.TUM.map(e => e.x.id));
    for (const id of idler) {
      await dene('ders', [id]);
      // İngilizcede ders başlığı çevrilmiş olmalı (Türkçe başlıkla aynı olmamalı)
      if (dil === 'en') { const bsl = await sayfa.evaluate(() => document.querySelector('.ders-baslik') && document.querySelector('.ders-baslik').textContent); const tr = await sayfa.evaluate(i => DONEMLER.flatMap(d => d.dersler).find(x => x.id === i).baslik, id); if (!bsl || bsl === tr) hatalar.push('İngilizce başlık yok: ' + id); }
    }
    const zler = await sayfa.evaluate(() => SINAVLAR.map(z => z.id));
    for (const z of zler) await dene('sinav', [z]);
  }
  // Olayın hikâyesi: iki dil ve iki modda, kilitsiz ve kaynaklı görünür
  hatalar.push(...await sayfa.evaluate(() => { const h = [];
    for (const dil of ['tr', 'en']) for (const mod of ['buyuk', 'cocuk']) { SY.S.mod = mod; SY.dilAyarla(dil);
      for (const [id, k] of Object.entries(KISSA)) { SY.sekme('ana'); SY.git('ders', id); const g = document.querySelector('#birlikte'); if (g) g.click(); const e = document.querySelector('#s-kissa');
        if (k.b && mod === 'cocuk') { if (e) h.push(`çocukta tekrar: ${id}`); continue; }
        if (!e || e.querySelectorAll('p').length !== k.tr.length || k.tr.length !== k.en.length || !e.querySelector('.kaynak')) h.push(`hikâye eksik: ${id} ${dil} ${mod}`); } }
    return h; }));
  await sayfa.evaluate(() => window.SY.dilAyarla('tr'));
  // Ders zinciri: İleri ile (soru çözmeden) son derse kadar; sonra bir derste soruları çöz
  await sayfa.evaluate(() => { window.SY.S.mod = 'buyuk'; window.SY.S.biten = {}; window.SY.sekme('yol'); });
  await sayfa.click('[data-ders]');
  let adim = 0;
  for (;;) {
    adim++;
    const son = await sayfa.evaluate(() => !document.querySelector('#ileri').textContent.includes('İleri'));
    await sayfa.click('#ileri'); await sayfa.click('#okudum');
    if (son) break;
  }
  await sayfa.evaluate(() => window.SY.git('ders', 'fil'));
  await sayfa.click('#soru');
  for (let k = 0; k < 2; k++) { await sayfa.click('.sik >> nth=0'); await sayfa.click('.btn'); }
  if (!(await sayfa.$('#sonraki'))) hatalar.push('sorulardan sonra "Sonraki ders" yok');
  // Veri bütünlüğü: her derste "Bugün bize ne diyor?" var, âyet kimlikleri geçerli
  const eksik = await sayfa.evaluate(() => { const id = window.SY.TUM.map(e => e.x.id); return { dusun: id.filter(i => !DUSUN[i]), cizim: id.filter(i => !CIZIM[i]), ayetsiz: id.filter(i => !AYET[i]), ayet: Object.keys(AYET).filter(i => !id.includes(i)), hassas: HASSAS.filter(i => !id.includes(i)) }; });
  if (eksik.dusun.length) hatalar.push('DUSUN yok: ' + eksik.dusun.join(','));
  if (eksik.cizim.length) hatalar.push('çocuk çizimi yok: ' + eksik.cizim.join(','));
  if (eksik.ayetsiz.length) hatalar.push('âyet yok: ' + eksik.ayetsiz.join(','));
  if (eksik.ayet.length) hatalar.push('AYET geçersiz ders: ' + eksik.ayet.join(','));
  if (eksik.hassas.length) hatalar.push('HASSAS geçersiz ders: ' + eksik.hassas.join(','));
  // Geri tuşu: ders -> Yol -> ana ekran, programdan çıkmaz
  await sayfa.evaluate(() => { window.SY.S.mod = 'buyuk'; window.SY.sekme('yol'); window.SY.git('ders', 'fil'); });
  const ust = () => sayfa.evaluate(() => window.SY.durum().map(x => x[0]).join('>'));
  for (const beklenen of ['yol', 'ana']) { await sayfa.evaluate(() => history.back()); await sayfa.waitForTimeout(150); const u = await ust(); if (u !== beklenen) hatalar.push(`geri tuşu: ${beklenen} beklendi, ${u} geldi`); }
  // Açık mesaj penceresi: geri tuşu yalnız pencereyi kapatır, ders yerinde kalır; ✕ sonrası geri tuşu dersi kapatır
  await sayfa.evaluate(() => { window.SY.sekme('yol'); window.SY.git('ders', 'fil'); });
  for (const kapat of ['geri', 'carpi']) {
    await sayfa.evaluate(() => window.ltFeedback()); await sayfa.waitForTimeout(100);
    if (kapat === 'geri') await sayfa.evaluate(() => history.back()); else await sayfa.click('.fb-x');
    await sayfa.waitForTimeout(150); const u = await ust(), n = await sayfa.locator('dialog.lt-fb').count(); if (u !== 'yol>ders' || n) hatalar.push(`mesaj penceresi ${kapat}: ${u}, pencere ${n}`);
  }
  await sayfa.evaluate(() => history.back()); await sayfa.waitForTimeout(150); { const u = await ust(); if (u !== 'yol') hatalar.push('mesaj penceresinden sonra geri tuşu: ' + u); }
  // Alt menüsü olan her ekranda bir sekme yanar
  for (const [ad, ...a] of EKRANLAR) { await sayfa.evaluate(([x, g]) => { window.SY.sekme('ana'); window.SY.git(x, ...g); }, [ad, a[0] ? [].concat(a[0]) : []]); if (await sayfa.evaluate(() => { const n = document.querySelectorAll('.altmenu'); return n.length && document.querySelectorAll('.altmenu .on').length !== 1; })) hatalar.push('sekme yanmıyor: ' + ad); }
  // Çocuk olay kartları: her olayda emoji, başlık ve metin ayrı ayrı olmalı
  const bozuk = await sayfa.evaluate(() => window.SY.TUM.filter(e => e.x.cocuk.olaylar.some(o => !o.b || !o.m || !/\p{Extended_Pictographic}/u.test(o.e || ''))).map(e => e.x.id));
  if (bozuk.length) hatalar.push('çocuk olay kartı eksik: ' + bozuk.join(','));
  // Hassas ders çocuk modunda kapıyla açılır; "Birlikte okuyalım" içeriği açar
  // (kurayza: hikâyesi olmayan hassas ders; hikâye denetimi ötekilerin kapısını açmış olur)
  await sayfa.evaluate(() => { window.SY.S.mod = 'cocuk'; window.SY.sekme('ana'); window.SY.git('ders', 'kurayza'); });
  if (!(await sayfa.$('#birlikte'))) hatalar.push('hassas ders kapısı yok');
  else { await sayfa.click('#birlikte'); if (!(await sayfa.$('#ileri'))) hatalar.push('birlikte okuyalım dersi açmadı'); }
  // Yanlış cevap sonrası tekrar kutusu dolar ve tekrar ekranı çalışır
  await sayfa.evaluate(() => { window.SY.S.tekrar = { 'fil#0': { lvl: 0, due: '2000-01-01' } }; window.SY.sekme('tekrar'); });
  if (!(await sayfa.$('.sik'))) hatalar.push('tekrar ekranında soru yok');
  // Hızlı geçilen ders "sonra okurum" ile bitmiş sayılmaz; günlük sınır dolunca Yol'dan da yeni ders açılmaz, bitmiş ders açılır
  const sinir = await sayfa.evaluate(() => {
    const S = window.SY.S, h = [], son = () => window.SY.durum().slice(-1)[0][0];
    Object.assign(S, { mod: 'buyuk', biten: {}, gunluk: { tarih: '', n: 0, devam: 0 }, limit: 1 });
    window.SY.sekme('yol'); window.SY.git('ders', 'sut'); document.querySelector('#ileri').click(); document.querySelector('#okumadim').click();
    if (S.biten.sut) h.push('okunmayan ders bitmiş sayıldı');
    S.mod = 'cocuk'; window.SY.sekme('yol'); window.SY.git('ders', 'fil'); document.querySelector('#ileri').click(); document.querySelector('#okudum').click();
    if (son() !== 'mola') h.push('sınırdan sonra mola çıkmadı');
    window.SY.sekme('yol'); document.querySelector('[data-ders="sut"]').click(); if (son() !== 'mola') h.push('Yol’dan günlük sınır aşıldı');
    window.SY.sekme('yol'); document.querySelector('[data-ders="fil"]').click(); if (son() !== 'ders') h.push('bitmiş ders açılmadı');
    return h;
  });
  hatalar.push(...sinir);
  // Çocuk profilleri: ayrı ilerleme, çocuk modu kilitli, asıl profile dönüş ebeveyn kapısından, silinince kayıt kalmaz
  {
    const p = await (await tarayici.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => hatalar.push('profil: ' + e.message));
    const bekle = async (ad, f) => { if (!(await p.evaluate(f))) hatalar.push('profil: ' + ad); };
    const kapi = async () => { const t = (await p.innerText('main')).match(/(\d+) \+ (\d+)/); await p.fill('#kcev', String(+t[1] + +t[2])); await Promise.all([p.waitForNavigation(), p.click('#kok')]); };
    await p.goto(url); await p.evaluate(() => { const S = window.SY.S; S.dil = 'tr'; S.mod = 'buyuk'; S.biten = { fil: 1 }; window.SY.sekme('ben'); window.SY.git('profil'); });
    await p.fill('#pro-ad', 'Elif <b>'); await Promise.all([p.waitForNavigation(), p.click('#pro-form button')]);
    await bekle('yeni profil boş ve çocuk modunda açılmalı', () => window.SY.S.mod === 'cocuk' && !window.SY.S.biten.fil && window.SY.durum()[0][0] === 'ana');
    await bekle('adı düz yazı görünmeli', () => document.querySelector('.padi').textContent === 'Elif <b>');
    await p.evaluate(() => { window.SY.S.biten.sut = 1; window.SY.git('profil'); }); await p.click('[data-p=""]');
    await bekle('dönüş kapıdan geçmeli', () => !!document.querySelector('#kcev')); await kapi();
    await bekle('asıl profil karışmamalı', () => window.SY.S.mod === 'buyuk' && window.SY.S.biten.fil && !window.SY.S.biten.sut);
    await p.evaluate(() => window.SY.git('profil')); await p.click('[data-psil]'); await p.click('[data-psil]');
    await bekle('silinen profilin kaydı kalmamalı', () => !Object.keys(localStorage).some(k => k.includes('.p.')));
    await p.context().close();
  }
  // Kişiler ve zaman çizgisi: iki dilde dolu, ders bağlantıları geçerli, yıllar sıralı
  hatalar.push(...await sayfa.evaluate(() => {
    const h = [], idler = new Set(window.SY.TUM.map(e => e.x.id)); let y = 0;
    KISI.forEach(k => { if (!k.ad[1] || !k.a[1] || !k.d.length) h.push('kişi eksik: ' + k.ad[0]); k.d.forEach(d => { if (!idler.has(d)) h.push('kişi dersi yok: ' + d); }); });
    KRONO.forEach(k => { const n = +k[0].replace('~', ''); if (!(n >= y)) h.push('zaman çizgisi sırasız: ' + k[0]); y = n; if (!k[2] || (k[3] && !idler.has(k[3]))) h.push('zaman çizgisi: ' + k[1]); });
    window.SY.git('cizgi'); if (document.querySelectorAll('.krono li').length !== KRONO.length) h.push('zaman çizgisinde eksik olay var');
    window.SY.git('kisiler'); const a = document.querySelector('#kara'); a.value = 'umer'; a.oninput({ target: a }); a.value = 'omer'; a.oninput({ target: a }); if (document.querySelectorAll('.kisi:not([hidden])').length !== 1) h.push('kişi araması çalışmadı'); return h;
  }));
  // Boyama: her dersin çizimi boyanabilir olmalı, dokunulan şekil renk almalı
  hatalar.push(...await sayfa.evaluate(() => {
    const h = [];
    window.SY.TUM.forEach(e => { window.SY.sekme('ana'); window.SY.git('boyama', e.x.id); const l = [...document.querySelectorAll('.tuval [fill="#fff"]')].filter(s => s.style.cursor === 'pointer'); if (l.length < 5) return h.push('boyama alanı az: ' + e.x.id + ' ' + l.length);
      document.querySelector('[data-b="4"]').click(); l[2].dispatchEvent(new MouseEvent('click')); if (l[2].getAttribute('fill') !== '#4a9be0') h.push('boyanmadı: ' + e.x.id); });
    // Soru kâğıdı: doğru şık hep aynı harf olmamalı, anahtar doğru cevabı göstermeli
    const harf = {}; window.SY.TUM.forEach(e => { window.SY.sekme('ana'); window.SY.git('yazdir', e.x.id); [...document.querySelectorAll('.kagit section:last-child li')].forEach((li, i) => { const a = li.querySelector('b').textContent; harf[a] = (harf[a] || 0) + 1;
      const q = e.x.sorular[i], sik = document.querySelectorAll('.kagit section:nth-of-type(2) > ol > li')[i].querySelectorAll('ol li')['ABCD'.indexOf(a)]; if (!sik || sik.textContent !== q.sec[q.d]) h.push('cevap anahtarı yanlış: ' + e.x.id); }); });
    if (Object.keys(harf).length < 3 || Math.max(...Object.values(harf)) > 60) h.push('soru kâğıdında şıklar dengesiz: ' + JSON.stringify(harf));
    return h;
  }));
  // Âyet sesi (sahte oynatıcı): âyet sayısı kadar dosya sırayla çalınır, ekran değişince susar
  hatalar.push(...await sayfa.evaluate(() => {
    const h = [], eski = window.Audio; let son; window.Audio = function () { son = this; this.l = []; this.play = () => { this.l.push(this.src); return Promise.resolve(); }; this.pause = () => { this.durdu = 1; }; };
    window.SY.S.mod = 'buyuk'; window.SY.TUM.forEach(e => { const id = e.x.id; if (!AYET[id]) return; window.SY.sekme('ana'); window.SY.git('ders', id); const k = document.querySelector('#birlikte'); if (k) k.click();
      if (!document.querySelector('#ayet-ses')) return h.push('âyet sesi düğmesi yok: ' + id); document.querySelector('#ayet-ses').click(); while (son.onended) son.onended(); if (son.l.length !== AYET[id].ar.length || son.l.some(u => !/\/\d{6}\.mp3$/.test(u))) h.push('âyet sesi sayısı: ' + id + ' ' + son.l.length + '/' + AYET[id].ar.length); });
    window.SY.sekme('ana'); window.SY.git('ders', 'hira'); document.querySelector('#ayet-ses').click(); const s = son; window.SY.sekme('ana'); if (!s.durdu) h.push('ekran değişince ses susmadı');
    window.Audio = eski; return h;
  }));
  // Günlük hatırlatma: sahte eklentiyle 14 gün kurulur, bugün çalışıldıysa bugünkü atlanır, kapatınca silinir
  hatalar.push(...await sayfa.evaluate(async () => {
    const h = [], eski = window.Capacitor, S = window.SY.S; let kurulu = [];
    window.Capacitor = { isNativePlatform: () => true, Plugins: { LocalNotifications: { cancel: async o => { kurulu = kurulu.filter(k => !o.notifications.some(n => n.id === k.id)); }, checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }), schedule: async o => { kurulu.push(...o.notifications); } } } };
    const bekle = () => new Promise(r => setTimeout(r, 60)), bas = v => document.querySelector(`[data-hat="${v}"]`).click();
    S.mod = 'buyuk'; S.gecmis = {}; window.SY.sekme('ben'); const s = document.querySelector('#hat-saat'); s.value = '23:58'; s.onchange(); await bekle();
    bas(1); await bekle(); if (kurulu.length < 13) h.push('hatırlatma kurulmadı: ' + kurulu.length);
    const g = new Date(), bugun = [g.getFullYear(), String(g.getMonth() + 1).padStart(2, '0'), String(g.getDate()).padStart(2, '0')].join('-');
    S.gecmis = { [bugun]: 1 }; bas(1); await bekle(); if (kurulu.length !== 13 || kurulu.some(k => k.schedule.at.toDateString() === g.toDateString())) h.push('bugün çalışıldığı hâlde bugün hatırlatıyor');
    bas(0); await bekle(); if (kurulu.length) h.push('kapatınca hatırlatma silinmedi');
    window.Capacitor = eski; S.gecmis = {}; return h;
  }));
  // Renk temaları: her renk × açık/koyu × mod için ana renk değişir ve yazılar okunur (karşıtlık en az 4,5)
  hatalar.push(...await sayfa.evaluate(() => {
    const S = window.SY.S, h = [], px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const isik = c => { px.fillStyle = c; px.fillRect(0, 0, 1, 1); const [r, g, b] = [...px.getImageData(0, 0, 1, 1).data].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const oran = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
    for (const mod of ['buyuk', 'cocuk']) for (const tema of ['acik', 'koyu']) { const g = new Set();
      for (const renk of ['zumrut', 'firuze', 'mavi', 'lavanta', 'gul', 'toprak', 'yesil']) {
        Object.assign(S, { mod, tema, renk }); window.SY.sekme('ben'); const s = getComputedStyle(document.body), v = n => s.getPropertyValue('--' + n).trim(); g.add(v('ana'));
        for (const [a, b] of [['ana', 'kart'], ['ana', 'bg'], ['on-ana', 'ana'], ['on-ana', 'ana2'], ['metin', 'kart'], ['metin', 'bg'], ['soluk', 'kart'], ['soluk', 'bg']]) { const o = oran(v(a), v(b)); if (o < 4.5) h.push(`karşıtlık ${mod}/${tema}/${renk} ${a}-${b}: ${o.toFixed(2)}`); }
        const u = oran('#fff', v('ust-bg')); if (u < 4.5) h.push(`karşıtlık ${mod}/${tema}/${renk} üst çubuk: ${u.toFixed(2)}`);
      }
      if (g.size !== 7) h.push(`renk temaları ayrışmıyor: ${mod}/${tema}`); }
    Object.assign(S, { tema: 'oto', renk: 'zumrut' }); return h;
  }));
  // Fotoğraf dosyaları yerinde mi (ekranda geç yüklendikleri için tek tek bakılır)
  (await sayfa.evaluate(() => Object.values(GORSEL).flat().map(g => g.dosya))).forEach(f => { if (!fs.existsSync(path.join(ROOT, f))) kayip.add(f); });
  if (kayip.size) hatalar.push('eksik dosya: ' + [...kayip].join(', '));
  const toplam = await sayfa.evaluate(() => window.SY.TUM.length);
  if (adim !== toplam) hatalar.push(`zincir ${adim}/${toplam} derste kesildi`);
  console.log(`${sayi} ekran çizildi, zincir ${adim}/${toplam} ders, ${hatalar.length} hata`);
  hatalar.slice(0, 15).forEach(h => console.log('  ' + h));
  await tarayici.close(); sunucu.close();
  process.exit(hatalar.length ? 1 : 0);
})();
