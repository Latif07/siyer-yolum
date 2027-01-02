// The "Me" screen, child profiles, the privacy page and the Android app's extras.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, go, push, S, stack, text, day, passGate } from './harness.mjs';

const openGroups = (page) => page.evaluate(() => document.querySelectorAll('details.grup').forEach((d) => { d.open = true; }));
const settings = async (options) => { const page = await visit(options); await go(page, 'ben'); await openGroups(page); return page; };

test('settings are stored and applied', async () => {
  const page = await settings({ state: {} });
  await page.click('[data-y="140"]');
  await page.click('[data-t="koyu"]');
  await page.click('[data-r="gul"]');
  await page.click('[data-hed="3"]');
  await page.click('[data-lim="5"]');
  const s = await S(page);
  assert.deepEqual([s.yazi, s.tema, s.renk, s.hedef, s.limit], [140, 'koyu', 'gul', 3, 5]);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.style.fontSize, document.documentElement.dataset.tema, document.documentElement.dataset.renk]), ['140%', 'koyu', 'gul']);
  await page.click('[data-t="oto"]');
  await page.click('[data-r="zumrut"]');
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.tema, document.documentElement.dataset.renk]), [undefined, undefined]);
  await page.click('[data-m="cocuk"]');
  assert.equal((await S(page)).mod, 'cocuk');
  await page.click('#ebv');
  await passGate(page);
  await openGroups(page);
  await page.click('[data-m="buyuk"]');
  await page.click('[data-dil="en"]');
  assert.match(await text(page), /Text size/i);
  await page.click('[data-dil="tr"]');
});

test('badges, weekly summary and saved lessons reflect what was done', async () => {
  const page = await settings({ state: { favori: { fil: 1 }, biten: { fil: 1, sut: 1, hatice: 1, hacer: 1, vahiy: 1 }, seri: { gun: 3, son: day(0) }, gecmis: { [day(0)]: 2, [day(-6)]: 1, [day(-7)]: 9 }, tekrar: { 'fil#0': { lvl: 0, due: day(-1) }, 'nope#0': { lvl: 0, due: day(5) } } } });
  const body = await page.locator('#app').textContent();
  assert.match(body, /3 günlük seri/);
  assert.match(body, /3 ders tamamlandı \(son 7 gün\)/);
  assert.match(body, /1 tekrar sorusu bekliyor/);
  assert.match(body, /Tekrar edilmesi iyi olabilecek konular: .*nope/);
  assert.ok((await page.locator('.rozet.kazanildi').count()) >= 3);
  await page.locator('.ara-sonuc').first().click();
  assert.match(await stack(page), /ben>ders$/);
});

test('reset needs two taps and keeps saved lessons', async () => {
  const page = await settings({ state: { favori: { fil: 1 }, biten: { fil: 1 }, seri: { gun: 2, son: day(0) } } });
  await page.click('#sifirla');
  assert.equal((await S(page)).biten.fil, 1);
  await openGroups(page);
  await page.click('#sifirla');
  const s = await S(page);
  assert.deepEqual([s.biten, s.seri.gun, s.favori.fil], [{}, 0, 1]);
  assert.ok(s.sifirT > 0);
});

test('photos can be downloaded for offline use', async () => {
  const page = await settings({ state: {} });
  await page.click('#cevrimdisi');
  await page.waitForFunction(() => /fotoğraf kaydedildi/.test(document.querySelector('.toast')?.textContent || ''), null, { timeout: 20000 });
});

test('kids see little on "Me"; the parent area asks a sum', async () => {
  const page = await visit({ state: { mod: 'cocuk', favori: { fil: 1 } } });
  await go(page, 'ben');
  assert.equal(await page.locator('[data-dil]').count(), 0);
  await page.click('[data-r="mavi"]');
  await page.click('#ebv');
  await passGate(page);
  assert.ok(await page.locator('[data-dil]').count());
  await go(page, 'ana'); await go(page, 'ben');
  assert.equal(await page.locator('[data-dil]').count(), 0, 'asks again after leaving');
  await page.locator('.ara-sonuc').first().click();
  assert.match(await stack(page), /ders$/);
});

