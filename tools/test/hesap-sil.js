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
  return { u, D, H, eposta: ad + '@test.tr', silinen: [`users/${u}`, `users/${u}/profiller/siyer-yolum`, `users/${u}/profiller/p2`, `classes/${D}/ogrenciler/${u}`, `classes/${D}/dinletme/${u}1`, `classes/${D}/dinletme/${u}2`, `classes/${H}`, `classes/${H}/ogrenciler/${baska}`, `classes/${H}/dinletme/${baska}1`], kalan: [`users/${baska}`, `classes/${D}`, `classes/${D}/ogrenciler/${baska}`, `classes/${D}/dinletme/${baska}1`] };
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
    bekle('sınıf adı kaçırılmadı', (await p.textContent('#hs-sinif')).includes('Benim <b>sınıfım')); bekle('onaysız düğme açık', await p.isDisabled('#hs-sil'));
    await p.fill('#hs-sifre', 'yanlis1'); await p.check('#hs-onay'); if (resim) await p.screenshot({ path: resim + '/uyg.png', fullPage: true });
    await p.click('#hs-sil'); await p.waitForFunction(() => /Şifre hatalı.*silinmedi/.test(document.querySelector('#hs-hata').textContent)); await denetle('yanlış şifre', a, false);
    await p.fill('#hs-sifre', '123456'); await p.click('#hs-sil'); await p.waitForSelector('#hesap-form'); await p.waitForTimeout(1900); await denetle('uygulama', a, true);
    bekle('telefondaki ilerleme silindi', await p.evaluate(() => !!window.SY.S.biten.fil && localStorage.getItem('siyer-yolum.v1.bulut') === '0'));
    await p2.reload(); await p2.waitForFunction(() => localStorage.getItem('siyer-yolum.v1.bulut') === '0'); await p2.waitForTimeout(1900); await denetle('ikinci cihaz', a, true);
  };
  // Web sayfası: silme yarıda kalırsa söyler, tekrar denenince biter
  const web = async () => {
    const p = await cihaz(); await p.goto(url + 'hesap-sil.html'); await p.fill('#e', w.eposta); await p.fill('#p', '123456'); if (resim) await p.screenshot({ path: resim + '/web1.png', fullPage: true });
    await p.click('#g button:not([type])'); await p.waitForSelector('#sinif:not([hidden])'); await p.check('#ok'); if (resim) await p.screenshot({ path: resim + '/web2.png', fullPage: true });
    await p.route('**/accounts:delete*', r => r.abort()); await p.click('#sil'); await p.waitForFunction(() => /bir kısmı/.test(document.querySelector('#hata').textContent));
    bekle('yarım silmede hesap gitti', (await hesaplar()).includes(w.eposta)); await p.unroute('**/accounts:delete*');
    await p.click('#sil'); await p.waitForSelector('[role=status]'); await denetle('web', w, true); if (resim) await p.screenshot({ path: resim + '/web3.png', fullPage: true });
    const en = await cihaz(); await en.goto(url + 'hesap-sil.html?dil=en'); await en.waitForSelector('#e'); bekle('İngilizce sayfa', /delete your account/.test(await en.textContent('h1')) && !/[şğıİ]/.test((await en.textContent('#s')).replace(/Kur’an Yolum|Siyer Yolum/g, '')));
  };
  for (const r of await Promise.allSettled([uygulama(), web()])) if (r.status === 'rejected') hatalar.push(String(r.reason.message).slice(0, 400));
  bekle('başkasının hesabı', (await hesaplar()).includes('baska@test.tr'));
  console.log(`hesap silme: ${hatalar.length} hata`); hatalar.forEach(h => console.log('  ' + h)); await t.close(); sunucu.close(); process.exit(hatalar.length ? 1 : 0);
})();
