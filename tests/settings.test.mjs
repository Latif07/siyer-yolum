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
  assert.match(await text(page), /0\/55 ders/, 'starts with empty progress');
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

test('faceless drawings are off by default, hide every animal face when on, and are remembered', async () => {
  const page = await settings({ state: {} });
  assert.equal(await page.getAttribute('[data-yz="0"]', 'aria-pressed'), 'true');
  // every drawing of both sets: face parts that are on screen, and dark pupils whether marked or not
  const faces = () => page.evaluate(() => {
    const box = document.body.appendChild(document.createElement('div'));
    const originals = Object.values(CIZIM).map((c) => c.svg()), kids = Object.values(CIZIM_C).map((c) => c());
    box.innerHTML = originals.concat(kids).join('');
    const shown = (e) => getComputedStyle(e).display !== 'none';
    const out = { marked: box.querySelectorAll('.yuz').length, visible: [...box.querySelectorAll('.yuz')].filter(shown).length,
      pupils: [...box.querySelectorAll('circle[fill="#2b2b2b"], circle[fill="#222"]')].filter(shown).length };
    box.remove();
    return out;
  });
  const before = await faces();
  assert.ok(before.marked > 0 && before.visible === before.marked && before.pupils > 0, JSON.stringify(before));
  await page.click('[data-yz="1"]');
  assert.equal((await S(page)).yuzsuz, 1);
  assert.deepEqual(await faces(), { marked: before.marked, visible: 0, pupils: 0 });
  await page.reload();
  assert.deepEqual(await faces(), { marked: before.marked, visible: 0, pupils: 0 });
  await go(page, 'ben');
  await openGroups(page);
  await page.click('[data-dil="en"]');
  await openGroups(page);
  assert.match(await text(page), /Faceless/);
  await page.click('[data-yz="0"]');
  assert.deepEqual(await faces(), before);
});
