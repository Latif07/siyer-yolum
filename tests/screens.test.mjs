// The learning flows: first run, home, path, lessons, quizzes and review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, go, push, S, stack, text, day, passGate, NOW } from './harness.mjs';

const lessonIds = (page) => page.evaluate(() => window.SY.TUM.map((e) => e.x.id));
const done = (ids) => Object.fromEntries(ids.map((i) => [i, 1]));
/** Answers every question, rightly or wrongly, up to the result screen (Turkish lessons). */
async function answer(page, right) {
  while (await page.locator('.sik').count()) {
    const d = await page.evaluate(() => {
      const shown = document.querySelector('.ders-baslik').textContent;
      return DONEMLER.flatMap((x) => x.dersler).flatMap((x) => x.sorular).find((q) => q.s === shown).d;
    });
    await page.click(right ? `.sik[data-i="${d}"]` : `.sik:not([data-i="${d}"]) >> nth=0`);
    assert.ok((await text(page, '#ac')).length > 5);
    await page.click('#dev .btn');
  }
}

test('first run: language and reader are chosen once', async () => {
  const page = await visit();
  assert.match(await page.locator('#app').textContent(), /Kim okuyacak\?/);
  await page.click('[data-dil="en"]');
  assert.match(await text(page), /Who is reading\?/i);
  await page.click('[data-m="cocuk"]');
  await page.click('[data-m="buyuk"]');
  await page.click('#basla');
  assert.match(await text(page), /Seerah Path/);
  assert.equal(await stack(page), 'ana');
  await page.reload();
  assert.equal(await stack(page), 'ana');
  assert.equal((await S(page)).dil, 'en');
});

test('the device language decides when nothing is stored', async () => {
  assert.equal((await S(await visit({ locale: 'de-DE' }))).dil, 'en');
});

test('a lesson read too fast asks first; only a confirmed one counts', async () => {
  const page = await visit({ state: {} });
  await page.click('.bugun .btn');
  assert.match(await stack(page), /ders$/);
  await page.click('#ileri');
  await page.click('#okumadim');
  assert.deepEqual((await S(page)).biten, {});
  await go(page, 'ders', 'fil');
  await page.clock.setFixedTime(new Date(+NOW + 30000));
  await page.click('#ileri');
  const s = await S(page);
  assert.equal(s.biten.fil, 1);
  assert.equal(s.yildiz.fil, 1);
  assert.deepEqual([s.gunluk.n, s.seri.gun, s.gecmis[day(0)]], [1, 1, 1]);
  assert.match(await stack(page), /ders$/);
  await go(page, 'ana');
  assert.match(await text(page), /Bugünkü hedefi tamamladın/);
});

test('the streak survives one missed day but not two', async () => {
  for (const [last, expected] of [[day(-1), 5], [day(-2), 5], [day(-3), 1]]) {
    const page = await visit({ state: { seri: { gun: 4, son: last } } });
    await push(page, 'ders', 'fil');
    await page.click('#ileri'); await page.click('#okudum');
    assert.equal((await S(page)).seri.gun, expected, last);
  }
});

test('a streak that is over is not shown as running', async () => {
  for (const [last, shown] of [[day(0), true], [day(-2), true], [day(-3), false], [day(-20), false]]) {
    for (const mod of ['buyuk', 'cocuk']) {
      const page = await visit({ state: { mod, biten: { fil: 1 }, seri: { gun: 7, son: last } } });
      const seen = await page.evaluate(() => ['yol', 'ben'].map(k => { SY.sekme(k); return [...document.querySelectorAll('h2, p.soluk, .sayac')].map(e => e.textContent).join(' '); }).join(" "));
      assert.equal(/🔥 7|7 günlük seri/.test(seen), shown, [mod, last, seen].join());
    }
  }
});

test('finishing the last lesson returns to the path', async () => {
  const page = await visit({ state: {} });
  const ids = await lessonIds(page);
  await page.evaluate((all) => { window.SY.S.biten = Object.fromEntries(all.map((i) => [i, 1])); }, ids);
  await go(page, 'ana');
  assert.match(await text(page), /Maşallah!/);
  await go(page, 'yol');
  await go(page, 'ders', ids.at(-1));
  assert.match(await text(page, '#ileri'), /Bitir/);
  await page.click('#ileri');
  assert.equal(await stack(page), 'yol');
});