test('child profiles keep separate progress and are removed with two taps', async () => {
  const page = await visit({ state: { biten: { fil: 1 } } });
  await go(page, 'ben');
  await page.click('[data-git="profil"]');
  await page.click('[data-p=""]');
  await page.fill('#pro-ad', '   ');
  await page.click('#pro-form button');
  await page.fill('#pro-ad', 'Ali');
  await Promise.all([page.waitForEvent('load'), page.click('#pro-form button')]);
  assert.equal((await S(page)).mod, 'cocuk');
  assert.deepEqual((await S(page)).biten, {});
  assert.match(await text(page, '.ust'), /Ali/);
  await go(page, 'ben');
  assert.equal(await page.locator('[data-git="profil"]').count(), 0);
  await go(page, 'ana');
  await page.click('[data-git="profil"]');
  await page.click('[data-p=""]');
  await Promise.all([page.waitForEvent('load'), passGate(page)]);
  assert.equal((await S(page)).biten.fil, 1, 'the main profile is untouched');

  await push(page, 'profil');
  const id = await page.getAttribute('[data-psil]', 'data-psil');
  await page.click('[data-psil]');
  assert.match(await text(page), /Emin misin/);
  await page.click('[data-psil]');
  assert.equal(await page.locator('[data-psil]').count(), 0);
  assert.equal(await page.evaluate((k) => localStorage.getItem('siyer-yolum.v1.p.' + k), id), null);
});

test('at most six child profiles; storage that refuses is reported', async () => {
  const l = Array.from({ length: 6 }, (_, i) => ({ id: 'p' + i, ad: 'C' + i }));
  const page = await visit({ state: {}, storage: { 'siyer-yolum.profiller': JSON.stringify({ aktif: '', l }) } });
  await push(page, 'profil');
  assert.equal(await page.locator('#pro-form').count(), 0);
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  await page.click('[data-p="p1"]');
  assert.match(await text(page, '.toast'), /kaydedilemedi/);
});

test('damaged stored data does not stop the app', async () => {
  const page = await visit({ storage: { 'siyer-yolum.v1': '{broken', 'siyer-yolum.profiller': '{broken', 'siyer-yolum.hatir': '{broken' } });
  assert.match(await text(page), /\b0\/\d+ ders/, 'starts with empty progress');
});

test('privacy page is shown in the chosen language, or says it cannot', async () => {
  const page = await visit({ state: {} });
  await push(page, 'gizlilik');
  await page.waitForFunction(() => document.querySelector('#giz').textContent.length > 200);
  await page.context().route('**/gizlilik.html', (r) => r.abort());
  await go(page, 'gizlilik');
  await page.waitForFunction(() => /Açılamadı/.test(document.querySelector('#giz').textContent));
});

test('Android: daily reminders are scheduled for 14 days at the chosen time', async () => {
  const page = await settings({ state: { gecmis: { [day(0)]: 1 } }, native: true });
  assert.equal(await page.locator('#cevrimdisi').count(), 0);
  await page.click('[data-hat="1"]');
  await page.waitForFunction(() => window.native.scheduled.length > 0);
  const scheduled = await page.evaluate(() => window.native.scheduled.map((n) => ({ id: n.id, at: n.schedule.at.toString(), body: n.body })));
  assert.equal(scheduled.length, 13, 'today a lesson is already done');
  assert.match(scheduled[0].at, /20:00:00/);
  assert.match(scheduled.map((n) => n.body).join(), /Sıradaki ders: /);
  await openGroups(page);
  await page.fill('#hat-saat', '07:30');
  await page.waitForFunction(() => window.native.scheduled[0]?.schedule.at.getHours() === 7);
  await openGroups(page);
  await page.click('[data-hat="0"]');
  await page.waitForFunction(() => window.native.scheduled.length === 0);
});

test('Android: refused or broken notifications leave the reminder off', async () => {
  for (const arrange of [() => { window.native.answer = 'denied'; }, () => { window.native.fail = true; }]) {
    const page = await settings({ state: {}, native: true });
    await page.evaluate(arrange);
    await page.click('[data-hat="1"]');
    await page.waitForFunction(() => /izni verilmedi/.test(document.querySelector('.toast')?.textContent || ''));
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('siyer-yolum.hatir')).acik), false);
  }
});

test('Android: a saved reminder is re-planned on start and after a lesson', async () => {
  const page = await visit({ state: {}, native: true, storage: { 'siyer-yolum.hatir': JSON.stringify({ acik: true, saat: '21:00' }) }, initScript: () => { window.native.permission = 'granted'; } });
  await page.waitForFunction(() => window.native.scheduled.length === 14);
  await push(page, 'ders', 'fil');
  await page.click('#ileri'); await page.click('#okudum');
  await page.waitForFunction(() => window.native.scheduled.length === 13);
});

test('Android: the hardware back button minimises on home; no printing or Google button', async () => {
  const page = await visit({ state: {}, native: true });
  await page.evaluate(() => window.native.back());
  assert.equal(await page.evaluate(() => window.native.minimized), 1);
  await push(page, 'ders', 'fil');
  assert.equal(await page.locator('#yazdir').count(), 0);
  await page.evaluate(() => window.native.back());
  await page.waitForFunction(() => window.SY.durum().length === 1);
  await go(page, 'ben');
  assert.equal(await page.locator('#google').count(), 0);
});

