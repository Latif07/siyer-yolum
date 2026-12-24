// Signing in, syncing and deleting the account: the app's own code and bulut.js against the fake Firebase SDK.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, go, S, stack, text, day, cloudState } from './harness.mjs';

const MAIL = 'veli@example.test', UID = 'uid-veli', PASS = 'secret123';
const PROFILE = `users/${UID}/profiller/siyer-yolum`;
const users = { [MAIL]: { uid: UID, password: PASS } };
const DELETE_MARK = 'siyer-yolum.v1.silme';

const all = (page) => page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
const has = async (page, re) => page.waitForFunction(([s, f]) => new RegExp(s, f).test(document.body.textContent), [re.source, re.flags]);
const patch = (page, change) => page.evaluate((src) => {
  const c = JSON.parse(localStorage.getItem('fake-cloud'));
  new Function('c', src)(c);
  localStorage.setItem('fake-cloud', JSON.stringify(c));
}, change);
const remote = (data) => ({ veri: JSON.stringify(data) });
const saved = async (page) => JSON.parse((await cloudState(page)).docs[PROFILE].veri);

async function meScreen(options) {
  const page = await visit(options);
  await go(page, 'ben'); await all(page);
  return page;
}
async function signedIn({ docs = {}, fail = [], state = {}, ...rest } = {}) {
  const page = await visit({ state, storage: { 'siyer-yolum.v1.bulut': '1' }, cloud: { users, current: MAIL, docs, fail }, ...rest });
  await go(page, 'ben'); await all(page);
  await has(page, /Hesabın/);
  return page;
}
async function fill(page, mail = MAIL, password = PASS) {
  await page.fill('#eposta', mail);
  await page.fill('#sifre', password);
}

test('creating an account uploads the progress of this phone', async () => {
  const page = await meScreen({ state: { biten: { fil: 1 } }, cloud: {} });
  await fill(page);
  await page.click('#kayit');
  await has(page, /İlerlemen hesabına kaydediliyor/);
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem('fake-cloud')).docs[k], PROFILE);
  assert.equal((await saved(page)).biten.fil, 1);
  assert.equal((await cloudState(page)).docs[PROFILE].eposta, MAIL);
});

test('sign-in errors are explained in Turkish and English', async () => {
  for (const [dil, fail, expected] of [
    ['tr', [], /E-posta veya şifre hatalı/],
    ['en', [], /Wrong email or password/],
    ['tr', [{ op: 'signIn', code: 'auth/too-many-requests' }], /Çok fazla deneme/],
    ['en', [{ op: 'signIn', code: 'auth/something-new' }], /auth\/something-new/],
    ['tr', [{ op: 'signIn', code: 'plain' }], /something odd/],
  ]) {
    const page = await meScreen({ state: { dil }, cloud: { users, fail } });
    await fill(page, MAIL, 'wrong-password');
    await page.click('#giris');
    await has(page, expected);
  }
  const page = await meScreen({ state: {}, cloud: { users, fail: [{ op: 'signUp', code: 'auth/weak-password' }, { op: 'popup', code: 'auth/popup-closed-by-user' }] } });
  await fill(page);
  await page.click('#kayit');
  await has(page, /en az 6 karakter/);
  await all(page);
  await fill(page);
  await page.click('#google');
  await has(page, /iptal edildi/);
});

test('forgotten password needs an address first', async () => {
  const page = await meScreen({ state: {}, cloud: { users } });
  await page.click('#unuttum');
  await has(page, /Önce e-posta adresini yaz/);
  await all(page);
  await page.fill('#eposta', MAIL);
  await page.click('#unuttum');
  await has(page, /sıfırlama e-postası gönderildi/);
  await patch(page, "c.fail = [{ op: 'reset', code: 'auth/invalid-email' }]");
  await page.click('#unuttum');
  await has(page, /adresi geçersiz/);
});