test('kids get at most the daily number of new lessons; a grown-up can allow one more', async () => {
  const page = await visit({ state: { mod: 'cocuk', limit: 1, gunluk: { tarih: day(0), n: 1, devam: 0 }, biten: { fil: 1 } } });
  await push(page, 'ders', 'sut');
  assert.equal((await stack(page)).split('>').pop(), 'mola');
  await page.click('#devam');
  await page.fill('#kcev', '1'); await page.press('#kcev', 'Enter');
  assert.match(await text(page), /Cevap doğru değil/);
  await passGate(page);
  assert.match(await stack(page), /ders$/);
  assert.equal((await S(page)).gunluk.devam, 1);
  await push(page, 'mola');
  await page.click('#ana');
  assert.equal(await stack(page), 'ana');
  await push(page, 'ders', 'fil');
  assert.match(await stack(page), /ders$/);
});

test('a sad lesson asks kids first; they can skip it', async () => {
  const page = await visit({ state: { mod: 'cocuk' } });
  await go(page, 'yol'); await push(page, 'ders', 'uhud');
  await page.click('#birlikte');
  assert.ok(await page.locator('#ileri').count());
  const other = await visit({ state: { mod: 'cocuk' } });
  await go(other, 'yol'); await push(other, 'ders', 'uhud');
  await other.click('#atla');
  assert.equal(await stack(other), 'yol>ders');
  assert.doesNotMatch(await text(other, '.ders-baslik'), /Uhud/);
});

test('switching out of kids mode needs the parent gate, into it does not', async () => {
  const page = await visit({ state: {} });
  await page.click('#app [data-mod]');
  assert.equal((await S(page)).mod, 'cocuk');
  assert.match(await text(page, '.toast'), /Çocuk modu/);
  assert.match(await text(page), /yıldız/);
  await page.click('#app [data-mod]');
  assert.equal(await stack(page), 'ana>kapi');
  await passGate(page);
  assert.equal((await S(page)).mod, 'buyuk');
});

test('lesson tools: save, read aloud, verse audio, section links and the detailed account', async () => {
  const page = await visit({ state: {} });
  await push(page, 'ders', 'fil');
  await page.click('#fav');
  assert.ok((await S(page)).favori.fil);
  await page.click('#fav');
  assert.ok((await S(page)).favSil.fil);
  await page.click('#dinle');
  assert.equal(await page.getAttribute('#dinle', 'aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => window.said.at(-1).lang), 'tr-TR');
  await page.click('#dinle');
  assert.equal(await page.getAttribute('#dinle', 'aria-pressed'), 'false');
  await page.click('#dinle');
  await page.evaluate(() => window.said.at(-1).onend());
  assert.equal(await page.getAttribute('#dinle', 'aria-pressed'), 'false');

  await page.click('#ayet-ses');
  assert.match(await page.evaluate(() => window.played[0]), /everyayah\.com.*105001\.mp3/);
  for (let i = 0; i < 8; i++) await page.evaluate(() => window.lastAudio.onended && window.lastAudio.onended());
  assert.equal(await page.getAttribute('#ayet-ses', 'aria-pressed'), 'false', 'stops after the last verse');
  assert.ok((await page.evaluate(() => window.played.length)) > 1);
  await page.click('#ayet-ses'); await page.click('#ayet-ses');
  assert.equal(await page.getAttribute('#ayet-ses', 'aria-pressed'), 'false');
  await page.click('#ayet-ses');
  await page.evaluate(() => window.lastAudio.onerror());
  assert.match(await text(page, '.toast'), /Ses açılamadı/);
  await page.evaluate(() => { window.audioMode = 'refused'; });
  await page.click('#ayet-ses');
  await page.waitForFunction(() => document.querySelector('#ayet-ses').getAttribute('aria-pressed') === 'false');

  await page.evaluate(() => { document.querySelector('#s-bilgi').open = false; });
  await page.click('[data-git-s="s-bilgi"]');
  assert.equal(await page.evaluate(() => document.querySelector('#s-bilgi').open), true);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => { const b = document.querySelector('.reading'); return b.getAttribute('aria-valuenow') === b.getAttribute('aria-valuemax'); });
  assert.match(await text(page, '.kaynaklar'), /Kaynaklar/);
});

test('without speech support there is no listen button', async () => {
  const page = await visit({ state: {}, speech: false });
  await push(page, 'ders', 'fil');
  assert.equal(await page.locator('#dinle').count(), 0);
});

test('the place in a lesson is remembered until it is finished', async () => {
  const page = await visit({ state: {} });
  await push(page, 'ders', 'fil');
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await page.waitForFunction(() => window.SY.S.okuma?.p > 0.3);
  await go(page, 'ana');
  assert.match(await text(page, '.bugun'), /Devam et · %/);
  await page.click('.bugun .btn');
  await page.waitForFunction(() => scrollY > 100);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => window.SY.S.okuma === null);
});

