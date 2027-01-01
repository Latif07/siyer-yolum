// The 30-day Ramadan plan: season, joining, today's lesson, missed days, reminders and two devices.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, go, S } from './harness.mjs';

const text = (page) => page.textContent('#app'); // not innerText: the small headings are shown in capitals

const at = (d) => new Date(d + 'T12:00:00');
const open = (date, ramazan, more = {}) => visit({ now: at(date), state: { ...(ramazan && { ramazan: { y: 2027, on: true, t: 1, ok: {}, ...ramazan } }), ...more.state }, ...more.visit });
const home = async (page) => { await page.evaluate(() => SY.sekme('ana')); return text(page); };

test('the plan: 30 different lessons, Badr on 17 and Mecca on 20 Ramadan', async () => {
  const page = await open('2027-02-08');
  const r = await page.evaluate(() => ({ plan: RAMADAN_PLAN, known: RAMADAN_PLAN.every((id) => SY.TUM.some((e) => e.x.id === id)),
    order: RAMADAN_PLAN.slice(0, 29).map((id) => SY.TUM.findIndex((e) => e.x.id === id)) }));
  assert.equal(new Set(r.plan).size, 30); assert.ok(r.known);
  assert.deepEqual(r.order, [...r.order].sort((a, b) => a - b), 'in the order of events');
  assert.deepEqual([r.plan[16], r.plan[19]], ['bedir', 'fetih']);
});

test('offered from ten days before until Eid, never outside', async () => {
  for (const [date, shown] of [['2027-01-28', false], ['2027-01-29', true], ['2027-02-07', true], ['2027-02-20', true], ['2027-03-11', true], ['2027-03-12', false]]) {
    const page = await open(date); assert.equal(/30 gün, 30 ders/.test(await home(page)), shown, date);
  }
  assert.match(await home(await open('2027-02-07')), /Ramazan’a 1 gün kaldı/);
  const page = await open('2026-12-24'); await go(page, 'ramazan'); assert.equal(await page.locator('#ramJoin').count(), 0);
});

test('join, read today’s lesson, come home; a lesson finished before counts only when read again', async () => {
  const page = await open('2027-02-08', null, { state: { biten: { fil: 1 } } });
  await page.click('[data-git="ramazan"]'); assert.equal(await page.locator('.ram-list li').count(), 30);
  await page.click('#ramJoin');
  assert.match(await text(page), /Ramazan’ın 1\. günü[\s\S]*Fil Olayı ve Doğum[\s\S]*0\/30/i);
  await page.click('.bugun .btn'); await page.evaluate(() => { SY.S.gecmis = {}; });
  assert.match(await page.textContent('#ileri'), /Bitir/); await page.click('#ileri');
  await page.evaluate(() => { const b = document.querySelector('#okudun, [data-okudu]'); if (b) b.click(); });
  assert.equal((await S(page)).ramazan.ok.fil, 1);
  assert.match(await text(page), /Bugünün dersi tamam[\s\S]*Yarın: Süt Annesi Halime[\s\S]*1\/30/);
  await page.click('.ram-all'); assert.equal(await page.locator('.ram-list .done').count(), 1);
  await page.click('#ramLeave'); assert.match(await home(page), /30 gün, 30 ders/); assert.equal((await S(page)).ramazan.ok.fil, 1);
});

test('not read yet, or the quiz taken: back to today’s screen, with the right words', async () => {
  const page = await open('2027-02-08', {});
  await page.click('.bugun .btn'); await page.click('#ileri'); await page.click('#okumadim');
  assert.match(await text(page), /Ramazan’ın 1\. günü[\s\S]*0\/30/); assert.equal(await page.locator('.toast').count(), 0);
  await page.click('.bugun .btn'); await page.click('#soru');
  await page.evaluate(async () => { for (let i = 0; i < 40 && !document.querySelector('#yola'); i++) { const b = [...document.querySelectorAll('#app main button:not([disabled])')]; (document.querySelector('#dvm, #ileri') || b[0]).click(); await new Promise((r) => setTimeout(r, 30)); } });
  assert.match(await page.textContent('#yola'), /Ana ekrana dön/); await page.click('#yola');
  assert.match(await text(page), /\/30/);
});

test('missed days wait: today’s lesson first, then the missed ones, no pressure', async () => {
  const page = await open('2027-02-11', { ok: { fil: 1 } });
  assert.match(await home(page), /Hılfü’l-Fudûl[\s\S]*2 ders seni bekliyor; acelesi yok/);
  await page.evaluate(() => { SY.S.ramazan.ok.fudul = 1; });
  assert.match(await home(page), /Bugünün dersi tamam[\s\S]*2 ders seni bekliyor/);
  assert.match(await page.textContent('.bugun .btn'), /Süt Annesi Halime/);
});

test('day 17, the Eid morning, the end, and English', async () => {
  assert.match(await home(await open('2027-02-24', {})), /Ramazan’ın 17\. günü[\s\S]*Bedir Savaşı 17 Ramazan’da oldu/i);
  const eid = await open('2027-03-09', {}); assert.match(await home(eid), /Ramazan Bayramı[\s\S]*Ahlâkı/i);
  await eid.evaluate(() => { RAMADAN_PLAN.forEach((id) => { SY.S.ramazan.ok[id] = 1; }); });
  assert.match(await home(eid), /30 dersi de bitirdin/); assert.equal(await eid.locator('.bugun .btn').count(), 0);
  const en = await open('2027-02-10', {}, { state: { dil: 'en' } }); assert.match(await home(en), /Day 3 of Ramadan[\s\S]*2 lessons are waiting/i);
  await go(en, 'ramazan'); assert.match(await text(en), /Diyanet calendar/);
});

test('the daily reminder names that day’s lesson', async () => {
  const page = await open('2027-02-07', null, { visit: { native: true, storage: { 'siyer-yolum.hatir': JSON.stringify({ acik: true, saat: '20:00' }) } } });
  await page.evaluate(() => { native.permission = 'granted'; SY.git('ramazan'); }); await page.click('#ramJoin');
  await page.waitForFunction(() => native.scheduled.some((n) => /Ramazan’ın 1\. günü: Fil/.test(n.body)));
  assert.match(await page.evaluate(() => native.scheduled[0].body), /kısa bir ders/, 'not yet Ramadan on the first evening');
});

test('two devices: what was read adds up, the last join or leave counts', async () => {
  const page = await open('2027-02-10', { t: 5, ok: { fil: 1 } });
  const merged = (u) => page.evaluate((u) => { SY.ramMerge(u); return JSON.parse(JSON.stringify(SY.S.ramazan)); }, u);
  assert.deepEqual(await merged({ y: 2027, on: false, t: 3, ok: { sut: 1 } }), { y: 2027, on: true, t: 5, ok: { fil: 1, sut: 1 } });
  assert.deepEqual((await merged({ y: 2027, on: false, t: 9, ok: {} })).on, false);
  assert.equal((await merged({ y: 2026, on: true, t: 99, ok: { ali: 1 } })).ok.ali, undefined);
  for (const bad of [undefined, null, 'x', {}]) assert.equal((await merged(bad)).y, 2027);
  assert.deepEqual(await merged({ y: 2028, on: true, t: 1, ok: {} }), { y: 2028, on: true, t: 1, ok: {} });
});
