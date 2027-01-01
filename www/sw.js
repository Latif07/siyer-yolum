/* Siyer Yolum: çevrimdışı önbellek. Dosyalar önce ağdan gelir; ağ yoksa ya da 4 saniyede yanıt vermezse önbellekten.
   SURUM_YER yayın sırasında (.github/workflows/pages.yml) sürüm numarasıyla değiştirilir; her yayında eski kabuk silinir.
   Fotoğraflar ayrı önbellekte durur ve yayınlarda silinmez. Yalnız kendi önbelleklerimiz temizlenir: aynı adreste Kur'an Yolum da var. */
const SURUM = 'siyer-SURUM_YER', FOTO = 'siyer-foto';
const KABUK = ['./', 'index.html', 'manifest.webmanifest', 'gizlilik.html', 'hesap-sil.html', 'css/app.css', 'js/surum.js', 'js/feedback.js', 'js/lt.js', 'js/data.js', 'js/data-ek.js', 'js/data-ek2.js', 'js/ayet.js', 'js/data-ek3.js', 'js/kissa.js', 'js/sozluk.js', 'js/kisi.js', 'js/siyer-tv.js', 'js/ramadan.js', 'js/bulut.js', 'js/firebase-config.js', 'js/firebase/firebase-app.js', 'js/firebase/firebase-auth.js', 'js/firebase/firebase-firestore.js', 'js/content-en-3.js', 'js/detay-ek.js', 'fonts/scheherazade-new-arabic-400-normal.woff2', 'js/cizim.js', 'js/cizim-cocuk.js', 'js/content-en.js', 'js/content-en-2.js', 'js/app.js', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('siyer-') && x !== SURUM && x !== FOTO).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
async function foto(istek) { // önce önbellek, arka planda tazele
  const c = await caches.open(FOTO), v = await c.match(istek, { ignoreSearch: true });
  const ag = fetch(istek).then(r => { if (r.ok) c.put(istek, r.clone()); return r; });
  if (v) { ag.catch(() => {}); return v; }
  return ag;
}
async function kabuk(istek) {
  const c = await caches.open(SURUM);
  const onbellek = async () => await c.match(istek, { ignoreSearch: true }) || (istek.mode === 'navigate' ? await c.match('index.html') : null);
  const ag = fetch(istek).then(r => { if (r.ok) c.put(istek, r.clone()); return r; });
  ag.catch(() => {});
  try {
    const r = await Promise.race([ag, new Promise(c => setTimeout(c, 4000))]);
    if (r) return r;
    return await onbellek() || await ag; // yavaş ağ
  } catch (x) { const v = await onbellek(); if (v) return v; throw x; }
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(u.pathname.includes('/img/foto/') ? foto(e.request) : kabuk(e.request));
});
