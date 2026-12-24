// Siyer TV links: plain YouTube links on adult lessons, never in child mode or a child profile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, go, text, passGate } from './harness.mjs';

const videos = (page) => page.evaluate(() => Object.fromEntries(Object.entries(SIYER_TV).map(([k, l]) => [k, l.map((v) => v[0])])));
const lessonIds = (page) => page.evaluate(() => window.SY.TUM.map((e) => e.x.id));
/** No trace of the links: not the block, not their wording, not one of their videos. */
async function none(page, where) {
  assert.equal(await page.locator('.siyer-tv').count(), 0, where);
  assert.doesNotMatch(await page.locator('#app').textContent(), /Siyer TV/, where);
}

test('adult lessons link to their Siyer TV videos, and nothing is loaded before the tap', async () => {
  const page = await visit({ state: {} }), outside = [];
  page.on('request', (r) => { if (/youtu|ytimg|googlevideo/.test(r.url())) outside.push(r.url()); });
  const map = await videos(page), ids = await lessonIds(page);
  assert.deepEqual(Object.keys(map).filter((k) => !ids.includes(k)), [], 'every entry belongs to a lesson');
  for (const id of ids) {
    await go(page, 'ders', id);
    const hrefs = await page.$$eval('.siyer-tv a', (l) => l.map((a) => a.href));
    assert.deepEqual(hrefs, (map[id] || []).map((v) => 'https://www.youtube.com/watch?v=' + v), id);
  }
  await go(page, 'ders', 'ifk');
  for (const a of await page.locator('.siyer-tv a').all()) {
    assert.equal(await a.getAttribute('target'), '_blank');
    assert.equal(await a.getAttribute('rel'), 'noopener');
    assert.ok((await a.boundingBox()).height >= 44);
  }
  assert.match(await text(page, '.siyer-tv'), /Siyer TV’den izle[\s\S]*YouTube’da açılır.*Siyer Vakfı/);
  assert.equal(await page.locator('.siyer-tv :is(iframe, img, video)').count(), 0);
  assert.deepEqual(outside, []);
});

test('the links have English wording', async () => {
  const page = await visit({ state: { dil: 'en' } });
  await go(page, 'ders', 'fil');
  assert.match(await text(page, '.siyer-tv'), /Watch on Siyer TV[\s\S]*Opens YouTube.*Siyer Foundation/);
});

test('child mode never shows the links, even behind the parent gate', async () => {
  const page = await visit({ state: { mod: 'cocuk' } });
  const ids = Object.keys(await videos(page));
  for (const id of ids) {
    await go(page, 'ders', id);
    if (await page.locator('#birlikte').count()) await page.click('#birlikte'); // sad lessons ask first
    await none(page, id);
  }
  await go(page, 'ders', 'fil');
  await page.click('#buyukoku');
  await passGate(page);
  await page.waitForSelector('#s-bilgi');
  await none(page, 'after the parent gate');
  for (const screen of ['ana', 'yol', 'ben']) { await go(page, screen); await none(page, screen); }
  await go(page, 'yol');
  await page.fill('#ara', 'fil');
  await none(page, 'search');
  await page.click('#ara-sonuc [data-ders="fil"]');
  await none(page, 'lesson opened from search');
});

test('a child profile never shows the links', async () => {
  const page = await visit({ storage: { 'siyer-yolum.profiller': JSON.stringify({ aktif: 'a', l: [{ id: 'a', ad: 'Elif' }] }), 'siyer-yolum.v1.p.a': JSON.stringify({ mod: 'buyuk' }) } });
  await go(page, 'yol');
  await page.fill('#ara', 'fil');
  await page.click('#ara-sonuc [data-ders="fil"]');
  await none(page, 'child profile');
});