test('Google sign-in', async () => {
  const page = await meScreen({ state: {}, cloud: {} });
  await fill(page);
  await page.click('#google');
  await has(page, /g@example\.test/);
});

test('signing in merges both sides without losing progress', async () => {
  const page = await meScreen({
    state: {
      biten: { fil: 1 }, yildiz: { fil: 3 }, sinav: { s1: 4 }, favori: { fil: 100, sut: 500 }, favSil: { hatice: 900 }, enSeri: 2,
      seri: { gun: 1, son: day(-3) }, tekrar: { 'fil#0': { lvl: 1, due: day(1) } }, gecmis: { [day(0)]: 1 }, yazi: 100,
    },
    cloud: {
      users,
      docs: {
        [PROFILE]: remote({
          yazi: 140, tema: 'koyu', renk: 'not-a-colour', biten: { sut: 1 }, yildiz: { fil: 1, sut: 2 }, sinav: { s1: 2, s2: 5 },
          favori: { hatice: 100, hacer: 200 }, favSil: { sut: 900 }, enSeri: 9, seri: { gun: 6, son: day(-1) },
          tekrar: { 'fil#0': { lvl: 2, due: day(4) } }, gecmis: { [day(0)]: 3 }, gunluk: { tarih: day(0), n: 2, devam: 0 },
        }),
      },
    },
  });
  await fill(page);
  await page.click('#giris');
  await has(page, /İlerlemen hesabına kaydediliyor/);
  await page.waitForFunction(() => window.SY.S.biten.sut === 1);
  const s = await S(page);
  assert.deepEqual([s.yazi, s.tema, s.renk], [140, 'koyu', 'zumrut'], 'settings come from the account, unknown values do not');
  assert.deepEqual(s.biten, { fil: 1, sut: 1 });
  assert.deepEqual(s.yildiz, { fil: 3, sut: 2 });
  assert.deepEqual(s.sinav, { s1: 4, s2: 5 });
  assert.deepEqual(s.favori, { fil: 100, hacer: 200 }, 'the later of save and remove wins');
  assert.deepEqual([s.seri.gun, s.enSeri, s.gunluk.n, s.tekrar['fil#0'].lvl, s.gecmis[day(0)]], [6, 9, 2, 2, 3]);
});

test('a newer reset wins over older progress, on either side', async () => {
  const docs = (data) => ({ [PROFILE]: remote(data) });
  const newerThere = await signedIn({ state: { biten: { fil: 1 } }, docs: docs({ sifirT: 500, biten: { sut: 1 } }) });
  await newerThere.waitForFunction(() => window.SY.S.sifirT === 500);
  assert.deepEqual((await S(newerThere)).biten, { sut: 1 });
  const newerHere = await signedIn({ state: { sifirT: 900, biten: { fil: 1 } }, docs: docs({ sifirT: 500, biten: { sut: 1 } }) });
  await newerHere.waitForFunction((k) => JSON.parse(JSON.parse(localStorage.getItem('fake-cloud')).docs[k].veri).sifirT === 900, PROFILE);
  assert.deepEqual((await saved(newerHere)).biten, { fil: 1 });
});

test('changes are uploaded later; a failed upload is retried when back online', async () => {
  const page = await signedIn();
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem('fake-cloud')).docs[k], PROFILE);
  await patch(page, "c.fail = [{ op: 'setDoc', code: 'unavailable', times: 1 }]");
  await page.click('[data-y="120"]');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('fake-cloud')).fail[0].times === 0);
  await go(page, 'ben');
  await has(page, /Eşitlenemedi/);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForFunction((k) => JSON.parse(JSON.parse(localStorage.getItem('fake-cloud')).docs[k].veri).yazi === 120, PROFILE);
});