test('comments: an empty one is refused, a failed one is kept, a sent one names the app', async () => {
  const page = await settings({ state: {} });
  const sent = []; let status = 403;
  await page.route('https://firestore.googleapis.com/**', (r) => { sent.push(r.request().postDataJSON().writes[0].update.fields); return r.fulfill({ status, json: {}, headers: { 'access-control-allow-origin': '*' } }); });
  await page.click('#yorumYaz');
  await page.click('.lt-fb .fb-go');
  assert.match(await page.textContent('.lt-fb .fb-say'), /Önce/);
  assert.equal(sent.length, 0);
  await page.fill('.lt-fb textarea', 'Deneme yorumu');
  await page.click('.lt-fb .fb-go');
  await page.waitForSelector('.lt-fb .fb-say.bad');
  assert.equal(await page.inputValue('.lt-fb textarea'), 'Deneme yorumu'); // kept when sending fails
  status = 200;
  await page.click('.lt-fb .fb-go');
  await page.waitForSelector('.lt-fb .fb-say.good');
  assert.deepEqual([sent.at(-1).app.stringValue, sent.at(-1).text.stringValue], ['Siyer Yolum', 'Deneme yorumu']);
  await page.click('.lt-fb .fb-x');
  assert.equal(await page.locator('.lt-fb').count(), 0);
  assert.match(sent.at(-1).info.stringValue, /^\d+\.\d+/, 'the version is sent');
});

test('a mistake in a lesson is reported with the lesson name; the kids mode does not offer it', async () => {
  const page = await settings({ state: {} });
  const sent = [];
  await page.route('https://firestore.googleapis.com/**', (r) => { sent.push(r.request().postDataJSON().writes[0].update.fields); return r.fulfill({ status: 200, json: {}, headers: { 'access-control-allow-origin': '*' } }); });
  await page.click('#yorumYaz');
  await page.fill('.lt-fb textarea', 'Genel yorum');
  await page.click('.lt-fb .fb-x');
  await push(page, 'ders', 'fil');
  await page.click('#reportError');
  assert.match(await page.textContent('.lt-fb h2'), /yanlış/);
  assert.equal(await page.inputValue('.lt-fb textarea'), ''); // the general comment does not slip into the report
  await page.fill('.lt-fb textarea', 'Tarih yanlış');
  await page.click('.lt-fb .fb-go');
  await page.waitForSelector('.lt-fb .fb-say.good');
  const title = await page.textContent('.ders-baslik');
  assert.equal(sent.at(-1).text.stringValue, `[fil] ${title}\nTarih yanlış`);
  await page.click('.lt-fb .fb-x');
  const kids = await visit({ state: { mod: 'cocuk' } });
  await push(kids, 'ders', 'fil');
  assert.equal(await kids.locator('#reportError').count(), 0);
});

test('animal faces can be left out of the drawings and the colouring page', async () => {
  const page = await settings({ state: {} });
  const faces = () => page.evaluate(() => [...document.querySelectorAll('svg .yuz')].map((g) => getComputedStyle(g).visibility));
  await page.click('[data-yz="yok"]');
  assert.equal((await S(page)).yuz, 'yok');
  await openGroups(page);
  await page.click('[data-m="cocuk"]');
  for (const id of ['fil', 'sut', 'hicret', 'hasan']) {
    await go(page, 'ders', id);
    const list = await faces();
    assert.ok(list.length && list.every((v) => v === 'hidden'), id);
  }
  await go(page, 'boyama', 'fil');
  assert.ok((await faces()).every((v) => v === 'hidden'));
  await page.evaluate(() => { document.documentElement.removeAttribute('data-yuz'); });
  assert.ok((await faces()).every((v) => v === 'visible'));
});

test('every animal eye in the drawings sits in a face group', async () => {
  const page = await visit({ state: {} });
  const loose = await page.evaluate(() => Object.entries(window.CIZIM_C).flatMap(([id, f]) => {
    const box = document.createElement('div'); box.innerHTML = f();
    return [...box.querySelectorAll('circle[fill="#2b2b2b"]')].filter((c) => !c.closest('.yuz')).map(() => id);
  }));
  assert.deepEqual(loose, []);
});

test('only the birds of the Elephant incident carry a stone', async () => {
  const page = await visit({ state: {} });
  const withStone = await page.evaluate(() => Object.keys(window.CIZIM_C).filter((id) => window.CIZIM_C[id]().includes('r="3.6" fill="#9aa0a6"')));
  assert.deepEqual(withStone, ['fil']);
});