test('kids: the detailed account opens behind the gate; ordering game, colouring', async () => {
  const page = await visit({ state: { mod: 'cocuk' } });
  await push(page, 'ders', 'fil');
  await page.click('#buyukoku');
  await passGate(page);
  assert.ok(await page.locator('#s-bilgi').count());
  await page.click('#oyun');
  const count = await page.locator('#oyun-liste .sik').count();
  await page.click(`#oyun-liste [data-o="${count - 1}"]`);
  assert.match(await text(page, '#oyun-ip'), /bir daha düşün/);
  for (let i = 0; i < count; i++) await page.click(`#oyun-liste [data-o="${i}"]`);
  assert.match(await text(page), /Aferin!/);
  await page.click('#oyun-bitti');
  assert.match(await stack(page), /ders$/);

  await page.click('#boya');
  const shape = page.locator('.tuval svg [fill="#fff"]').first();
  await page.click('[data-b="4"]');
  await shape.dispatchEvent('click');
  assert.ok(await page.locator('.tuval svg [fill="#4a9be0"]').count());
  await page.click('#byaz');
  assert.equal(await page.evaluate(() => window.printed), 1);
  await page.click('#btemiz');
  assert.equal(await page.locator('.tuval svg [fill="#4a9be0"]').count(), 0);
});

test('every drawing can be coloured and every kids picture renders', async () => {
  const page = await visit({ state: { mod: 'cocuk' } });
  const ids = await page.evaluate(() => Object.keys(CIZIM_C));
  assert.ok(ids.length > 10);
  for (const id of ids) {
    await go(page, 'boyama', id);
    const painted = await page.evaluate(() => {
      const shapes = [...document.querySelectorAll('.tuval svg *')].filter((s) => s.style.cursor === 'pointer');
      shapes.forEach((s) => s.dispatchEvent(new MouseEvent('click')));
      return shapes.length;
    });
    assert.ok(painted > 0, id);
  }
  assert.ok((await page.evaluate(() => Object.values(CIZIM).map((c) => c.svg()).filter((s) => s.startsWith('<svg')).length)) > 10);
});

test('grown-ups can print a summary with a quiz and an answer key', async () => {
  const page = await visit({ state: {} });
  await push(page, 'ders', 'fil');
  await page.click('#yazdir');
  assert.match(await text(page), /Cevap anahtarı/i);
  await page.click('#yz');
  assert.equal(await page.evaluate(() => window.printed), 1);
  await page.click('#yb');
  assert.match(await stack(page), /yazdir>boyama$/);
});

test('quiz: all right gives three stars, then the next lesson', async () => {
  const page = await visit({ state: {} });
  await go(page, 'yol'); await push(page, 'ders', 'fil');
  await page.click('#soru');
  await answer(page, true);
  assert.match(await text(page), /doğru/);
  const s = await S(page);
  assert.deepEqual([s.yildiz.fil, s.biten.fil], [3, 1]);
  assert.ok(Object.keys(s.tekrar).some((k) => k.startsWith('fil#')));
  await page.click('#sonraki');
  assert.equal(await stack(page), 'yol>ders');
});

test('quiz: all wrong does not complete the lesson and offers another try', async () => {
  const page = await visit({ state: {} });
  await go(page, 'yol'); await push(page, 'ders', 'fil');
  await page.click('#soru');
  await answer(page, false);
  assert.match(await text(page), /henüz tamamlanmadı/);
  assert.match(await text(page), /Yanlışlar ve doğru cevaplar/);
  assert.equal((await S(page)).biten.fil, undefined);
  await page.click('#tekrar');
  await answer(page, false);
  await page.click('#oku');
  assert.match(await stack(page), /ders$/);
  await page.click('#soru');
  await answer(page, false);
  await page.click('#yola');
  assert.equal(await stack(page), 'yol');
});

test('section quiz keeps the best score', async () => {
  const page = await visit({ state: {} });
  const id = await page.evaluate(() => SINAVLAR[0].id);
  await go(page, 'yol');
  await page.click('details.donem summary');
  await page.evaluate(() => document.querySelectorAll('details.donem').forEach((d) => { d.open = true; }));
  await page.click(`[data-z="${id}"]`);
  await answer(page, true);
  const best = (await S(page)).sinav[id];
  assert.ok(best > 0);
  await page.click('#tekrar');
  await answer(page, false);
  assert.equal((await S(page)).sinav[id], best);
  await go(page, 'yol');
  assert.match(await page.locator('#app').textContent(), new RegExp(`en iyi ${best}/`));
  await push(page, 'sinav', 'no-such-quiz');
  assert.equal(await stack(page), 'yol');
});