test('a failed download shows as not synced; an account deleted elsewhere signs out', async () => {
  const broken = await signedIn({ fail: [{ op: 'getDoc', code: 'unavailable' }] });
  await has(broken, /Eşitlenemedi/);
  const gone = await visit({ state: {}, storage: { 'siyer-yolum.v1.bulut': '1' }, cloud: { users, current: MAIL, fail: [{ op: 'reload', code: 'auth/user-token-expired' }] } });
  await has(gone, /Oturum kapandı/);
  assert.deepEqual(Object.keys((await cloudState(gone)).docs), [], 'nothing is re-created');
});

test('signing out stops syncing; deleting cloud data needs two taps', async () => {
  const page = await signedIn({ docs: { [PROFILE]: remote({}) } });
  await page.click('#cikis');
  await has(page, /Hesabını bağla/);
  assert.equal(await page.evaluate(() => localStorage.getItem('siyer-yolum.v1.bulut')), '0');

  const other = await signedIn({ state: { biten: { fil: 1 } }, docs: { [PROFILE]: remote({}) } });
  await other.waitForFunction((k) => JSON.parse(JSON.parse(localStorage.getItem('fake-cloud')).docs[k].veri).biten, PROFILE);
  await other.click('#veri-sil');
  assert.ok((await cloudState(other)).docs[PROFILE]);
  await all(other);
  await other.click('#veri-sil');
  await has(other, /Buluttaki veriler silindi/);
  assert.equal((await cloudState(other)).docs[PROFILE], undefined);
  assert.equal((await S(other)).biten.fil, 1);

  const failing = await signedIn({ fail: [{ op: 'deleteDoc', code: 'unavailable' }] });
  await failing.click('#veri-sil'); await all(failing);
  await failing.click('#veri-sil');
  await has(failing, /Silinemedi/);
});

// ------------------------------------------------------------------ deleting the whole account
const account = () => ({
  [`users/${UID}`]: remote({ siniflar: [{ kod: 'ABC123' }] }),
  [PROFILE]: remote({}),
  [`users/${UID}/profiller/child`]: remote({ joinedCodes: ['DEF456', 'bad/code'], sinif: { kod: 'ABC123' } }),
  [`classes/ABC123/ogrenciler/${UID}`]: {},
  'classes/ABC123/dinletme/r1': { ogrUid: UID },
  'classes/ABC123/dinletme/r2': { ogrUid: UID },
  'classes/ABC123/dinletme/r3': { ogrUid: 'someone-else' },
  'classes/XYZ/ogrenciler/someone-else': {},
});
const LEFT = ['classes/ABC123/dinletme/r3', 'classes/XYZ/ogrenciler/someone-else'];

async function deletion(options = {}) {
  const page = await signedIn({ docs: account(), ...options });
  await page.click('#hesap-sil');
  assert.match(await stack(page), /hesapSil$/);
  return page;
}
async function confirm(page, password = PASS, alsoLocal = false) {
  if (password !== null) await page.fill('#hs-sifre', password);
  await page.check('#hs-onay');
  if (alsoLocal) await page.check('#hs-yerel');
  await page.click('#hs-sil');
}
const hsError = async (page, re) => page.waitForFunction(([s]) => new RegExp(s).test(document.querySelector('#hs-hata')?.textContent || ''), [re.source]);

test('app: deleting the account removes the data of both apps and nothing else', async () => {
  const page = await deletion({ state: { biten: { fil: 1 } } });
  assert.equal(await page.isDisabled('#hs-sil'), true);
  await page.check('#hs-onay');
  await page.click('#hs-sil');
  await hsError(page, /Şifreni yaz/);
  await confirm(page, PASS, true);
  await has(page, /Hesabın silindi/);
  const c = await cloudState(page);
  assert.deepEqual(Object.keys(c.docs).sort(), LEFT);
  assert.deepEqual(c.users, {});
  assert.deepEqual((await S(page)).biten, {});
});

