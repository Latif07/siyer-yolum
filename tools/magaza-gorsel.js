/* Play Store görselleri: docs/magaza/{tr,en}/1..7.png (1080x1920) ve kapak.png (1024x500).
 Çalıştır: NODE_PATH=$(npm root -g) node tools/magaza-gorsel.js  — görüntüler uygulamanın gerçek ekranlarıdır. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.join(__dirname, '../www'), C = path.join(__dirname, '../docs/magaza');
const TUR = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml' };
const EKR = [
  ['cocuk', ['ana'], 'Siyeri adım adım öğren', 'Learn the Seerah step by step'],
  ['buyuk', ['yol'], '55 ders, 9 sınav', '55 lessons, 9 quizzes'],
  ['cocuk', ['ders', 'fil'], 'Çocuklar için kısa ve çizimli', 'Short, illustrated lessons for kids'],
  ['buyuk', ['ders', 'hicret'], 'Yetişkinler için kaynaklı anlatım', 'Sourced lessons for adults'],
  ['buyuk', ['cizgi'], 'Bütün olaylar tek çizgide', 'Every event on one timeline'],
  ['buyuk', ['kisiler'], 'Kim kimdir? Kişiler sözlüğü', 'Who is who: people of the Seerah'],
  ['cocuk', ['boyama', 'fil'], 'Her derse bir boyama sayfası', 'A colouring page for every lesson']
];
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(W, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(W) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TUR[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(c => s.listen(0, c));
  const url = `http://localhost:${s.address().port}/`, b = await chromium.launch();
  const resim = f => 'data:image/png;base64,' + f.toString('base64');
  await Promise.all(['tr', 'en'].map(async dil => {
    const p = await (await b.newContext({ viewport: { width: 360, height: 620 }, deviceScaleFactor: 3, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', serviceWorkers: 'block' })).newPage();
    const k = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
    await p.goto(url);
    await p.evaluate(d => { const S = SY.S; S.hosgeldin = 1; S.tema = 'acik'; SY.TUM.slice(0, 8).forEach(e => { S.biten[e.x.id] = 1; S.yildiz[e.x.id] = 3; }); if (SY.dilAyarla) SY.dilAyarla(d); else S.dil = d; }, dil);
    await p.waitForTimeout(500);
    for (let i = 0; i < EKR.length; i++) {
      const [mod, git, tr, en] = EKR[i];
      await p.evaluate(([m, g]) => { SY.S.mod = m; SY.sekme('ana'); if (g[0] === 'yol') SY.sekme('yol'); else if (g[0] !== 'ana') SY.git(...g); }, [mod, git]);
      // Yetişkin dersinde olaylara in: Commons fotoğrafı, lisans yazısı olmadan mağaza görseline girmesin
      if (mod === 'buyuk' && git[0] === 'ders') await p.getByText(dil === 'tr' ? 'Olaylar' : 'Events', { exact: true }).first().click();
      await p.waitForTimeout(1200);
      const g = await p.screenshot(), renk = mod === 'cocuk' ? '#b4510d' : '#0f5a47';
      await k.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:${renk};font-family:Inter,'DejaVu Sans',sans-serif;overflow:hidden}h1{height:270px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 80px;color:#fff;font-size:68px;line-height:1.15;font-weight:800}img{display:block;width:940px;margin:0 auto;border-radius:48px;box-shadow:0 20px 60px #0006}</style><h1>${dil === 'tr' ? tr : en}</h1><img src="${resim(g)}">`);
      await k.waitForTimeout(150);
      await k.screenshot({ path: `${C}/${dil}/${i + 1}.png` });
    }
    await k.setViewportSize({ width: 1024, height: 500 });
    const pay = fs.readFileSync(W + '/icons/paylasim.jpg').toString('base64');
    await k.setContent(`<style>*{margin:0}body{width:1024px;height:500px;background:#14213d;overflow:hidden;font-family:Inter,'DejaVu Sans',sans-serif;position:relative}div.g{position:absolute;inset:0 0 auto 0;height:352px;background:url(data:image/jpeg;base64,${pay}) top/1024px auto}div.y{position:absolute;left:56px;top:368px;color:#fff}b{font-size:56px;line-height:1}p{color:#f0dd9a;font-size:27px;margin-top:8px}</style><div class="g"></div><div class="y"><b>${dil === 'tr' ? 'Siyer Yolum' : 'Seerah Path'}</b><p>${dil === 'tr' ? 'Peygamberimizin (s.a.v.) hayatı, adım adım' : 'The life of the Prophet (pbuh), step by step'}</p></div>`);
    await k.waitForTimeout(150);
    await k.screenshot({ path: `${C}/${dil}/kapak.png` });
  }));
  await b.close(); s.close();
})();