test('due review questions are asked from the home screen', async () => {
  const page = await visit({ state: { tekrar: { 'fil#0': { lvl: 0, due: day(-1) }, 'fil#1': { lvl: 2, due: day(0) }, 'gone#0': { lvl: 0, due: day(-1) } } } });
  assert.match(await text(page), /2 kısa soru/);
  await page.click('#tekrar-ac');
  await answer(page, true);
  assert.match(await text(page), /Tekrar tamamlandı/);
  const s = await S(page);
  assert.equal(s.tekrar['fil#0'].lvl, 1);
  assert.equal(s.tekrar['fil#1'].lvl, 3);
  await page.click('#yola');
  assert.equal(await stack(page), 'ana');
  await push(page, 'tekrar');
  assert.equal(await stack(page), 'ana');
  await page.evaluate(() => window.SY.git('soru'));
});

test('path: search, people, timeline, and an unknown lesson goes back', async () => {
  const page = await visit({ state: {} });
  await page.click('[data-sek="yol"]');
  await page.fill('#ara', 'b'); assert.equal(await text(page, '#ara-sonuc'), '');
  await page.fill('#ara', 'qqqq'); assert.match(await text(page, '#ara-sonuc'), /Sonuç bulunamadı/);
  await page.fill('#ara', 'Hicret');
  await page.click('.ara-sonuc');
  assert.equal(await stack(page), 'yol>ders');
  await push(page, 'ders', 'no-such-lesson');
  assert.equal(await stack(page), 'yol>ders');

  await go(page, 'yol');
  await page.click('[data-git="kisiler"]');
  await page.fill('#kara', 'hatice');
  assert.ok((await page.locator('.kisi:not([hidden])').count()) >= 1);
  await page.fill('#kara', 'qqqq');
  assert.equal(await page.locator('#kyok').isVisible(), true);
  await page.fill('#kara', '');
  await page.locator('.kisi [data-ders]').first().click();
  assert.match(await stack(page), /kisiler>ders$/);

  await go(page, 'yol');
  await page.click('[data-git="cizgi"]');
  assert.equal(await page.locator('.krono').count(), 4);
  await page.locator('.krono [data-ders]').first().click();
  assert.match(await stack(page), /cizgi>ders$/);
  await go(page, 'yol');
  await page.locator('details.donem[open] [data-ders]').first().click();
  assert.equal(await stack(page), 'yol>ders');
});

test('English: screens and lessons are translated', async () => {
  const page = await visit({ state: { dil: 'en' } });
  assert.match(await text(page), /Today’s step/i);
  await page.click('.bugun .btn');
  assert.match(await text(page), /More information/i);
  await page.click('#dinle');
  assert.equal(await page.evaluate(() => window.said.at(-1).lang), 'en-GB');
  await go(page, 'ders', 'fil');
  await page.click('#soru');
  assert.match(await text(page), /Question 1 \//i);
  for (const screen of [['yol'], ['ben'], ['cizgi'], ['kisiler'], ['yazdir', 'hicret']]) {
    await go(page, ...screen);
    assert.ok((await text(page)).length > 100, screen[0]);
  }
});

test('phone back button walks back and leaves only from home', async () => {
  const page = await visit({ state: {} });
  await go(page, 'yol'); await push(page, 'ders', 'fil');
  for (const expected of ['yol', 'ana']) {
    await page.evaluate(() => history.back());
    await page.waitForFunction((e) => window.SY.durum().map((x) => x[0]).join('>') === e, expected);
  }
  await go(page, 'yol'); await push(page, 'ders', 'fil');
  await page.click('[data-geri]');
  assert.equal(await stack(page), 'yol');
});

test('a long lesson keeps quiz and next in reach without hiding the last lines', async () => {
  const page = await visit({ state: {} });
  await go(page, 'ders', 'hicret');
  const bar = page.locator('.lesson-actions');
  assert.ok(await bar.isVisible());
  for (const button of await bar.locator('button').all()) {
    const box = await button.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await bar.waitFor({ state: 'hidden' }); // the page's own buttons are on screen now
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('#bar-next'); // read too fast: the question is brought into view
  await page.waitForSelector('#okudum', { state: 'visible' });
  await bar.waitFor({ state: 'hidden' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('#bar-next'); // asking again only scrolls back to it
  assert.equal(await page.locator('#okudun').count(), 1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('#bar-quiz');
  assert.equal(await stack(page), 'ders>soru');
  assert.equal(await page.locator('.lesson-actions').count(), 0);
});

test('the shortcut does not count an unread lesson as read, however long it was open', async () => {
  const page = await visit({ state: {} });
  await go(page, 'ders', 'hicret');
  await page.evaluate(() => { const now = Date.now; Date.now = () => now() + 60000; });
  await page.click('#bar-next');
  await page.waitForSelector('#okudum', { state: 'visible' });
  assert.equal(await page.evaluate(() => window.SY.durum().at(-1)[0]), 'ders');
});