test('app: wrong password, cancel, and teachers of a class are stopped', async () => {
  const page = await deletion();
  await confirm(page, 'nope-nope');
  await hsError(page, /Şifre hatalı.*Hesabın silinmedi/);
  await page.click('#hs-vaz');
  await page.waitForFunction(() => !/hesapSil/.test(window.SY.durum().map((x) => x[0]).join()));

  const teacher = await deletion({ docs: { ...account(), 'classes/MINE': { hocaUid: UID, ad: 'Cumartesi' } } });
  await has(teacher, /Hocası olduğun sınıf var: Cumartesi/);
  await teacher.check('#hs-onay');
  assert.equal(await teacher.isDisabled('#hs-sil'), true);
  assert.ok((await cloudState(teacher)).docs[PROFILE]);
});

test('app: classes cannot be checked offline; ticking the box tries again', async () => {
  const page = await deletion({ fail: [{ op: 'getDocsFromServer', code: 'unavailable', times: 1 }] });
  await hsError(page, /İnternet bağlantısı yok/);
  await page.check('#hs-onay');
  await page.waitForFunction(() => !document.querySelector('#hs-sil').disabled);
});

test('app: unreadable records need a second confirmation', async () => {
  const page = await deletion({ docs: { ...account(), [`users/${UID}`]: { veri: '{broken' } } });
  await confirm(page);
  await hsError(page, /okunamadı/);
  assert.ok((await cloudState(page)).docs[PROFILE], 'nothing was deleted');
  await page.click('#hs-sil');
  await has(page, /Hesabın silindi/);
});

test('app: a half-done deletion pauses sync and can be finished', async () => {
  const page = await deletion({ fail: [{ op: 'deleteUser', code: 'permission-denied' }] });
  await confirm(page);
  await hsError(page, /izin verilmedi.*Verilerinin bir kısmı silinmiş/);
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), DELETE_MARK), UID);
  await page.click('#hs-vaz');
  await go(page, 'ben');
  await has(page, /Hesap silme yarım kaldı/);
  assert.equal((await cloudState(page)).docs[PROFILE], undefined, 'deleted data is not uploaded again');
  await patch(page, 'c.fail = []');
  await page.click('#hesap-sil');
  await confirm(page);
  await has(page, /Hesabın silindi/);
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), DELETE_MARK), null);
});

test('app: lost answers, expired confirmation and a password changed elsewhere', async () => {
  const lost = await deletion({ fail: [{ op: 'deleteUser', code: 'auth/network-request-failed', after: true }] });
  await confirm(lost);
  await has(lost, /Hesabın silindi/);

  const unknown = await deletion({ fail: [{ op: 'deleteUser', code: 'auth/network-request-failed' }] });
  await patch(unknown, "c.fail.push({ op: 'reload', code: 'auth/network-request-failed' })");
  await confirm(unknown);
  await hsError(unknown, /silinmiş olabilir/);

  const stale = await deletion({ fail: [{ op: 'deleteUser', code: 'auth/requires-recent-login', times: 1 }] });
  await confirm(stale);
  await has(stale, /Hesabın silindi/);

  const half = await deletion({ storage: { 'siyer-yolum.v1.bulut': '1', [DELETE_MARK]: UID } });
  await patch(half, 'delete c.users["veli@example.test"]');
  await confirm(half, PASS);
  await has(half, /Hesabın silindi/);
});

test('app: a Google account confirms with Google', async () => {
  const google = { 'g@example.test': { uid: 'uid-g', provider: 'google.com' } };
  const page = await visit({ state: {}, storage: { 'siyer-yolum.v1.bulut': '1' }, cloud: { users: google, current: 'g@example.test' } });
  await go(page, 'ben'); await all(page);
  await page.click('#hesap-sil');
  assert.match(await text(page), /Google hesabını bir kez daha/);
  await confirm(page, null);
  await has(page, /Hesabın silindi/);
});

test('the deletion screen without a session falls back to "Me"', async () => {
  const page = await visit({ state: {} });
  await go(page, 'hesapSil');
  assert.match(await text(page), /İlerlemen/);
});

