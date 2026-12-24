// Hesap silme testi: yerel Firebase emülatörü ve gerçek kurallarla (Kur'an Yolum deposundaki firestore.rules). Gerçek Firebase'e bağlanmaz.
// firebase.json (auth 9099, firestore 8080) ve firestore.rules bulunan klasörde: npx firebase-tools@14 emulators:exec --project demo-siyer "node <depo>/tools/test/hesap-sil.js"
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../www'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
if (!process.env.FIRESTORE_EMULATOR_HOST) { console.log('emülatör yok: emulators:exec ile çalıştır'); process.exit(2); }
const PRJ = 'demo-siyer'; // "demo-" projeleri yalnız emülatörde vardır
const FS = `http://127.0.0.1:8080/v1/projects/${PRJ}/databases/(default)/documents`, SAHIP = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const hatalar = [], bekle = (ad, ok) => { if (!ok) hatalar.push(ad); };
const j = (u, o) => fetch(u, o).then(r => r.json());
const yaz = async (yol, v) => { const r = await fetch(`${FS}/${yol}`, { method: 'PATCH', headers: SAHIP, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, { stringValue: x }])) }) }); if (!r.ok) throw new Error(yol + ' ' + r.status); };
const sil = yol => fetch(`${FS}/${yol}`, { method: 'DELETE', headers: SAHIP });
const var_ = yol => fetch(`${FS}/${yol}`, { headers: SAHIP }).then(r => r.ok);
const hesap = e => j('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, password: '123456', returnSecureToken: true }) }).then(r => r.localId);
const hesaplar = () => j(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PRJ}/accounts:query`, { method: 'POST', headers: SAHIP, body: '{}' }).then(r => (r.userInfo || []).map(u => u.email));
// k kullanıcısı: iki uygulamanın kaydı, çocuk profili, öğrenci olduğu sınıf ve hocası olduğu sınıf
async function kur(ad, baska) {
  const u = await hesap(ad + '@test.tr'), D = ad + 'DERS', H = ad + 'HOCA';
  await yaz(`users/${u}`, { veri: JSON.stringify({ joinedCodes: [D] }), eposta: ad + '@test.tr' });
  await yaz(`users/${u}/profiller/siyer-yolum`, { veri: JSON.stringify({ biten: { fil: 1 } }) }); await yaz(`users/${u}/profiller/p2`, { veri: '{}' });
  await yaz(`classes/${D}`, { hocaUid: baska, ad: 'Başkasının sınıfı' }); await yaz(`classes/${H}`, { hocaUid: u, ad: 'Benim <b>sınıfım' });
  for (const c of [D, H]) for (const o of [u, baska]) { await yaz(`classes/${c}/ogrenciler/${o}`, { ad: 'x' }); for (const n of [1, 2]) await yaz(`classes/${c}/dinletme/${o}${n}`, { ogrUid: o, ses: 'a' }); }
  // hocası olduğu sınıf kendiliğinden silinmez: hesap silinmeden önce Kur'an Yolum'da kapatılır
  const sinif = [`classes/${H}`, `classes/${H}/ogrenciler/${baska}`, `classes/${H}/dinletme/${baska}1`];
  return { u, D, H, sinif, kapat: async () => { for (const c of ['ogrenciler', 'dinletme']) for (const o of c === 'ogrenciler' ? [u, baska] : [u + 1, u + 2, baska + 1, baska + 2]) await sil(`classes/${H}/${c}/${o}`); await sil(`classes/${H}`); }, eposta: ad + '@test.tr', silinen: [`users/${u}`, `users/${u}/profiller/siyer-yolum`, `users/${u}/profiller/p2`, `classes/${D}/ogrenciler/${u}`, `classes/${D}/dinletme/${u}1`, `classes/${D}/dinletme/${u}2`, ], kalan: [`users/${baska}`, `classes/${D}`, `classes/${D}/ogrenciler/${baska}`, `classes/${D}/dinletme/${baska}1`] };
}
async function denetle(ad, k, silindi) {
  const e = await hesaplar(); bekle(`${ad}: hesap ${silindi ? 'duruyor' : 'silinmiş'}`, e.includes(k.eposta) !== silindi);
  for (const y of k.silinen) bekle(`${ad}: ${y} ${silindi ? 'silinmedi' : 'yanlışlıkla silindi'}`, await var_(y) !== silindi);
  for (const y of k.kalan) bekle(`${ad}: başkasının verisi silindi ${y}`, await var_(y));
}
(async () => {
  const sunucu = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(c => sunucu.listen(0, c));
  const url = `http://localhost:${sunucu.address().port}/`, t = await chromium.launch();
  const kod = fs.readFileSync(ROOT + '/js/bulut.js', 'utf8').replace('  createUserWithEmailAndPassword,', '  connectAuthEmulator, createUserWithEmailAndPassword,').replace('import { getFirestore,', 'import { connectFirestoreEmulator, getFirestore,').replace('const db = getFirestore(app);', "const db = getFirestore(app); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080);");
  const ayar = fs.readFileSync(ROOT + '/js/firebase-config.js', 'utf8').replace(/projectId:\s*'[^']+'/, `projectId: '${PRJ}'`);
  const cihaz = async () => {
    const c = await t.newContext({ serviceWorkers: 'block', locale: 'tr-TR', viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(15000);
    p.on('pageerror', e => hatalar.push('pageerror: ' + e.message));
    await p.route(u => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), r => r.abort()); // gerçek sunuculara hiçbir istek gitmesin
    await p.route('**/js/bulut.js', r => r.fulfill({ contentType: 'text/javascript', body: kod })); await p.route('**/js/firebase-config.js', r => r.fulfill({ contentType: 'text/javascript', body: ayar })); return p;
  };
  const gir = async (p, e) => { await p.goto(url); await p.evaluate(() => { window.SY.S.hosgeldin = 1; window.SY.S.mod = 'buyuk'; window.SY.sekme('ben'); }); await p.fill('#eposta', e); await p.fill('#sifre', '123456'); await p.click('#giris'); await p.waitForSelector('#hesap-sil'); await p.waitForTimeout(600); };
  const baska = await hesap('baska@test.tr'); await yaz(`users/${baska}`, { veri: '{}' });
  const [a, w] = [await kur('a', baska), await kur('w', baska)];
  const resim = process.env.RESIM;
  // Uygulama: yanlış şifre hiçbir şeyi silmez; doğru şifre hepsini siler; ikinci cihaz açılınca çıkış yapar ve kaydı geri yüklemez
  const uygulama = async () => {
    const p = await cihaz(), p2 = await cihaz(); await gir(p, a.eposta); await gir(p2, a.eposta);
    bekle('ilerleme gelmedi', await p.evaluate(() => !!window.SY.S.biten.fil));
    await p.click('#hesap-sil'); await p.waitForSelector('#hs-sinif:not([hidden])');
    bekle('sınıf adı kaçırılmamış', (await p.textContent('#hs-sinif')).includes('Benim <b>sınıfım')); bekle('onaysız düğme açık', await p.isDisabled('#hs-sil'));
    // sınıf hocası: hiçbir şey silinmez, düğme kapalı kalır; arayüz atlansa da bulut.js reddeder
    await p.check('#hs-onay'); await p.waitForTimeout(500); bekle('hocada düğme açık', await p.isDisabled('#hs-sil'));
    if (resim) await p.screenshot({ path: resim + '/hoca.png', fullPage: true });
    bekle('hoca reddedilmedi', /sınıf/.test(await p.evaluate(() => window.Bulut.hesapSil('123456').then(() => '', e => e.yarim ? 'yarim' : e.message))));
    await denetle('hoca', a, false); for (const y of a.sinif) bekle('hoca: sınıf silindi ' + y, await var_(y));
    await a.kapat(); await p.uncheck('#hs-onay'); await p.check('#hs-onay'); await p.waitForSelector('#hs-sinif[hidden]', { state: 'attached' });
    await p.fill('#hs-sifre', 'yanlis1'); if (resim) await p.screenshot({ path: resim + '/uyg.png', fullPage: true });
    await p.click('#hs-sil'); await p.waitForFunction(() => /Şifre hatalı.*silinmedi/.test(document.querySelector('#hs-hata').textContent)); await denetle('yanlış şifre', a, false);
    await p.fill('#hs-sifre', '123456'); await p.click('#hs-sil'); await p.waitForSelector('#hesap-form'); await p.waitForTimeout(1900); await denetle('uygulama', a, true);
    bekle('silme izi kaldı', await p.evaluate(() => localStorage.getItem('siyer-yolum.v1.silme') === null));
    bekle('telefondaki ilerleme silindi', await p.evaluate(() => !!window.SY.S.biten.fil && localStorage.getItem('siyer-yolum.v1.bulut') === '0'));
    await p2.reload(); await p2.waitForFunction(() => localStorage.getItem('siyer-yolum.v1.bulut') === '0'); await p2.waitForTimeout(1900); await denetle('ikinci cihaz', a, true);
  };
  // Web sayfası: silme yarıda kalırsa söyler, tekrar denenince biter
  const web = async () => {
    const p = await cihaz(); await p.goto(url + 'hesap-sil.html'); await p.fill('#e', w.eposta); await p.fill('#p', '123456'); if (resim) await p.screenshot({ path: resim + '/web1.png', fullPage: true });
    await p.click('#g button:not([type])'); await p.waitForSelector('#sinif:not([hidden])'); await p.check('#ok'); bekle('web: hocada düğme açık', await p.isDisabled('#sil')); await w.kapat(); await p.uncheck('#ok'); await p.check('#ok'); if (resim) await p.screenshot({ path: resim + '/web2.png', fullPage: true });
    await p.route('**/accounts:delete*', r => r.abort()); await p.click('#sil'); await p.waitForFunction(() => /bir kısmı/.test(document.querySelector('#hata').textContent));
    bekle('yarım silmede hesap gitti', (await hesaplar()).includes(w.eposta)); await p.unroute('**/accounts:delete*');
    // yarım kalmışken uygulama açılınca silinen veri yeniden yüklenmez, kullanıcıya söylenir
    const u2 = await cihaz(); await u2.goto(url); await u2.evaluate(u => localStorage.setItem('siyer-yolum.v1.silme', u), w.u); await gir(u2, w.eposta); await u2.waitForTimeout(1900);
    bekle('yarım silme uyarısı yok', /yarım kaldı/.test(await u2.textContent('#app'))); bekle('yarım silmede veri geri yüklendi', !await var_(`users/${w.u}/profiller/siyer-yolum`));
    // telefondaki ilerlemeyi de sil seçeneği
    await u2.evaluate(() => { window.SY.S.biten.fil = 1; }); await u2.click('#hesap-sil'); await u2.fill('#hs-sifre', '123456'); await u2.check('#hs-onay'); await u2.check('#hs-yerel');
    await u2.route('**/accounts:delete*', r => r.abort()); await u2.click('#hs-sil'); await u2.waitForFunction(() => /bir kısmı/.test(document.querySelector('#hs-hata').textContent));
    bekle('hata sonrası telefondaki ilerleme silindi', await u2.evaluate(() => !!window.SY.S.biten.fil)); await u2.unroute('**/accounts:delete*');
    // yerel silme ayrı hesapla denenir (w web sayfasında bitirilir)
    const y = await kur('y', baska); await y.kapat(); const u3 = await cihaz(); await gir(u3, y.eposta);
    await u3.click('#hesap-sil'); await u3.fill('#hs-sifre', '123456'); await u3.check('#hs-onay'); await u3.check('#hs-yerel'); await u3.click('#hs-sil'); await u3.waitForSelector('#hesap-form');
    bekle('telefondaki ilerleme silinmedi', await u3.evaluate(() => !window.SY.S.biten.fil && !(localStorage.getItem('siyer-yolum.v1') || '').includes('"fil"'))); await denetle('yerel', y, true);
    await p.click('#sil'); await p.waitForSelector('[role=status]'); await denetle('web', w, true); if (resim) await p.screenshot({ path: resim + '/web3.png', fullPage: true });
    const en = await cihaz(); await en.goto(url + 'hesap-sil.html?dil=en'); await en.waitForSelector('#e'); bekle('İngilizce sayfa', /delete your account/.test(await en.textContent('h1')) && !/[şğıİ]/.test((await en.textContent('#s')).replace(/Kur’an Yolum|Siyer Yolum/g, '')));
  };
  // Açık kalan ikinci cihazda değişiklik yapılınca silinen kayıt yeniden oluşmaz
  const acikCihaz = async () => {
    const k = await kur('s', baska); await k.kapat(); const p = await cihaz(), p2 = await cihaz(); await gir(p, k.eposta); await gir(p2, k.eposta);
    await p.click('#hesap-sil'); await p.fill('#hs-sifre', '123456'); await p.check('#hs-onay'); await p.click('#hs-sil'); await p.waitForSelector('#hesap-form'); await denetle('açık cihaz', k, true);
    await p2.click('[data-y="120"]'); await p2.waitForSelector('#hesap-form'); await p2.waitForTimeout(2500); await denetle('açık cihazda değişiklik', k, true);
  };
  // Telefondaki Kur'an Yolum kodları; okunamayan kayıt; silme yanıtının kaybolması
  const kodlar = async () => {
    const k = await kur('k', baska); await k.kapat(); const Y = 'kYEREL';
    await yaz(`classes/${Y}`, { hocaUid: baska, ad: 'x' }); await yaz(`classes/${Y}/ogrenciler/${k.u}`, { ad: 'x' }); await yaz(`classes/${Y}/dinletme/${k.u}9`, { ogrUid: k.u, ses: 'a' });
    k.silinen.push(`classes/${Y}/ogrenciler/${k.u}`, `classes/${Y}/dinletme/${k.u}9`);
    const p = await cihaz(); await gir(p, k.eposta);
    await p.evaluate(y => { localStorage.setItem('tecvid-ogren.v1.p9', JSON.stringify({ joinedCodes: [y] })); localStorage.setItem('tecvid-ogren.v1', '{bozuk'); }, Y);
    await p.click('#hesap-sil'); await p.fill('#hs-sifre', '123456'); await p.check('#hs-onay'); await p.click('#hs-sil');
    await p.waitForFunction(() => /okunamadı.*silinmedi/.test(document.querySelector('#hs-hata').textContent)); await denetle('okunamayan kayıt', k, false);
    await p.route('**/accounts:delete*', async r => { await r.fetch(); await r.abort(); });
    await p.click('#hs-sil'); await p.waitForSelector('#hesap-form'); await p.waitForTimeout(3000); await denetle('yanıt kayboldu', k, true);
    bekle('yanıt kayboldu: iz kaldı', await p.evaluate(() => localStorage.getItem('siyer-yolum.v1.silme') === null));
  };
  // Yanıt kayboldu ve o anda hesap da sorgulanamadı: "silinmiş olabilir" denir, sonraki deneme bunu anlar
  const belirsiz = async () => {
    const k = await kur('b', baska); await k.kapat(); const p = await cihaz(); await gir(p, k.eposta);
    await p.click('#hesap-sil'); await p.fill('#hs-sifre', '123456'); await p.check('#hs-onay');
    let kopuk = false;
    await p.route('**/accounts:delete*', async r => { await r.fetch(); kopuk = true; await r.abort(); }); await p.route('**/accounts:lookup*', r => kopuk ? r.abort() : r.continue());
    await p.click('#hs-sil'); await p.waitForFunction(() => /silinmiş olabilir/.test(document.querySelector('#hs-hata').textContent)); kopuk = false;
    await p.click('#hs-sil'); await p.waitForSelector('#hesap-form'); await p.waitForTimeout(1000); await denetle('belirsiz', k, true);
    bekle('belirsiz: iz kaldı', await p.evaluate(() => localStorage.getItem('siyer-yolum.v1.silme') === null));
  };
  // Web: yarım silmeden sonra "Vazgeç ve çıkış yap" izi kaldırır
  const vazgec = async () => {
    const k = await kur('v', baska); await k.kapat(); const p = await cihaz(); await p.goto(url + 'hesap-sil.html');
    await p.evaluate(u => localStorage.setItem('siyer-yolum.v1.silme', u), k.u); await p.fill('#e', k.eposta); await p.fill('#p', '123456'); await p.click('#g button:not([type])');
    await p.waitForSelector('#ok'); bekle('web: yarım uyarısı yok', /yarım kaldı/.test(await p.textContent('#hata'))); await p.click('#vaz'); await p.waitForSelector('#e');
    bekle('web: vazgeçince iz kaldı', await p.evaluate(() => localStorage.getItem('siyer-yolum.v1.silme') === null)); await denetle('vazgeç', k, false);
  };
  for (const r of await Promise.allSettled([uygulama(), web(), acikCihaz(), kodlar(), vazgec(), belirsiz()])) if (r.status === 'rejected') hatalar.push(String(r.reason.message).slice(0, 400));
  bekle('başkasının hesabı', (await hesaplar()).includes('baska@test.tr'));
  console.log(`hesap silme: ${hatalar.length} hata`); hatalar.forEach(h => console.log('  ' + h)); await t.close(); sunucu.close(); process.exit(hatalar.length ? 1 : 0);
})();