// ------------------------------------------------------------------ hesap-sil.html (deletion from the web)
const web = (options = {}) => visit({ path: 'hesap-sil.html?dil=tr', cloud: { users, docs: account(), ...options.cloud }, storage: options.storage });
const webError = async (page, re) => page.waitForFunction(([s]) => new RegExp(s).test(document.querySelector('#hata')?.textContent || ''), [re.source]);
async function webSignIn(page, password = PASS) {
  await page.fill('#e', MAIL);
  await page.fill('#p', password);
  await page.click('#g button:not([type])');
}

test('web: sign in, confirm, and the account is gone', async () => {
  const page = await web();
  await webSignIn(page, 'nope-nope');
  await webError(page, /hatalı/);
  await webSignIn(page);
  await page.check('#ok');
  await page.click('#sil');
  await has(page, /Hesabın silindi/);
  assert.deepEqual(Object.keys((await cloudState(page)).docs).sort(), LEFT);
});

test('web: an existing session asks for the password; cancel signs out', async () => {
  const page = await web({ cloud: { current: MAIL } });
  await page.fill('#p', 'nope-nope');
  await page.check('#ok');
  await page.click('#sil');
  await webError(page, /Şifre hatalı.*Hesabın silinmedi/);
  await page.click('#vaz');
  await page.waitForSelector('#goo');
});

test('web: password reset and Google; English by parameter or browser language', async () => {
  const page = await web();
  await page.click('#un');
  await webError(page, /Önce e-posta/);
  await page.fill('#e', MAIL);
  await page.click('#un');
  await webError(page, /gönderildi/);
  await patch(page, "c.fail = [{ op: 'reset', code: 'auth/invalid-email' }, { op: 'popup', code: 'auth/popup-blocked' }]");
  await page.click('#un');
  await webError(page, /geçersiz/);
  await page.click('#goo');
  await webError(page, /engellendi/);
  await patch(page, 'c.fail = []');
  await page.click('#goo');
  await page.waitForSelector('#ok');
  assert.match(await text(page, '#f'), /Google hesabını bir kez daha/);
  await page.click('#dil');
  await has(page, /delete your account/);
  assert.match(page.url(), /dil=en/);
  await has(await visit({ path: 'hesap-sil.html', locale: 'en-US', cloud: {} }), /delete your account/);
});

test('web: teachers are stopped, half-done deletion is remembered and finished', async () => {
  const teacher = await web({ cloud: { current: MAIL, docs: { 'classes/MINE': { hocaUid: UID, ad: 'Cumartesi' } } } });
  await has(teacher, /Hocası olduğun sınıf var: Cumartesi/);

  const page = await web({ cloud: { current: MAIL, fail: [{ op: 'deleteUser', code: 'permission-denied' }] } });
  await page.fill('#p', PASS);
  await page.check('#ok');
  await page.click('#sil');
  await webError(page, /Verilerinin bir kısmı silinmiş/);
  await page.reload();
  await webError(page, /yarım kaldı/);
  await patch(page, 'c.fail = []');
  await page.fill('#p', PASS);
  await page.check('#ok');
  await page.click('#sil');
  await has(page, /Hesabın silindi/);
});

test('web: a list of classes that fails to load can be retried; a load failure is explained', async () => {
  const page = await web({ cloud: { current: MAIL, fail: [{ op: 'getDocsFromServer', code: 'unavailable', times: 1 }] } });
  await webError(page, /Tekrar denemek/);
  await page.check('#ok');
  await page.waitForFunction(() => !document.querySelector('#sil').disabled);

  const broken = await visit({ path: 'gizlilik.html', cloud: {} });
  await broken.context().route('**/js/bulut.js', (r) => r.abort());
  await broken.goto(broken.url().replace('gizlilik.html', 'hesap-sil.html'));
  await has(broken, /Açılamadı/);
});
