/* Siyer Yolum — uygulama motoru. Kur'an Yolum ile aynı mantık: ekran tablosu (EKRAN), ekran yığını (git/geri),
   alt sekme çubuğu, çevrimdışı çalışma, ilerleme telefonda saklanır. */
(function () {
  'use strict';
  const app = document.getElementById('app');
  const $ = s => app.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  
  // ------------------------------------------------------------ durum (telefonda saklanır)
  // Çocuk profilleri: her çocuğun ilerlemesi ayrı kayıtta, yalnız bu telefonda durur. Asıl profil eski kaydı kullanır ve hesaba eşitlenir.
  const KOK = 'siyer-yolum.v1', PROFIL_K = 'siyer-yolum.profiller';
  let PROFIL = { aktif: '', l: [] };
  try { const p = JSON.parse(localStorage.getItem(PROFIL_K) || 'null'); if (p && Array.isArray(p.l)) PROFIL = p; } catch (e) { }
  const aktifP = PROFIL.l.find(p => p.id === PROFIL.aktif) || null; // null: asıl profil
  const pAnahtar = id => id ? KOK + '.p.' + id : KOK;
  const ANAHTAR = pAnahtar(aktifP && aktifP.id);
  const S = { mod: 'buyuk', tema: 'oto', renk: 'zumrut', yuz: 'var', yazi: 100, limit: 3, hedef: 1, favori: {}, gecmis: {}, yildiz: {}, enSeri: 0, okuma: null, biten: {}, sinav: {}, seri: { gun: 0, son: '' }, tekrar: {}, gunluk: { tarih: '', n: 0, devam: 0 } };
  let KAYITLI = false;
  try { KAYITLI = !!localStorage.getItem(ANAHTAR); Object.assign(S, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch (e) { }
  if (aktifP) { S.mod = 'cocuk'; S.hosgeldin = 1; } // çocuk profili hep çocuk modundadır
  if (!S.dil) S.dil = String(navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  window.DIL = S.dil;
  const T = (tr, en) => (S.dil === 'en' ? en : tr);
  const kaydetYerel = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) { } };
  const kaydet = () => { kaydetYerel(); bulutaYaz(); };

  // ------------------------------------------------------------ hesap ve bulut eşitleme (Kur'an Yolum ile aynı giriş)
  const HESAP = { u: null, durum: '', yazTimer: 0 };
  const EŞ = ['mod', 'tema', 'renk', 'yuz', 'yazi', 'limit', 'hedef', 'favori', 'gecmis', 'yildiz', 'enSeri', 'dil', 'biten', 'sinav', 'seri', 'tekrar', 'gunluk', 'favSil', 'sifirT', 'ramazan'];
  const AYAR = { mod: ['buyuk', 'cocuk'], tema: ['oto', 'acik', 'koyu'], renk: ['zumrut', 'firuze', 'mavi', 'lavanta', 'gul', 'toprak', 'yesil'], yuz: ['var', 'yok'], yazi: [100, 120, 140], limit: [1, 2, 3, 5], hedef: [1, 2, 3], dil: ['tr', 'en'] };
  const paket = () => Object.fromEntries(EŞ.map(k => [k, S[k]]));
  function birlestir(u) { // uzaktaki ve yerel ilerleme birleşir; hiçbir şey kaybolmaz
    if (!u) return;
    // Ayarlar yalnız bu cihazda yeni giriş yapılınca hesaptan gelir (sonra her cihaz kendi ayarını korur)
    if (HESAP.yeni) Object.entries(AYAR).forEach(([k, izin]) => { if (izin.includes(u[k])) S[k] = u[k]; });
    HESAP.yeni = false; window.DIL = S.dil;
    // Kaydedilen dersler: son yapılan işlem (kaydet/kaldır) geçerlidir
    const fs = S.favSil = S.favSil || {}, us = u.favSil || {};
    new Set([...Object.keys(S.favori), ...Object.keys(u.favori || {}), ...Object.keys(us)]).forEach(k => {
      const ek = Math.max(S.favori[k] || 0, (u.favori || {})[k] || 0), sil = Math.max(fs[k] || 0, us[k] || 0);
      if (sil) fs[k] = sil; if (ek > sil) S.favori[k] = ek; else delete S.favori[k];
    });
    // Sıfırlama: daha yeni sıfırlayan taraf kazanır, eski ilerleme geri gelmez
    const ys = S.sifirT || 0, uzs = u.sifirT || 0;
    if (ys > uzs) return;
    if (uzs > ys) { ilerlemeSil(); S.sifirT = uzs; }
    ramMerge(u.ramazan);
    Object.assign(S.biten, u.biten || {}, S.biten);
    Object.entries(u.sinav || {}).forEach(([k, v]) => { S.sinav[k] = Math.max(S.sinav[k] || 0, v); });
    if (u.seri && (u.seri.son || '') > (S.seri.son || '')) S.seri = u.seri;
    Object.entries(u.tekrar || {}).forEach(([k, r]) => { const y = S.tekrar[k]; if (!y || r.due > y.due) S.tekrar[k] = r; });
    Object.entries(u.yildiz || {}).forEach(([k, v]) => { S.yildiz[k] = Math.max(S.yildiz[k] || 0, v); });
    S.enSeri = Math.max(S.enSeri || 0, u.enSeri || 0);
    Object.entries(u.gecmis || {}).forEach(([k, v]) => { S.gecmis[k] = Math.max(S.gecmis[k] || 0, v); });
    if (u.gunluk && u.gunluk.tarih === gunBugun() && S.gunluk.tarih !== gunBugun()) S.gunluk = u.gunluk;
  }
  function ilerlemeSil() { S.biten = {}; S.sinav = {}; S.yildiz = {}; S.tekrar = {}; S.gecmis = {}; S.enSeri = 0; S.okuma = null; S.gunluk = { tarih: '', n: 0, devam: 0 }; S.seri = { gun: 0, son: '' }; if (S.ramazan) S.ramazan.ok = {}; }
  function bulutYukle(cb) {
    if (window.Bulut) return cb(window.Bulut);
    window.addEventListener('bulut-hazir', () => cb(window.Bulut), { once: true });
    if (window.bulutYukle) window.bulutYukle();
  }
  // Yarım kalan hesap silme: telefonda hatırlanır; bitirilene ya da çıkış yapılana kadar buluta bir şey yüklenmez
  const SIL_K = KOK + '.silme';
  const silmeYarim = u => { try { return !!u && localStorage.getItem(SIL_K) === u.uid; } catch (e) { return false; } };
  const silmeIzi = uid => { try { if (uid) localStorage.setItem(SIL_K, uid); else localStorage.removeItem(SIL_K); } catch (e) { } };
  function bulutaYaz() {
    if (!HESAP.u || !window.Bulut || HESAP.siliniyor || silmeYarim(HESAP.u)) return;
    clearTimeout(HESAP.yazTimer);
    HESAP.yazTimer = setTimeout(() => { yukle(window.Bulut).then(() => { HESAP.durum = 'tamam'; }, () => { HESAP.durum = 'hata'; }); }, 1500);
  }
  window.addEventListener('online', () => bulutaYaz());
  // Hesap başka cihazda silinmiş olabilir: her yüklemeden önce sorulur, yoksa silinen kayıt yeniden oluşur
  const kapandi = () => { silmeIzi(); toast(T('Oturum kapandı; hesabın silinmiş ya da şifren değişmiş olabilir', 'You are signed out; the account may be deleted or the password changed')); };
  const yukle = B => B.hesapVarMi().then(v => {
    if (!v) return kapandi();
    if (HESAP.u && !HESAP.siliniyor && !silmeYarim(HESAP.u)) return B.yukle(paket());
  });
  function hesapBaslat() {
    let girisli = false; try { girisli = localStorage.getItem(ANAHTAR + '.bulut') === '1'; } catch (e) { }
    if (!girisli) return;
    if (HESAP.birak) HESAP.birak();
    bulutYukle(B => { HESAP.birak = B.dinle(u => {
      const ilk = !HESAP.u && u; HESAP.u = u;
      try { localStorage.setItem(ANAHTAR + '.bulut', u ? '1' : '0'); } catch (e) { }
      if (!ilk || silmeYarim(u)) ciz();
      if (ilk) B.hesapVarMi().then(v => {
        if (!v) return kapandi();
        if (silmeYarim(u)) return;
        return B.indir().then(v2 => { birlestir(v2); try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) { } yerel(); return yukle(B); }).then(() => { HESAP.durum = 'tamam'; ciz(); });
      }).catch(() => { HESAP.durum = 'hata'; ciz(); });
    }); });
  }
  const gecti = id => !!S.biten[id];
  // İngilizcede Türkçe kalan dönem/etiket adları
  const TRK = z => S.dil === 'en' ? ({ 'Giriş': 'Introduction', 'Konu bölümleri': 'Topics' }[z] || z) : z;
  const cocuk = () => S.mod === 'cocuk';
  function temaUygula() {
    const k = document.documentElement; if (S.tema === 'oto') k.removeAttribute('data-tema'); else k.dataset.tema = S.tema;
    // Colour theme: the default ('zumrut' is the stored key) is the night journey for adults and orange for kids; others are [data-renk] palettes in app.css
    if (!AYAR.renk.includes(S.renk) || S.renk === 'zumrut') k.removeAttribute('data-renk'); else k.dataset.renk = S.renk;
    if (S.yuz === 'yok') k.dataset.yuz = 'yok'; else k.removeAttribute('data-yuz'); // drawings without animal faces (app.css)
    document.body.dataset.mod = S.mod; k.lang = S.dil; k.style.fontSize = (S.yazi || 100) + '%';
  }

  // ------------------------------------------------------------ veri yardımcıları
  let DON = DONEMLER, SIN = SINAVLAR, YER = YERLER, DET = DETAY, TUM = [];
  // Dil: İngilizce içerik (content-en.js) Türkçe verinin üstüne yerleştirilir; yapı ve sıra aynıdır
  function yerel() {
    const en = S.dil === 'en' && typeof EN !== 'undefined';
    DON = !en ? DONEMLER : DONEMLER.map(d => Object.assign({}, d, { ad: EN.donem[d.id] || d.ad, dersler: d.dersler.map(x => {
      const e = EN.ders[x.id]; if (!e) return x;
      return Object.assign({}, x, { baslik: e[0],
        cocuk: { ozet: e[1], olaylar: x.cocuk.olaylar.map((o, i) => Object.assign({}, o, { b: e[2][i][0], m: e[2][i][1] })) },
        buyuk: { ozet: e[3], olaylar: x.buyuk.olaylar.map((o, i) => Object.assign({}, o, { b: e[4][i][0], m: e[4][i][1] })) },
        sorular: x.sorular.map((q, i) => Object.assign({}, q, { s: e[5][i][0], sec: e[5][i][1], a: e[5][i][2] })) });
    }) }));
    SIN = !en ? SINAVLAR : SINAVLAR.map(z => Object.assign({}, z, { ad: EN.sinav[z.id] || z.ad }));
    YER = !en ? YERLER : Object.fromEntries(Object.entries(YERLER).map(([k, v]) => [k, Object.assign({}, v, { ad: EN.yer[k] || v.ad })]));
    DET = !en ? DETAY : Object.fromEntries(Object.entries(DETAY).map(([k, v]) => [k, Object.assign({}, v, { metin: (EN.ders[k] && EN.ders[k][6]) || v.metin })]));
    TUM = DON.flatMap(d => d.dersler.map(x => ({ d, x })));
    TUM.forEach(e => (e.x.sorular || []).forEach((q, i) => { q._k = e.x.id + '#' + i; }));
  }
  yerel();
  function dilAyarla(d) { S.dil = d; yerel(); kaydet(); ciz(); }
  const ders = id => TUM.find(e => e.x.id === id);
  const siradaki = () => TUM.find(e => !gecti(e.x.id) && e.x.cocuk);
  const sonraki = id => { // ilk bitmemiş ders (bu ders hariç); hepsi bittiyse kitaptaki sıradaki ders
    const b = TUM.find(e => e.x.id !== id && !gecti(e.x.id)); if (b) return b;
    const i = TUM.findIndex(e => e.x.id === id); return TUM[i + 1] || null; };
  const donemOran = d => { const l = d.dersler; return [l.filter(x => gecti(x.id)).length, l.length]; };
  // Gün, telefonun kendi saatine göre değişir (UTC değil)
  const gunYaz = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const gunEkle = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return gunYaz(d); };
  const gunBugun = () => gunEkle(0);
  const ARALIK = [1, 3, 7, 21];
  const HASSAS_ONAY = {};
  let MOLA_SONRA = null;
  let OKUMA_BAS = { id: '', t: 0 }; // açık dersin ekrana geldiği an
  // Kaldığın yeri hatırla: açık dersin kaydırma oranı yerelde saklanır
  let OKUMA_T = 0;
  function okumaIzle(id) {
    window.onscroll = () => {
      clearTimeout(OKUMA_T);
      OKUMA_T = setTimeout(() => {
        const top = yigin[yigin.length - 1]; if (!top || top[0] !== 'ders' || top[1][0] !== id) return;
        const yuk = document.documentElement.scrollHeight - window.innerHeight; if (yuk < 400) return;
        const p = Math.min(1, window.scrollY / yuk); S.okuma = p > .03 ? { id, p: +p.toFixed(2) } : null; kaydetYerel();
      }, 500);
    };
    const o = S.okuma && S.okuma.id === id ? S.okuma.p : 0;
    if (o > .05 && o < .97 && !gecti(id)) setTimeout(() => window.scrollTo(0, o * (document.documentElement.scrollHeight - window.innerHeight)), 80);
  }
  // Lesson cards: small counter on each card and a progress bar in the header (UI only, marked data-chrome)
  const cardMark = (n, total) => `<span class="card-mark" data-chrome aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M4 4h12v12H4zM10 1.5 18.5 10 10 18.5 1.5 10z" fill="currentColor"/></svg>${n} / ${total}</span>`;
  const readingBar = () => `<div class="reading" data-chrome role="progressbar" aria-label="${T('Ders ilerlemesi', 'Lesson progress')}" aria-valuemin="0"><span class="track"><i></i></span><b></b></div>`;
  // Long lessons: quiz and next stay one tap away; the bar steps aside while the page's own buttons are on screen
  const actionBar = sn => `<nav class="lesson-actions" data-chrome aria-label="${T('Ders kısayolları', 'Lesson shortcuts')}"><button class="btn ikincil" id="bar-quiz">${T('Sınav', 'Quiz')}</button><button class="btn" id="bar-next">${T(sn ? 'İleri' : 'Bitir', sn ? 'Next' : 'Finish')} ${ik('ileri')}</button></nav>`;
  function updateActionBar() {
    const bar = app.querySelector('.lesson-actions'); if (!bar) return;
    bar.hidden = [...app.querySelectorAll('#ileri, #okudun, #soru')].some(el => { const r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; });
    if (bar.hidden) OKUMA_BAS.end = true;
  }
  function updateReadingBar() {
    updateActionBar();
    const bar = app.querySelector('.reading'); if (!bar) return;
    // cards inside a closed <details> have no layout box and are not counted
    const cards = [...app.querySelectorAll('.story-card')].filter(c => c.getClientRects().length);
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    const seen = atEnd ? cards.length : Math.max(1, cards.filter(c => c.getBoundingClientRect().top < window.innerHeight * .65).length);
    bar.setAttribute('aria-valuemax', cards.length); bar.setAttribute('aria-valuenow', seen);
    bar.querySelector('i').style.width = seen / cards.length * 100 + '%';
    bar.querySelector('b').textContent = T('Kart ', 'Card ') + seen + ' / ' + cards.length;
  }
  window.addEventListener('scroll', updateReadingBar, { passive: true });
  window.addEventListener('resize', updateReadingBar);
  const DET_ACIK = {}; // çocuk modunda ebeveyn kapısı açılmış dersler
  let EBV = false; // ebeveyn bölümü açık mı (yalnız bu ekran açıkken)

  // ------------------------------------------------------------ ikonlar (büyükte çizgi ikon, çocukta emoji)
  const IK = d => `<svg class="ik" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IKON = {
    ay: IK('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
    bugun: IK('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
    degis: IK('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
    geri: IK('<path d="M15 5l-7 7 7 7"/>'),
    sil: IK('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    yol: IK('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17c0-7 12-4 12-10"/>'),
    sinav: IK('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'),
    ben: IK('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    tik: IK('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    ileri: IK('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    video: IK('<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M17 10l4-2v8l-4-2z"/>'),
    harita: IK('<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    kitap: IK('<path d="M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1z"/><path d="M12 6v14"/>'),
    cocuk: IK('<circle cx="12" cy="9" r="5"/><path d="M9.5 9h.01M14.5 9h.01M10 11.5c1 1 3 1 4 0"/><path d="M7 21c1-3 3-4 5-4s4 1 5 4"/>'),
    ilerleme: IK('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>')
  };
  const EMOJI = { bugun: '📅', yol: '🗺️', sinav: '🎯', ben: '🙂', harita: '📍', kitap: '📖', ilerleme: '📊', cocuk: '🧒' };
  const ik = ad => cocuk() && EMOJI[ad] && ad !== 'ay' ? `<span class="ik" aria-hidden="true" style="font-size:1.35rem;line-height:1">${EMOJI[ad]}</span>` : IKON[ad];

  // ------------------------------------------------------------ yönlendirme (Kur'an Yolum'daki ekran yığını)
  const EKRAN = {};
  let yigin = [[KAYITLI || S.hosgeldin ? 'ana' : 'ilk', []]];
  function git(ad, ...a) {
    // Çocuğun günlük sınırı dolduysa yeni ders nereden açılırsa açılsın mola çıkar; bitmiş dersler yeniden okunabilir
    if (ad === 'ders' && ders(a[0]) && !gecti(a[0]) && molaMi()) { MOLA_SONRA = ders(a[0]); ad = 'mola'; a = []; }
    yigin.push([ad, a]); ciz(); window.scrollTo(0, 0); }
  function geri() { if (HESAP.mesgul) return; if (yigin.length > 1) { yigin.pop(); ciz(); window.scrollTo(0, 0); } }
  function sekme(ad, ...a) { yigin = [[ad, a]]; ciz(); window.scrollTo(0, 0); }
  function ciz() {
    temaUygula();
    const [ad, a] = yigin[yigin.length - 1];
    if (ad !== 'ben' && ad !== 'kapi') EBV = false;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    sesDur();
    EKRAN[ad](...a);
    app.querySelectorAll('.secim button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'));
    app.querySelectorAll('[data-geri]').forEach(b => b.onclick = geri);
    app.querySelectorAll('[data-git]').forEach(b => { if (!b.onclick) b.onclick = () => git(b.dataset.git); });
    altMenu(yigin[yigin.length - 1][0]);
    geriNobet();
  }
  // Telefonun geri tuşu: içerideyken tarayıcı geçmişinde tek bir nöbetçi kayıt durur; geri basılınca önceki ekrana dönülür
  const kokMu = () => yigin.length === 1 && ['ana', 'ilk'].includes(yigin[0][0]);
  function geriNobet() { try { if (!kokMu() && !(history.state && history.state.sy)) history.pushState({ sy: 1 }, ''); } catch (e) { } }
  window.addEventListener('popstate', () => {
    if (history.state && history.state.sy) return;
    if (kokMu()) history.back(); // ana ekranda: programdan çık
    else if (yigin.length > 1) geri();
    else sekme('ana');
  });
  // Android uygulaması: ana ekranda geri tuşu uygulamayı arka plana alır
  const AppE = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppE && AppE.addListener) AppE.addListener('backButton', () => { if (kokMu() && !document.querySelector('dialog[open]')) AppE.minimizeApp(); else history.back(); });
  function toast(m) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

  const ust = (baslik, geriVar, sag) => `<header class="ust">${geriVar ? `<button class="geri" data-geri aria-label="${T('Geri', 'Back')}">${IKON.geri}</button>` : `<span class="logo">${IKON.ay}</span>`}<h1>${esc(baslik)}</h1>${sag || ''}</header>`;
  const modDugme = () => `<button class="sag" data-mod aria-label="${T('Mod: şu an ' + (cocuk() ? 'çocuk' : 'yetişkin') + '. Değiştirmek için dokun', 'Mode: currently ' + (cocuk() ? 'kids' : 'adult') + '. Tap to change')}">${IKON.degis}<span>${T(cocuk() ? 'Çocuk' : 'Yetişkin', cocuk() ? 'Kids' : 'Adult')}</span></button>`;
  const profilDugme = () => `<button class="sag" data-git="profil" aria-label="${T('Profil: ' + esc(aktifP.ad) + '. Değiştirmek için dokun', 'Profile: ' + esc(aktifP.ad) + '. Tap to change')}">${IKON.degis}<span class="padi">${esc(aktifP.ad)}</span></button>`;
  function modBagla() { const b = $('[data-mod]'); if (b) b.onclick = () => { const gec = () => { S.mod = cocuk() ? 'buyuk' : 'cocuk'; kaydet(); ciz(); toast(T(cocuk() ? 'Çocuk modu' : 'Yetişkin modu', cocuk() ? 'Kids mode' : 'Adult mode')); }; if (cocuk()) git('kapi', gec); else gec(); }; }

  // ------------------------------------------------------------ alt sekme çubuğu
  const SEKME = [['ana', 'bugun', 'Bugün', 'Today'], ['yol', 'yol', 'Yol', 'Path'], ['ben', 'ben', 'Ben', 'Me']];
  const SEKME_EKRAN = { ana: 'ana', ramazan: 'ana', yol: 'yol', ders: 'yol', sinav: 'yol', tekrar: 'ana', ben: 'ben', hesapSil: 'ben', gizlilik: 'ben', profil: 'ben', kisiler: 'yol', cizgi: 'yol', boyama: 'yol', yazdir: 'yol' };
  const TAM_EKRAN = ['ders', 'soru', 'ilk'];
  function altMenu(ad) {
    document.querySelectorAll('.altmenu').forEach(x => x.remove());
    document.body.classList.toggle('tam', TAM_EKRAN.includes(ad));
    if (TAM_EKRAN.includes(ad)) return;
    let on = ''; for (let i = yigin.length - 1; i >= 0 && !on; i--) on = SEKME_EKRAN[yigin[i][0]] || '';   // parent gate, break, game: the tab it was opened from
    const n = document.createElement('nav'); n.className = 'altmenu'; n.setAttribute('aria-label', T('Ana menü', 'Main menu'));
    n.innerHTML = SEKME.map(([e, i, y, z]) => `<button data-sek="${e}" class="${on === e ? 'on' : ''}" ${on === e ? 'aria-current="page"' : ''}>${IKON[i]}<span>${T(y, z)}</span></button>`).join('');
    document.body.appendChild(n);
    n.querySelectorAll('[data-sek]').forEach(b => b.onclick = () => sekme(b.dataset.sek));
  }

  // ------------------------------------------------------------ harita (gerçek kıyı çizgisi, şematik yollar)
  const DENIZ = [['Kızıldeniz', 'Red Sea', 20.2, 38.3, -52], ['Basra Körfezi', 'Persian Gulf', 27.3, 51.0, -35], ['Akdeniz', 'Mediterranean', 34.2, 30.5, 0], ['Aden Körfezi', 'Gulf of Aden', 12.2, 47.5, 0]];
  const KITA = [['ARABİSTAN', 'ARABIA', 24.5, 44.8, 0], ['AFRİKA', 'AFRICA', 19.0, 30.0, 0], ['ŞAM', 'SYRIA', 35.2, 37.5, 0]];
  function harita(id) {
    const H = HARITA[id]; if (!H) return '';
    const P = H.yer.map(k => Object.assign({ k }, YER[k]));
    const lons = P.map(p => p.lon), lats = P.map(p => p.lat), mn = a => Math.min(...a), mx = a => Math.max(...a);
    const cLon = (mn(lons) + mx(lons)) / 2, cLat = (mn(lats) + mx(lats)) / 2, kx = Math.cos(cLat * Math.PI / 180);
    const u = Math.max((mx(lons) - mn(lons)) * kx * 1.55 / 4, (mx(lats) - mn(lats)) * 1.55 / 3, 0.9), sc = 320 / (4 * u);
    const X = lo => 160 + (lo - cLon) * kx * sc, Y = la => 120 - (la - cLat) * sc;
    const ic = (x, y, m = 12) => x > m && x < 320 - m && y > m && y < 240 - m;
    const f = n => n.toFixed(1), cocukM = cocuk();
    const lonMin = cLon - 160 / (kx * sc), lonMax = cLon + 160 / (kx * sc), latMin = cLat - 120 / sc, latMax = cLat + 120 / sc;
    let g = '<svg viewBox="0 0 320 240" role="img" aria-label="' + T('Şematik harita', 'Schematic map') + '"><defs><marker id="ok" viewBox="0 0 10 10" refX="12" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>';
    g += '<rect width="320" height="240" fill="var(--deniz)"/>';
    // enlem-boylam ızgarası
    const adim = [0.5, 1, 2, 5, 10].find(s => (lonMax - lonMin) / s <= 7) || 10;
    for (let lo = Math.ceil(lonMin / adim) * adim; lo < lonMax; lo += adim) g += `<line x1="${f(X(lo))}" y1="0" x2="${f(X(lo))}" y2="240" stroke="var(--kiyi)" stroke-opacity=".22" stroke-width=".6"/>`;
    for (let la = Math.ceil(latMin / adim) * adim; la < latMax; la += adim) g += `<line x1="0" y1="${f(Y(la))}" x2="320" y2="${f(Y(la))}" stroke="var(--kiyi)" stroke-opacity=".22" stroke-width=".6"/>`;
    // kara: kıyıda yumuşak halka, sonra dolgu
    const d = KARA.map(r => 'M' + r.map(v => f(X(v[1])) + ' ' + f(Y(v[0]))).join('L') + 'Z').join('');
    g += `<path d="${d}" fill="none" stroke="var(--kiyi)" stroke-opacity=".3" stroke-width="6" stroke-linejoin="round"/>`;
    g += `<path d="${d}" fill="var(--kara)" fill-rule="evenodd" stroke="var(--kiyi)" stroke-width="1" stroke-linejoin="round"/>`;
    // deniz ve kıta adları
    DENIZ.forEach(([ad, ad2, la, lo, r]) => { const x = X(lo), y = Y(la); if (ic(x, y, 30)) g += `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="${cocukM ? 11 : 9}" font-style="italic" letter-spacing="1" fill="var(--soluk)" fill-opacity=".85" transform="rotate(${r} ${f(x)} ${f(y)})">${T(ad, ad2)}</text>`; });
    if (u > 2.2) KITA.forEach(([ad, ad2, la, lo]) => { const x = X(lo), y = Y(la); if (ic(x, y, 30) && !P.some(q => Math.hypot(X(q.lon) - x, Y(q.lat) - y) < 90)) g += `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="8" letter-spacing="3" fill="var(--soluk)" fill-opacity=".5">${T(ad, ad2)}</text>`; });
    // yol
    const sinir = [];
    if (H.yol) g += `<polyline points="${H.yol.map(k => f(X(YER[k].lon)) + ',' + f(Y(YER[k].lat))).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#ok)"/>`;
    // bağlam şehirleri (soluk)
    BAGLAM.filter(k => !H.yer.includes(k)).forEach(k => {
      const p = YER[k], x = X(p.lon), y = Y(p.lat);
      if (!ic(x, y, 22) || P.some(q => Math.hypot(X(q.lon) - x, Y(q.lat) - y) < 34)) return;
      g += `<circle cx="${f(x)}" cy="${f(y)}" r="2.4" fill="var(--soluk)" fill-opacity=".7"/><text x="${f(x + 5)}" y="${f(y + 3)}" font-size="8" fill="var(--soluk)" stroke="var(--kara)" stroke-width="2.5" paint-order="stroke">${esc(p.ad)}</text>`;
    });
    // vurgulanan yerler
    const yerler = P.map(p => ({ p, x: X(p.lon), y: Y(p.lat) })).sort((a, b) => a.y - b.y);
    yerler.forEach((e, i) => { // etiket, yakın komşunun tersi yöne konur; aynı yöndeki etiketler dikeyde ayrılır
      const yakin = yerler.find(o => o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 48);
      e.sol = yakin ? (Math.abs(yakin.x - e.x) < 6 ? e.x > 215 : yakin.x > e.x) : e.x > 215;
      e.ly = e.y;
      for (let j = 0; j < i; j++) { const o = yerler[j]; if (o.sol === e.sol && Math.abs(o.ly - e.ly) < 13 && Math.abs(o.x - e.x) < 80) e.ly = o.ly + 13; }
    });
    yerler.forEach(({ p, x, y, ly, sol }) => {
      const r = cocukM ? 9 : 5.5;
      if (!cocukM && p.t === 'dag') g += `<path d="M${f(x - 6)} ${f(y + 5)}L${f(x)} ${f(y - 6)}L${f(x + 6)} ${f(y + 5)}Z" fill="currentColor" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
      else if (!cocukM && p.t === 'savas') g += `<path d="M${f(x)} ${f(y - 7)}L${f(x + 7)} ${f(y)}L${f(x)} ${f(y + 7)}L${f(x - 7)} ${f(y)}Z" fill="currentColor" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
      else g += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="currentColor" stroke="#fff" stroke-width="2"/>`;
      if (cocukM) g += `<text x="${f(x)}" y="${f(y + 4.5)}" text-anchor="middle" font-size="11">${p.e}</text>`;
      g += `<text x="${f(x + (sol ? -(r + 6) : r + 6))}" y="${f(ly + 4)}" text-anchor="${sol ? 'end' : 'start'}" font-size="${cocukM ? 14 : 11.5}" font-weight="700" fill="var(--metin)" stroke="var(--kara)" stroke-width="4" paint-order="stroke">${esc(p.ad)}</text>`;
    });
    // ölçek çubuğu ve kuzey oku
    const kmPx = sc / 111.32, km = [10, 20, 50, 100, 200, 500, 1000].find(k => k * kmPx >= 40) || 1000, w = km * kmPx;
    g += `<g transform="translate(12 222)"><rect x="-4" y="-12" width="${f(w + 36)}" height="20" rx="4" fill="var(--kara)" fill-opacity=".85"/><path d="M0 0H${f(w)}M0 -4V4M${f(w)} -4V4" stroke="var(--metin)" stroke-width="1.3" fill="none"/><text x="${f(w + 4)}" y="3.5" font-size="9" fill="var(--metin)">${km} km</text></g>`;
    g += `<g transform="translate(300 24)"><circle r="12" fill="var(--kara)" fill-opacity=".85"/><path d="M0 -8L4 4L0 1.5L-4 4Z" fill="var(--metin)"/><text y="11" text-anchor="middle" font-size="7" font-weight="700" fill="var(--metin)" transform="translate(0 -1)">${T('K', 'N')}</text></g>`;
    return `<figure class="harita" style="margin:14px 0">${g}</svg></figure>`;
  }

  // Kendi çizimlerimiz (SVG): figürsüz, sembolik; anlatımı pekiştirir
  function cizim(id) {
    // Büyük modda çizim yok: gerçek fotoğraf, harita ve belgeler kullanılır; çizimler yalnız çocuk modunda
    const C = cocuk() && (typeof CIZIM !== 'undefined' && CIZIM[id]); if (!C) return '';
    const K = cocuk() && typeof CIZIM_C !== 'undefined' && CIZIM_C[id];
    return `<figure class="harita cizim" style="margin:14px 0" role="img" aria-label="${esc(T(C.ad[0], C.ad[1]))}">${(K || C.svg)()}</figure>`;
  }
  // Özgür lisanslı görseller (Wikimedia Commons): her görselin altında başlık, yazar, lisans ve kaynak bağlantısı
  function gorsel(id) {
    const G = (typeof GORSEL !== 'undefined' && GORSEL[id]) || []; if (!G.length) return '';
    return `<div class="atlas">${G.map(g => `<figure><img src="${esc(g.dosya)}" alt="${esc(T(g.baslik[0], g.baslik[1]))}" loading="lazy" onerror="this.closest('figure').remove()"></figure>`).join('')}</div>`;
  }
  // Sayfa sonundaki "Kaynaklar": çizim, harita ve fotoğraf bilgileri resimlerin altında değil burada
  // Çocuk modunda Yol'un üstünde: ilerleyen küçük deve ve dönem durakları
  function patika(bitti, tum) {
    let say = 0; const dur = DON.map(d => { say += d.dersler.length; return { x: say / tum * 100, c: d.renk, ad: d.ad }; });
    return `<section class="kart patika" aria-label="${T('Yolculuk haritası', 'Journey map')}"><div class="iz"><i style="width:${bitti / tum * 100}%"></i>${dur.map(z => `<b class="durak ${z.x <= bitti / tum * 100 + .01 ? 'gecti' : ''}" style="left:${z.x}%;--c:${z.c}" title="${esc(z.ad)}"></b>`).join('')}<span class="deve" style="left:${Math.min(96, bitti / tum * 100)}%" aria-hidden="true">🐪</span></div><p class="soluk" style="margin:30px 0 0;text-align:center">${T('Yolun ' + Math.round(bitti / tum * 100) + '%’indesin', 'You are ' + Math.round(bitti / tum * 100) + '% along the path')}</p></section>`;
  }
  // Terimler: ders metninde geçen kavramların kısa açıklaması
  function terimler(id, x, v, dt) {
    if (typeof TERIM === 'undefined') return '';
    const nr = z => String(z).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    const metin = nr([x.baslik, v.ozet].concat(v.olaylar.map(o => o.b + ' ' + o.m), dt.metin || []).join(' ') + ' ');
    const l = TERIM.filter(t => (t.d && t.d.includes(id)) || t.k.some(k => metin.includes(nr(k)))).slice(0, 8);
    if (!l.length) return '';
    return `<details class="detay"><summary>${ik('kitap')} ${T('Terimler', 'Terms')}</summary><dl class="terimler">${l.map(t => `<dt>${esc(T(t.ad[0], t.ad[1]))}</dt><dd>${esc(T(t.a[0], t.a[1]))}</dd>`).join('')}</dl></details>`;
  }
  function kaynaklar(id) {
    const L = [], C = (typeof CIZIM !== 'undefined' && CIZIM[id]), G = (typeof GORSEL !== 'undefined' && GORSEL[id]) || [], A = (typeof ATLAS !== 'undefined' && ATLAS[id]) || [];
    if (C && cocuk()) L.push(`<b>${T('Çizim', 'Illustration')}:</b> ${esc(T(C.ad[0], C.ad[1]))}. ${T('Siyer Yolum’un kendi çizimi; sembolik, insan figürü yok.', 'Drawn for Seerah Path; symbolic, no human figures.')}`);
    if (HARITA[id]) L.push(`<b>${T('Harita', 'Map')}:</b> ${T('şematik; kıyı çizgisi Natural Earth verisi (kamu malı), yerler ve yollar yaklaşıktır.', 'schematic; coastline from Natural Earth data (public domain), places and routes are approximate.')}`);
    G.forEach(g => L.push(`<b>${T('Fotoğraf', 'Photo')}:</b> ${esc(T(g.baslik[0], g.baslik[1]))} · ${esc(g.yazar)}, ${esc(g.lisans)} · <a href="${esc(g.kaynak)}" target="_blank" rel="noopener">${/metmuseum\.org/.test(g.kaynak) ? 'The Metropolitan Museum of Art' : 'Wikimedia Commons'}</a>`));
    A.forEach(g => L.push(`<b>${T('Görsel', 'Image')}:</b> ${esc(g.baslik)} · Siyer Atlası, Siyer Vakfı`));
    const e = ders(id), ks = e ? [...new Set(e.x.buyuk.olaylar.map(o => o.k).filter(Boolean))] : [];
    if (ks.length) L.push(`<b>${T('Kaynaklar', 'Sources cited')}:</b> ${esc(ks.join('; '))}`);
    if (typeof AYET !== 'undefined' && AYET[id]) L.push(`<b>${T('Âyet', 'Verse')}:</b> ${T('Arapça metin Tanzil.net’ten, Türkçe meal © Diyanet İşleri Başkanlığı, Kur’an-ı Kerim Meâli (H. Altuntaş, M. Şahin)', 'Arabic text from Tanzil.net, translation Saheeh International')} · <a href="https://tanzil.net" target="_blank" rel="noopener">tanzil.net</a> · ${T('Ses: Mahmûd Halîl el-Husarî,', 'Audio: Mahmoud Khalil al-Husary,')} <a href="https://everyayah.com" target="_blank" rel="noopener">everyayah.com</a>`);
    L.push(T('Tarihler DİA kronolojisine göredir; “~” tahmini demektir. Farklı rivayet varsa ikisi de yazılır.', 'Dates follow the DİA chronology; “~” means approximate. Where accounts differ, both are given.'));
    if (!L.length) return '';
    const liste = `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`;
    return `<details class="kaynaklar"><summary><b>${T('Kaynaklar', 'Sources')}</b></summary>${liste}</details>`;
  }
  // Konuyla ilgili âyet (iniş sebebi iddiası değil): Arapça + Diyanet meali / Saheeh International
  // Diyanet meâli bazı âyetleri birlikte çevirir: aynı metin bir kez yazılır; açık kalan tırnak kapatılır
  const meal = l => { const m = l.filter((t, i) => t !== l[i - 1]).join('. ').replace(/([?!.,;:])\. /g, '$1 '); const q = m + ((m.match(/"/g) || []).length % 2 ? '"' : ''); return /[.!?…]["”’]?$/.test(q) ? q : q + '.'; };
  // Âyet sesi: everyayah.com'dan (Mahmûd Halîl el-Husarî) sırayla çalınır; dosyalar uygulamada saklanmaz, internet gerekir
  const ayetSesleri = id => { const m = AYET[id].ref[0].match(/(\d+):(\d+)(?:[-–](\d+))?/); if (!m) return []; const p = n => String(n).padStart(3, '0'), l = []; for (let i = +m[2]; i <= +(m[3] || m[2]); i++) l.push(`https://everyayah.com/data/Husary_128kbps/${p(m[1])}${p(i)}.mp3`); return l; };
  let SES = null;
  function sesDur() { if (SES) { const s = SES; SES = null; s.onended = s.onerror = null; s.pause(); } const b = $('#ayet-ses'); if (b) { b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = T('▶ Âyeti dinle', '▶ Listen to the verse'); } }
  function sesCal(id) {
    if (SES) return sesDur();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const l = ayetSesleri(id), b = $('#ayet-ses'); let i = 0; const s = SES = new Audio();
    const hata = () => { if (SES !== s) return; sesDur(); toast(T('Ses açılamadı; internet bağlantını kontrol et.', 'Could not play the audio; check your connection.')); };
    const cal = () => { s.src = l[i]; const p = s.play(); if (p && p.catch) p.catch(hata); };
    s.onended = () => { if (++i < l.length) cal(); else sesDur(); }; s.onerror = hata;
    b.setAttribute('aria-pressed', 'true'); b.querySelector('span').textContent = T('■ Durdur', '■ Stop'); cal();
  }
  function ayetKarti(id) {
    const a = typeof AYET !== 'undefined' && AYET[id]; if (!a) return '';
    const ic = `<p class="ar" dir="rtl" lang="ar">${esc(a.ar.join(' '))}</p><p class="mealay">${esc(meal(S.dil === 'en' ? a.en : a.tr))}</p><small>${esc(T(a.ref[0], a.ref[1]))}</small><button class="btn ikincil dar" id="ayet-ses" aria-pressed="false"><span>${T('▶ Âyeti dinle', '▶ Listen to the verse')}</span></button>`;
    // çocuk modunda ekran kısa kalsın: âyet katlanır
    return cocuk() ? `<details class="ayet story-card" id="s-ayet"><summary><b>${T('Konuyla ilgili âyet', 'A related verse')}</b></summary>${ic}</details>` : `<section class="ayet story-card" id="s-ayet"><h3>${T('Konuyla ilgili âyet', 'A related verse')}</h3>${ic}</section>`;
  }
  function dusun(id) {
    const z = typeof DUSUN !== 'undefined' && DUSUN[id]; if (!z) return '';
    return `<section class="dusun story-card"><h3>${T('Bugün bize ne diyor?', 'What does this say to us today?')}</h3><p>${esc(T(z[0], z[1]))}</p></section>`;
  }
  function medya(id) {
    const h = gorsel(id) + atlas(id) + harita(id); if (!h) return '';
    return `<details class="detay" ${cocuk() ? '' : 'open'}><summary>${ik('harita')} ${T('Harita ve fotoğraflar', 'Map and photos')}</summary>${h}</details>`;
  }
  // Kitaptaki (Siyer-i Nebî) bölüm adı: dersin başlığının altında küçük satır
  function bolumSatiri(x) {
    if (!x.bolum || typeof BOLUMLER === 'undefined') return '';
    const b = BOLUMLER.find(z => z[0] === x.bolum); if (!b) return '';
    return `<p class="soluk kucukyazi" style="margin:-6px 0 12px">${T('Bölüm ', 'Chapter ')}${b[0]}: ${esc(T(b[1], b[2]))}</p>`;
  }
  // Siyer Atlası görselleri (ATLAS boşsa hiçbir şey çizilmez)
  function atlas(id) {
    const A = (typeof ATLAS !== 'undefined' && ATLAS[id]) || []; if (!A.length) return '';
    return `<div class="atlas">${A.map(g => `<figure><img src="${esc(g.dosya)}" alt="${esc(g.baslik)}" loading="lazy" onerror="this.closest('figure').remove()"></figure>`).join('')}</div>`;
  }

  // Ana ekran: girişsiz yetişkine giriş daveti (kapatılırsa 7 gün sonra tekrar çıkar)
  function girisDavet() {
    // nothing to lose yet: do not ask a first-day user to sign in before the first finished lesson
    if (HESAP.u || cocuk() || !Object.keys(S.biten).length) return '';
    const g = S.girisGizle ? new Date(S.girisGizle) : null; if (g && Date.now() - g.getTime() < 7 * 864e5) return '';
    return `<section class="kart giris-davet"><h2>${T('İlerlemen kaybolmasın', 'Keep your progress safe')}</h2><p class="soluk" style="margin:0 0 12px">${T('Giriş yap; derslerin, yıldızların ve serin her cihazında seninle olsun.', 'Sign in so your lessons, stars and streak follow you on every device.')}</p><button class="btn" id="giris-ac">${T('Giriş yap', 'Sign in')}</button><button class="btn ikincil" id="giris-gizle">${T('Şimdi değil', 'Not now')}</button></section>`;
  }
  // Çocuk ana ekranı: yıldız, seri ve rozet sayaçları
  function cocukSayac() {
    const y = Object.values(S.yildiz).reduce((a, b) => a + b, 0), g = currentStreak(), R = rozetler(), r = R.filter(z => z.ok).length;
    return `<div class="sayac" role="list"><div class="kutu" role="listitem"><b>⭐ ${y}</b><span>${T('yıldız', 'stars')}</span></div><div class="kutu" role="listitem"><b>🔥 ${g}</b><span>${T('gün üst üste', 'days in a row')}</span></div><div class="kutu" role="listitem"><b>🏅 ${r}</b><span>${T('rozet', 'badges')} (${r}/${R.length})</span></div></div>`;
  }
  // Ana ekran: tek büyük "Bugünkü adım" kartı (kendi SVG sahnemiz; insan figürü yok)
  function bugunSahne() {
    const c = cocuk() ? { sky: ['#ffe9b0', '#ffc97a'], orb: '#fff8dc', far: '#e9a96a', near: '#d98a4e', sand: '#f2b66a', front: '#e39a52', road: '#fffaf0', glow: '#fff6d2' }
      : { sky: ['#111d3a', '#4a5580'], orb: '#f4e0a0', far: '#4d5277', near: '#343a60', sand: '#c29a5c', front: '#8f6f45', road: '#fbeec2', glow: '#f3c98a' };
    const stars = cocuk() ? '' : `<g fill="#f4e0a0">${[[196, 30, 1.3], [232, 70, 1], [172, 62, 1.1], [214, 18, 1.4], [306, 82, 1.2], [152, 24, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
    const moon = cocuk() ? `<circle class="moon" cx="268" cy="42" r="19" fill="${c.orb}"/>` : `<path class="moon" d="M270 22a21 21 0 1 0 19 33 17 17 0 0 1-19-33z" fill="${c.orb}"/>`;
    return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/></linearGradient><radialGradient id="art-glow"><stop offset="0" stop-color="${c.glow}" stop-opacity=".95"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient></defs>
      <rect width="320" height="180" fill="url(#art-sky)"/>${stars}${moon}<ellipse cx="206" cy="122" rx="120" ry="52" fill="url(#art-glow)"/>
      <path d="M0 126 38 96 62 112 100 78 136 114 158 104 178 122H236L262 92 282 108 300 98 320 114V180H0Z" fill="${c.far}"/>
      <path d="M0 140 30 118 58 134 88 112 138 146 180 138 214 144 252 120 286 138 320 126V180H0Z" fill="${c.near}"/>
      <path d="M0 148C46 134 92 138 140 146S232 132 320 144V180H0Z" fill="${c.sand}"/>
      <path d="M0 168C64 150 128 160 184 170S278 160 320 164V180H0Z" fill="${c.front}"/>
      <path d="M62 180C88 164 150 166 152 156S128 148 176 143 204 134 206 128" fill="none" stroke="${c.road}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 9"/>
      <path d="M200 128v-9a6 6 0 0 1 12 0v9" fill="${c.glow}" stroke="${c.road}" stroke-width="2"/></svg>`;
  }
  const greeting = () => `<p class="selam"><b>${T('Selâmün aleyküm', 'As-salāmu ‘alaykum')}</b><small>${new Date().toLocaleDateString(T('tr-TR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</small></p>`;
  function bugunHero(sira, yarim, bitti, tum) {
    const no = TUM.findIndex(e => e.x.id === sira.x.id) + 1, p = yarim ? Math.round(S.okuma.p * 100) : 0, oran = yarim ? p : Math.round(bitti / tum * 100);
    const kicker = T(cocuk() ? 'Bugünkü macera' : 'Bugünkü adım', cocuk() ? 'Today’s adventure' : 'Today’s step') + ' · ' + T(no + '. ders', 'Lesson ' + no);
    const dugme = yarim ? T('Devam et · %' + p, 'Continue · ' + p + '%') : T(bitti ? 'Devam et' : 'Başla', bitti ? 'Continue' : 'Start');
    return `<section class="bugun"><small class="kicker">${kicker}</small><h2>${esc(sira.x.baslik)}</h2><p>${esc(TRK(sira.x.yil))} · ${bitti}/${tum} ${T('ders tamamlandı', 'lessons done')}</p><div class="ilerle" role="progressbar" aria-valuenow="${oran}" aria-valuemin="0" aria-valuemax="100"><i style="width:${oran}%"></i></div><button class="btn" data-ders="${sira.x.id}">${dugme} ${ik('ileri')}</button></section>`;
  }
  // The next stops of the path, shown on the home screen: two unfinished lessons after today's step and the coming section quiz
  function nextStops(current) {
    const path = [];
    DON.forEach(d => { d.dersler.forEach(x => path.push({ d, x })); SIN.forEach(z => { const ids = DON.filter(q => z.donemler.includes(q.id)); if (ids.length && ids[ids.length - 1].id === d.id) path.push({ d, z }); }); });
    const after = path.slice(path.findIndex(s => s.x && s.x.id === current.x.id) + 1);
    const lessons = after.filter(s => s.x && !gecti(s.x.id)).slice(0, 2), quiz = after.find(s => s.z && S.sinav[s.z.id] == null);
    const list = after.filter(s => s === quiz || lessons.includes(s));
    if (!list.length) return '';
    const row = s => s.x
      ? `<li><button class="stop" data-ders="${s.x.id}"><span class="stop-no">${TUM.findIndex(e => e.x.id === s.x.id) + 1}</span><span class="stop-text"><b>${esc(s.x.baslik)}</b><small>${esc(s.d.ad)}${s.x.bolum ? ' · ' + T('Bölüm ', 'Chapter ') + s.x.bolum : ''}</small></span></button></li>`
      : `<li><button class="stop quiz" data-z="${s.z.id}"><span class="stop-no">${ik('sinav')}</span><span class="stop-text"><b>${esc(s.z.ad)}</b><small>${T('Dönem sınavı', 'Section quiz')}</small></span></button></li>`;
    return `<nav class="stops" aria-label="${T('Sıradaki duraklar', 'Next stops')}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M15 0C15 24 82 10 76 40S12 50 20 70s56 12 60 30"/></svg><ol>${list.map(row).join('')}</ol></nav>`;
  }

  // ------------------------------------------------------------ Ramadan plan (ramadan.js): one lesson a day, opt-in
  // S.ramazan = { y, on, t, ok: { lessonId: 1 } }; lessons finished before the plan are counted only when read again
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  /** The plan as seen on a day: day is 1-30 (0 or less: before Ramadan). Null outside the season: ten days before until two days after the 30th lesson. */
  function ramadan(date = gunBugun()) {
    for (const r of RAMADANS) { const day = daysBetween(r.from, date) + 1; if (day > -10 && day <= RAMADAN_PLAN.length + 2) return Object.assign({ day }, r); }
    return null;
  }
  const ramOn = () => { const r = ramadan(); return r && S.ramazan && S.ramazan.on && S.ramazan.y === r.y ? r : null; };
  const ramRead = id => { const r = ramadan(); return !!(r && S.ramazan && S.ramazan.y === r.y && S.ramazan.ok[id]); };
  /** First plan lesson that is due but unread: today's before the missed ones. */
  function ramDue(day, except) {
    const due = RAMADAN_PLAN.slice(0, Math.max(0, day)).filter(id => id !== except && !ramRead(id)), today = RAMADAN_PLAN[day - 1];
    return due.includes(today) ? today : due[0] || null;
  }
  const ramDayName = (r, n) => n <= r.days ? T('Ramazan’ın ' + n + '. günü', 'Day ' + n + ' of Ramadan') : T('Ramazan Bayramı', 'Eid al-Fitr');
  const ramNote = id => RAMADAN_NOTE[id] ? T(RAMADAN_NOTE[id][0], RAMADAN_NOTE[id][1]) : '';
  function ramJoin(on) {
    const r = ramadan(), old = S.ramazan && S.ramazan.y === r.y ? S.ramazan : { ok: {} };
    S.ramazan = { y: r.y, on, t: Date.now(), ok: old.ok }; kaydet(); if (HATIR.acik && !aktifP) hatirKur(false);
  }
  function ramMerge(u) { // other device: what was read adds up, the last join or leave counts
    if (!u || typeof u !== 'object' || !u.y || !u.ok) return;
    const m = S.ramazan;
    if (!m || u.y > m.y) S.ramazan = u;
    else if (u.y === m.y) S.ramazan = { y: m.y, on: (u.t || 0) > (m.t || 0) ? !!u.on : m.on, t: Math.max(u.t || 0, m.t || 0), ok: Object.assign({}, u.ok, m.ok) };
  }
  function ramHero(r) {
    const n = Math.min(r.day, RAMADAN_PLAN.length), today = RAMADAN_PLAN[n - 1], id = ramDue(n), done = RAMADAN_PLAN.filter(ramRead).length, missed = RAMADAN_PLAN.slice(0, n - 1).filter(i => !ramRead(i)).length;
    const next = RAMADAN_PLAN[n], left = missed ? T(missed + ' ders seni bekliyor; acelesi yok.', (missed > 1 ? missed + ' lessons are' : 'One lesson is') + ' waiting for you; no hurry.') : '';
    const title = id === today ? ders(id).x.baslik : id ? T('Bugünün dersi tamam', 'Today’s lesson is done') : done === RAMADAN_PLAN.length ? T('30 dersi de bitirdin, maşallah!', 'You finished all 30 lessons, well done!') : T('Bugünün dersi tamam', 'Today’s lesson is done');
    const line = id === today ? ramNote(id) || left || T('Bugünkü siyer dersin', 'Your seerah lesson for today') : left || (next ? T('Yarın: ', 'Tomorrow: ') + ders(next).x.baslik : '');
    return `<section class="bugun"><small class="kicker">${ramDayName(r, n)}</small><h2>${esc(title)}</h2><p>${line ? esc(line) + '<br>' : ''}${done}/${RAMADAN_PLAN.length} ${T('ders okundu', 'lessons read')}</p><div class="ilerle" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${RAMADAN_PLAN.length}"><i style="width:${done / RAMADAN_PLAN.length * 100}%"></i></div>${id ? `<button class="btn" data-ders="${id}">${id === today ? T('Bugünün dersini oku', 'Read today’s lesson') : esc(ders(id).x.baslik)} ${ik('ileri')}</button>` : ''}<button class="ram-all" data-git="ramazan">${T('30 günün hepsi', 'All 30 days')}</button></section>`;
  }
  function ramCard(r) {
    const wait = 1 - r.day, when = wait > 0 ? T('Ramazan’a ' + wait + ' gün kaldı.', wait + (wait > 1 ? ' days' : ' day') + ' until Ramadan.') : '', on = !!ramOn();
    return `<section class="kart ram-card"><h2>${T('Ramazan’da siyer: 30 gün, 30 ders', 'Seerah in Ramadan: 30 days, 30 lessons')}</h2><p class="soluk">${when} ${on ? T('Plana katıldın; ilk ders o gün burada olacak.', 'You have joined; the first lesson will be here that day.') : T('Her gün bir ders, doğumdan dört halifeye.', 'One lesson a day, from the birth to the four caliphs.')}</p><button class="btn${on ? ' ikincil' : ''}" data-git="ramazan">${on ? T('Plana bak', 'See the plan') : T('Planı gör', 'See the plan')}</button></section>`;
  }

  // ------------------------------------------------------------ ekranlar
  EKRAN.ana = function () {
    const ram = ramadan(), ramDays = ramOn() && ram.day >= 1;
    const tum = TUM.length, bitti = TUM.filter(e => gecti(e.x.id)).length, sira0 = siradaki(), yarim = S.okuma && ders(S.okuma.id) && !gecti(S.okuma.id) ? ders(S.okuma.id) : null, sira = yarim || sira0;
    const havuzG = TUM.filter(e => gecti(e.x.id) || (sira && e.x.id === sira.x.id)), gun = (havuzG.length ? havuzG : TUM)[Math.floor(Date.parse(gunBugun()) / 864e5) % (havuzG.length || TUM.length)], v = gun.x[S.mod] || gun.x.buyuk, o = v && v.olaylar[0];
    app.innerHTML = `<div class="journey"><header class="ust home"><h1>${T('Siyer Yolum', 'Seerah Path')}</h1>${aktifP ? profilDugme() : modDugme()}</header>
      <div class="sky">${greeting()}<div class="sahne">${bugunSahne()}</div></div><main>
      ${ramDays ? ramHero(ram) : sira ? bugunHero(sira, yarim, bitti, tum) + nextStops(sira) : `<section class="kart"><h2>${T('Maşallah!', 'Well done!')}</h2><p class="soluk" style="margin:0">${T('Bütün dersleri bitirdin. Bölüm sınavlarıyla tekrar yapabilirsin.', 'You finished all the lessons. You can review with the section quizzes.')}</p></section>`}
      ${ram && !ramDays ? ramCard(ram) : ''}
      ${tekrarSorulari().length ? `<section class="kart tekrar-kart"><h2>${T(cocuk() ? 'Dünden hatırlıyor musun?' : 'Tekrar zamanı', cocuk() ? 'Do you remember from before?' : 'Time to review')}</h2><p class="soluk" style="margin:0 0 12px">${T(tekrarSorulari().length + ' kısa soru', tekrarSorulari().length + ' short questions')}</p><button class="btn" id="tekrar-ac">${T('Başla', 'Start')} ${ik('ileri')}</button></section>` : ''}
      ${hedefKarti()}
      ${cocuk() ? cocukSayac() : girisDavet()}
      ${o ? `<section class="bilgi-kart"><small>${T(cocuk() ? 'Günün bilgisi' : 'Günün siyer bilgisi', cocuk() ? 'Fact of the day' : 'Seerah fact of the day')} · ${esc(TRK(gun.x.yil))}</small><h2>${esc(o.b)}</h2><p>${esc(o.m)}</p><button class="btn acik dar" data-ders="${gun.x.id}">${T('Dersi aç', 'Open the lesson')} ${ik('ileri')}</button></section>` : ''}
      <p class="soluk kucukyazi" style="text-align:center;margin-top:18px">${T(esc(SURUM_BILGI.SURUM) + ' sürümü', 'Version ' + esc(SURUM_BILGI.SURUM))}</p></main></div>`;
    const ta = $('#tekrar-ac'); if (ta) ta.onclick = () => git('tekrar');
    const ga = $('#giris-ac'); if (ga) ga.onclick = () => git('ben');
    const gg = $('#giris-gizle'); if (gg) gg.onclick = () => { S.girisGizle = new Date().toISOString(); kaydet(); ciz(); };
    modBagla(); app.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
    app.querySelectorAll('[data-z]').forEach(b => b.onclick = () => git('sinav', b.dataset.z));
    // sekme düğmeleri (data-git) ciz() içinde bağlanır; alt menü dışındaki "yol/sinavlar/ilerleme" üst düzeye gider
  };

  EKRAN.yol = function () {
    const tum = TUM.length, bitti = TUM.filter(e => gecti(e.x.id)).length, sira = siradaki();
    let no = 0;
    app.innerHTML = `${ust(T('Siyer yolu', 'Seerah path'), false, aktifP ? profilDugme() : modDugme())}<main>
      ${cocuk() ? patika(bitti, tum) : ''}
      <div class="ara"><input id="ara" type="search" autocomplete="off" placeholder="${T('Ders veya olay ara (ör. Bedir, Hicret)', 'Search a lesson or event (e.g. Badr, Hijra)')}" aria-label="${T('Ders ara', 'Search lessons')}"><div id="ara-sonuc" role="region" aria-live="polite"></div></div>
      <section class="kart" style="margin-bottom:0"><b>${bitti} / ${tum}</b> ${T('ders tamamlandı', 'lessons completed')}<div class="ilerle" role="progressbar" aria-valuenow="${bitti}" aria-valuemax="${tum}"><i style="width:${bitti / tum * 100}%"></i></div></section>
      <div class="ikili"><button class="bolum" data-git="kisiler"><span class="ikon">${ik('ben')}</span><span class="bad">${T('Kişiler', 'People')}</span></button><button class="bolum" data-git="cizgi"><span class="ikon">${ik('ilerleme')}</span><span class="bad">${T('Zaman çizgisi', 'Timeline')}</span></button></div>
      ${DON.map((d, di) => { const [b, t] = donemOran(d), acik = sira ? sira.d.id === d.id : di === DON.length - 1, zl = SIN.filter(z => { const ids = DON.filter(q => z.donemler.includes(q.id)); return ids.length && ids[ids.length - 1].id === d.id; });
        return `<details class="donem" style="--renk:${d.renk}" ${acik ? 'open' : ''}><summary><h2>${esc(d.ad)}<small>${esc(TRK(d.alt))} · ${T(b + '/' + t + ' ders', b + '/' + t + (t === 1 ? ' lesson' : ' lessons'))}</small></h2></summary><div class="yol">${d.dersler.map(x => { no++;
          return `<div class="dugum ${gecti(x.id) ? 'bitti' : ''} ${sira && sira.x.id === x.id ? 'sirada' : ''}"><button data-ders="${x.id}" ${sira && sira.x.id === x.id ? 'aria-label="' + esc(x.baslik) + T(', sıradaki ders', ', next lesson') + '"' : ''}><span class="no">${gecti(x.id) ? IKON.tik.replace('width="24" height="24"', 'width="18" height="18"') : no}</span><span class="t">${esc(x.baslik)}<em>${esc(TRK(x.yil))}${x.bolum ? ' · ' + T('Bölüm ', 'Ch. ') + x.bolum : ''}${gecti(x.id) ? ' · ' + yildizMetin(x.id) : ''}</em></span></button></div>`; }).join('')}${zl.map(z => `<div class="dugum sinav-dugum"><button data-z="${z.id}"><span class="no">${ik('sinav')}</span><span class="t">${esc(z.ad)}<em>${S.sinav[z.id] != null ? T('en iyi ', 'best ') + S.sinav[z.id] + '/' + Math.min(10, havuz(z).length) : T('Dönem sınavı', 'Section quiz')}</em></span></button></div>`).join('')}</div></details>`; }).join('')}
    </main>`;
    const nrm = z => String(z).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    $('#ara').oninput = e => {
      const q = nrm(e.target.value.trim()), k = $('#ara-sonuc'); if (q.length < 2) { k.innerHTML = ''; return; }
      const bul = TUM.filter(t => { const v = t.x[S.mod] || t.x.buyuk; return nrm(t.x.baslik + ' ' + (v.olaylar || []).map(o => o.b).join(' ')).includes(q); }).slice(0, 12);
      k.innerHTML = bul.length ? `<div class="ara-liste">${bul.map(t => `<button class="ara-sonuc" data-ders="${t.x.id}">${esc(t.x.baslik)}<small>${esc(t.d.ad)}</small></button>`).join('')}</div>` : `<p class="soluk">${T('Sonuç bulunamadı.', 'No results.')}</p>`;
      k.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
    };
    modBagla(); app.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
    app.querySelectorAll('[data-z]').forEach(b => b.onclick = () => git('sinav', b.dataset.z));
    const s = $('.dugum.sirada'); if (s && !EKRAN.yol._kaydirildi) { EKRAN.yol._kaydirildi = 1; setTimeout(() => s.scrollIntoView({ block: 'center' }), 0); }
  };

  // Siyer TV bağlantıları: yalnız yetişkin modunda (çocuk profili hep çocuk modundadır; ebeveyn kapısı açılsa da gösterilmez).
  // Yalnız bağlantı: dokunmadan YouTube'dan hiçbir şey yüklenmez.
  function siyerTv(id) {
    const L = !cocuk() && typeof SIYER_TV !== 'undefined' && SIYER_TV[id]; if (!L) return '';
    return `<section class="kart siyer-tv">${L.map(([v, b]) => `<a class="video" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">${IKON.video}<span>${T('Siyer TV’den izle', 'Watch on Siyer TV')}<small lang="tr">${esc(b)}</small></span></a>`).join('')}<p class="soluk kucukyazi">${T('YouTube’da açılır. Video, Siyer Vakfı’nın içeriğidir.', 'Opens YouTube. The video is Siyer Foundation content (in Turkish).')}</p></section>`;
  }

  // Olayın hikâyesi (kissa.js): kısa anlatımın altında, iki modda da kilitsiz; çocukta kapalı başlar.
  // b: çocuk metni zaten hikâye olan ders; yalnız yetişkinde gösterilir.
  const kissaVar = id => { const k = typeof KISSA !== 'undefined' && KISSA[id]; return k && !(k.b && cocuk()) ? k : null; };
  const kissaMetin = id => KISSA[id][S.dil === 'en' ? 'en' : 'tr'];
  const kissa = id => { const k = kissaVar(id); if (!k) return ''; const L = kissaMetin(id);
    return `<details class="detay deck" id="s-kissa" ${cocuk() ? '' : 'open'}><summary>${ik('kitap')} ${T('Daha fazla bilgi: olayın hikâyesi', 'More information: the story')}</summary>${L.map((m, i) => `<p class="page-card story-card">${cardMark(i + 1, L.length)}${esc(m)}</p>`).join('')}<div class="kaynak">${T('Kaynak', 'Source')}: ${esc(k.k[S.dil === 'en' ? 1 : 0])}</div></details>`; };
  EKRAN.ders = function (id) {
    const e = ders(id); if (!e) return geri();
    const { d, x } = e, v = x[S.mod] || x.buyuk, dt = (typeof DET !== 'undefined' && DET[id]) || {}, plan = ramOn(), inPlan = plan && plan.day >= 1 && RAMADAN_PLAN.includes(id), due = inPlan && ramDue(plan.day, id), sn = inPlan ? due ? ders(due) : null : sonraki(id);
    if (cocuk() && typeof HASSAS !== 'undefined' && HASSAS.includes(id) && !HASSAS_ONAY[id]) {
      app.innerHTML = `${ust(d.ad, true)}<main style="--renk:${d.renk}"><span class="chip">${esc(TRK(x.yil))}</span><h2 class="ders-baslik">${esc(x.baslik)}</h2>
        <section class="kart nazik"><h2>${T('Bu ders biraz hüzünlü 🤍', 'This lesson is a little sad 🤍')}</h2><p class="soluk">${T('Bir büyüğünle birlikte okumak istersin belki. İstersen sonraki derse geçebilirsin.', 'You may want to read it together with a grown-up. You can also move on to the next lesson.')}</p></section>
        <button class="btn" id="birlikte">${T('Birlikte okuyalım', 'Let’s read together')}</button>
        <button class="btn ikincil" id="atla">${T('Sonraki derse geç', 'Skip to the next lesson')}</button></main>`;
      $('#birlikte').onclick = () => { HASSAS_ONAY[id] = 1; ciz(); window.scrollTo(0, 0); };
      $('#atla').onclick = () => { if (sn) { yigin.pop(); git('ders', sn.x.id); } else geri(); };
      return;
    }
    const tarih = /~/.test(x.yil) ? ' · ' + T('tahmini', 'approximate') : (['fil', 'hatice'].includes(id) ? ' · ' + T('rivayetlere göre', 'according to reports') : '');
    app.innerHTML = `${ust(d.ad, true, readingBar())}<main class="lesson" style="--renk:${d.renk}">
      <span class="chip">${esc(TRK(x.yil))}${tarih}</span><button class="fav" id="fav" aria-pressed="${S.favori[id] ? 'true' : 'false'}" aria-label="${T('Kaydet', 'Save')}">${S.favori[id] ? '★' : '☆'} <span>${T(S.favori[id] ? 'Kaydedildi' : 'Kaydet', S.favori[id] ? 'Saved' : 'Save')}</span></button><h2 class="ders-baslik">${esc(x.baslik)}</h2>${bolumSatiri(x)}${cocuk() ? '' : `<nav class="ickin" aria-label="${T('Bu derste', 'In this lesson')}"><button data-git-s="s-olay">${T('Olaylar', 'Events')}</button>${kissaVar(id) ? `<button data-git-s="s-kissa">${T('Hikâyesi', 'Story')}</button>` : ''}${typeof AYET !== 'undefined' && AYET[id] ? `<button data-git-s="s-ayet">${T('Âyet', 'Verse')}</button>` : ''}<button data-git-s="s-bilgi">${T('Daha fazla bilgi', 'More info')}</button><button data-git-s="soru">${T('Sınav', 'Quiz')}</button></nav>`}
      <div class="ozet story-card">${esc(v.ozet)}</div>${'speechSynthesis' in window ? `<button class="btn ikincil dar" id="dinle" aria-pressed="false">🔊 <span>${T('Dinle', 'Listen')}</span></button>` : ''}${cizim(id)}${medya(id)}
      <div class="zaman" id="s-olay">${v.olaylar.map((o, i) => `<div class="olay story-card">${cardMark(i + 1, v.olaylar.length)}<b>${o.e ? `<span aria-hidden="true">${o.e}</span>` : ''}${esc(o.b)}</b>${esc(o.m)}${o.k ? `<div class="kaynak">${T('Kaynak', 'Source')}: ${esc(o.k)}</div>` : ''}</div>`).join('')}</div>
      ${kissa(id)}${ayetKarti(id)}${dusun(id)}${siyerTv(id)}
      ${cocuk() && !DET_ACIK[id] ? `<button class="bolum" id="buyukoku"><span class="ikon">${ik('kitap')}</span><span class="bad">${T('Büyüklerle oku 🔒', 'Read with a grown-up 🔒')}<small class="soluk" style="display:block;font-weight:400">${T('Ayrıntılı yetişkin anlatımı ve kaynak bağlantıları', 'Detailed adult account and source links')}</small></span></button>` : `<details class="detay deck" id="s-bilgi" ${cocuk() ? '' : 'open'}><summary>${ik('kitap')} ${T(cocuk() ? 'Daha çok öğren' : 'Daha fazla bilgi', cocuk() ? 'Learn more' : 'More information')}</summary>
        ${(dt.metin || []).map((m, i) => `<p class="page-card story-card">${cardMark(i + 1, dt.metin.length)}${esc(m)}</p>`).join('') || '<p class="soluk">' + T('Bu ders için ayrıntılı anlatım daha sonra eklenecek.', 'A detailed account for this lesson will be added later.') + '</p>'}
        ${(dt.sv || []).length ? `<p class="baslik" style="margin:16px 0 8px">${T('Siyer Vakfı dersleri', 'Siyer Foundation lectures (in Turkish)')}</p>${dt.sv.map(v => `<div class="kaynak-kart"><b>${esc(v.baslik)}</b><small>${esc(v.kisi)}</small><div class="kaynak-btn">${v.video ? `<a class="video" href="${esc(v.video)}" target="_blank" rel="noopener">${ik('video')} ${T('Videoyu izle', 'Watch the video')}</a>` : ''}<a class="lnk" href="${esc(v.sayfa)}" target="_blank" rel="noopener">${T('Ders sayfası', 'Lecture page')}</a>${v.pdf ? `<a class="lnk" href="${esc(v.pdf)}" target="_blank" rel="noopener">${T('Ders notu (PDF)', 'Lecture notes (PDF)')}</a>` : ''}</div></div>`).join('')}` : ''}
        ${(dt.dia || []).length ? `<p class="baslik" style="margin:16px 0 8px">${T('TDV İslâm Ansiklopedisi maddeleri', 'TDV Encyclopedia of Islam entries (in Turkish)')}</p><div class="kaynak-btn">${dt.dia.map(d => `<a class="lnk" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.ad)}</a>`).join('')}</div>` : ''}
      </details>`}
      ${terimler(id, x, v, dt)}
      <button class="btn" id="ileri">${T(sn ? 'İleri' : 'Bitir', sn ? 'Next' : 'Finish')} ${ik('ileri')}</button>
      ${cocuk() && SIRALI.includes(id) ? `<button class="btn ikincil" id="oyun">🎮 ${T('Olayları sırala', 'Put the events in order')}</button>` : ''}
      ${cocuk() && CIZIM_C[id] ? `<button class="btn ikincil" id="boya">🖍️ ${T('Resmi boya', 'Colour the picture')}</button>` : ''}
      <button class="btn ikincil" id="soru">${T(cocuk() ? 'Soruları çözelim' : 'Kısa soruları çöz', cocuk() ? 'Let’s solve the questions' : 'Take the short quiz')}</button>${!cocuk() && !yerliMi() ? `<button class="btn ikincil" id="yazdir">${T('Yazdır: özet ve soru kâğıdı', 'Print: summary and quiz sheet')}</button>` : ''}${kaynaklar(id)}${cocuk() ? '' : `<button class="report-error" id="reportError">${T('Bu derste yanlış var', 'Report a mistake in this lesson')}</button>`}</main>${actionBar(sn)}`;
    // İleri: soruları beklemeden bir sonraki derse geçer; sorular isteğe bağlı.
    // Ders birkaç saniyede geçildiyse okunmuş sayılmaz, önce sorulur.
    if (OKUMA_BAS.id !== id) OKUMA_BAS = { id, t: Date.now() };
    let skipped = false;   // "next" from the shortcut bar before the end was ever on screen
    $('#ileri').onclick = () => {
      const gec = okundu => { if (okundu) bitir(id); sonrakineGit(sn, sn ? 1 : 0); };
      if (gecti(id) || (!skipped && Date.now() - OKUMA_BAS.t >= (cocuk() ? 10 : 20) * 1000)) return gec(true);
      const k = document.createElement('section'); k.className = 'kart nazik'; k.id = 'okudun'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', T('Bu dersi okudun mu?', 'Did you read this lesson?'));
      k.innerHTML = `<h2>${T('Bu dersi okudun mu?', 'Did you read this lesson?')}</h2><button class="btn" id="okudum">${T('Evet, okudum', 'Yes, I read it')}</button><button class="btn ikincil" id="okumadim">${T('Hayır, sonra okurum', 'No, I’ll read it later')}</button>`;
      $('#ileri').replaceWith(k); $('#okudum').onclick = () => gec(true); $('#okumadim').onclick = () => gec(false); $('#okudum').focus();
    };
    $('#bar-quiz').onclick = () => $('#soru').click();
    $('#bar-next').onclick = () => {
      skipped = !OKUMA_BAS.end;
      const own = $('#ileri'); if (own) own.click();
      const ask = $('#okudun'); if (ask) ask.scrollIntoView({ block: 'center' });
    };
    okumaIzle(id);
    const info = $('#s-bilgi'); if (info) info.addEventListener('toggle', updateReadingBar);
    updateReadingBar();
    if ($('#ayet-ses')) $('#ayet-ses').onclick = () => sesCal(id);
    if ($('#reportError')) $('#reportError').onclick = () => window.ltFeedback({ version: SURUM_BILGI.SURUM, adult: !!aktifP, about: `[${id}] ${x.baslik}`,
      title: T('Bu derste yanlış var', 'Report a mistake'), intro: x.baslik + ': ' + T('yanlış olan cümleyi ve biliyorsan doğrusunu yaz.', 'write the wrong sentence and, if you know it, the correct one.') });
    if ($('#boya')) $('#boya').onclick = () => git('boyama', id);
    if ($('#yazdir')) $('#yazdir').onclick = () => git('yazdir', id);
    const oy = $('#oyun'); if (oy) oy.onclick = () => git('oyun', id);
    const dn = $('#dinle'); if (dn) dn.onclick = () => {
      sesDur(); const ss = window.speechSynthesis, acik = dn.getAttribute('aria-pressed') === 'true'; ss.cancel();
      if (acik) { dn.setAttribute('aria-pressed', 'false'); dn.querySelector('span').textContent = T('Dinle', 'Listen'); return; }
      const metin = [x.baslik, v.ozet].concat(v.olaylar.map(o => o.b + '. ' + o.m), $('#s-kissa') && $('#s-kissa').open ? kissaMetin(id) : []).join('. '), u = new SpeechSynthesisUtterance(metin);
      u.lang = S.dil === 'en' ? 'en-GB' : 'tr-TR'; u.rate = cocuk() ? .9 : 1;
      u.onend = u.onerror = () => { dn.setAttribute('aria-pressed', 'false'); dn.querySelector('span').textContent = T('Dinle', 'Listen'); };
      dn.setAttribute('aria-pressed', 'true'); dn.querySelector('span').textContent = T('Durdur', 'Stop'); ss.speak(u);
    };
    $('#fav').onclick = () => { if (S.favori[id]) { delete S.favori[id]; (S.favSil = S.favSil || {})[id] = Date.now(); } else S.favori[id] = Date.now(); kaydet(); ciz(); };
    const bo = $('#buyukoku'); if (bo) bo.onclick = () => git('kapi', () => { DET_ACIK[id] = 1; ciz(); });
    app.querySelectorAll('[data-git-s]').forEach(b => b.onclick = () => { const t = document.getElementById(b.dataset.gitS); if (t) { if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView({ block: 'start' }); } });
    $('#soru').onclick = () => { Q = { S: karistir(x.sorular), anahtar: id, ileri: sn, home: inPlan, baslik: '', renk: d.renk, k: 0, puan: 0 }; git('soru'); };
  };

  // ------------------------------------------------------------ sorular (ders sonu ve bölüm sınavı)
  let Q = null;
  const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const havuz = z => DON.filter(d => z.donemler.includes(d.id)).flatMap(d => d.dersler).flatMap(x => x.sorular || []);
  // Ders başına 1-3 yıldız: okundu = 1, sınavda yarısından fazlası = 2, hepsi doğru = 3
  const yildizMetin = id => { const n = S.yildiz[id] || 0; return `<span class="yildiz" role="img" aria-label="${T(n + ' yıldız', n + ' of 3 stars')}">${'★'.repeat(n)}<span style="opacity:.3">${'★'.repeat(3 - n)}</span></span>`; };
  function yildizYaz(id, puan, toplam) { const n = puan >= toplam ? 3 : puan > toplam / 2 ? 2 : 1; if (n > (S.yildiz[id] || 0)) S.yildiz[id] = n; }
  function bitir(id) {
    if (!S.biten[id]) { if (S.gunluk.tarih !== gunBugun()) S.gunluk = { tarih: gunBugun(), n: 0, devam: 0 }; S.gunluk.n++; S.gecmis[gunBugun()] = (S.gecmis[gunBugun()] || 0) + 1; }
    if (ramOn() && RAMADAN_PLAN.includes(id)) S.ramazan.ok[id] = 1;
    S.biten[id] = 1; if (S.okuma && S.okuma.id === id) S.okuma = null; if (!S.yildiz[id]) S.yildiz[id] = 1; serisiYaz(); kaydet(); if (HATIR.acik && !aktifP) hatirKur(false);
  }
  // çocuk modunda günde 3 dersten sonra nazik mola
  const molaMi = () => cocuk() && S.gunluk.tarih === gunBugun() && S.gunluk.n >= (S.limit || 3) && !S.gunluk.devam;
  function sonrakineGit(sn, pop) {
    for (let i = 0; i < pop; i++) yigin.pop();
    const r = ramOn();
    if (sn) git('ders', sn.x.id); else if (r && r.day >= 1) { if (!ramDue(r.day)) toast(T('Bugünün dersi tamam', 'Today’s lesson is done')); sekme('ana'); } else { toast(T('Bütün dersleri bitirdin', 'You finished all the lessons')); sekme('yol'); }
  }
  function tekrarYaz(q, dogru) {
    if (!q._k) return;
    const r = S.tekrar[q._k], lvl = dogru ? (r ? Math.min(r.lvl + 1, 3) : 0) : 0;
    S.tekrar[q._k] = { lvl, due: gunEkle(dogru ? ARALIK[lvl] : 1) };
  }
  function tekrarSorulari() {
    const b = gunBugun(), l = [];
    Object.entries(S.tekrar).forEach(([k, r]) => { if (r.due <= b) { const [id, i] = k.split('#'), e = ders(id), q = e && e.x.sorular && e.x.sorular[+i]; if (q) l.push(q); } });
    return l.slice(0, 3);
  }
  // Ekranda görünen seri: kayıttaki sayı ancak yeni derste düzelir, seri bozulduysa burada 0 olur
  const currentStreak = () => (S.seri.son || '') >= gunEkle(-2) ? S.seri.gun || 0 : 0;
  function serisiYaz() {
    const b = gunBugun(); if (S.seri.son === b) return;
    // bir gün ara verilse de seri sürer (dünden veya evvelsi günden)
    S.seri = { gun: (S.seri.son === gunEkle(-1) || S.seri.son === gunEkle(-2)) ? S.seri.gun + 1 : 1, son: b }; S.enSeri = Math.max(S.enSeri || 0, S.seri.gun);
  }
  EKRAN.soru = function () {
    if (!Q) return sekme('ana');
    const ders_ = ders(Q.anahtar), sinavMi = Q.anahtar.startsWith('s-'), tekrarMi = Q.anahtar === 't-tekrar';
    const renk = Q.renk || 'var(--ana)';
    if (Q.k >= Q.S.length) {
      if (tekrarMi) { serisiYaz(); } else if (sinavMi) S.sinav[Q.anahtar] = Math.max(S.sinav[Q.anahtar] || 0, Q.puan); else if (Q.puan >= 1) { bitir(Q.anahtar); yildizYaz(Q.anahtar, Q.puan, Q.S.length); }
      kaydet();
      const iyi = Q.puan >= Q.S.length * 0.7;
      app.innerHTML = `${ust(Q.baslik || (ders_ && ders_.x.baslik) || T('Sınav', 'Quiz'), true)}<main style="--renk:${renk}"><div class="sonuc"><div class="buyuk" aria-hidden="true">${cocuk() ? (iyi ? '🏆' : '💪') : ''}</div><h2>${Q.puan} / ${Q.S.length} ${T('doğru', 'correct')}</h2>${!sinavMi && !tekrarMi && Q.puan >= 1 ? `<p style="font-size:2rem;margin:4px 0;color:var(--altin,#d99a1c)">${yildizMetin(Q.anahtar)}</p>` : ''}
        <p class="soluk">${iyi ? (cocuk() ? T('Aferin!', 'Well done!') : sinavMi ? T('Sınavı başarıyla tamamladın.', 'You passed the quiz.') : tekrarMi ? T('Tekrar tamamlandı.', 'Review completed.') : T('Ders tamamlandı.', 'Lesson completed.')) : (Q.puan >= 1 || sinavMi || tekrarMi) ? T('Biraz daha çalışmak iyi olabilir; dersi tekrar okuyup yeniden deneyebilirsin.', 'A little more practice could help; you can reread the lesson and try again.') : T('Bu ders henüz tamamlanmadı. Konuyu bir daha okuyup tekrar deneyebilirsin.', 'This lesson is not completed yet. You can read the topic again and retry.')}</p></div>
        ${Q.yanlis && Q.yanlis.length ? `<section class="kart"><h3 style="margin:0 0 8px">${T('Yanlışlar ve doğru cevaplar', 'Missed questions and the correct answers')}</h3>${Q.yanlis.map(q => `<p style="margin:0 0 10px"><b>${esc(q.s)}</b><br><span class="soluk">${T('Doğru cevap', 'Correct answer')}: ${esc(q.sec[q.d])}</span></p>`).join('')}</section>` : ''}
        ${!sinavMi && !tekrarMi && Q.puan < 1 ? `<button class="btn" id="tekrar">${T('Yeniden dene', 'Try again')}</button><button class="btn ikincil" id="oku">${T('Dersi tekrar oku', 'Reread the lesson')}</button>` : ''}
        ${Q.ileri && (sinavMi || tekrarMi || Q.puan >= 1) ? `<button class="btn" id="sonraki">${T('Sonraki ders', 'Next lesson')}: ${esc(Q.ileri.x.baslik)} ${ik('ileri')}</button>` : ''}
        ${Q.ileri && !sinavMi && !tekrarMi && Q.puan < 1 ? `<button class="btn ikincil" id="sonraki">${T('Şimdilik geç: sonraki ders', 'Skip for now: next lesson')}</button>` : ''}
        ${(sinavMi || Q.puan >= 1) && !tekrarMi ? `<button class="btn ikincil" id="tekrar">${T('Yeniden dene', 'Try again')}</button>` : ''}
        <button class="btn ikincil" id="yola">${tekrarMi || Q.home ? T('Ana ekrana dön', 'Back to home') : T('Yola dön', 'Back to the path')}</button></main>`;
      const sn = $('#sonraki'); if (sn) sn.onclick = () => sonrakineGit(Q.ileri, 2);
      const tk = $('#tekrar'); if (tk) tk.onclick = () => { Q = Object.assign({}, Q, { S: karistir(Q.S), k: 0, puan: 0, yanlis: [] }); ciz(); window.scrollTo(0, 0); };
      const ok = $('#oku'); if (ok) ok.onclick = () => { geri(); };
      $('#yola').onclick = () => sekme(tekrarMi || Q.home ? 'ana' : 'yol');
      return;
    }
    const q = Q.S[Q.k];
    app.innerHTML = `${ust(Q.baslik || (ders_ && ders_.x.baslik) || T('Sınav', 'Quiz'), true)}<main style="--renk:${renk}">
      <p class="sorusay">${T('Soru', 'Question')} ${Q.k + 1} / ${Q.S.length}</p><div class="ilerle"><i style="width:${Q.k / Q.S.length * 100}%"></i></div>
      <h2 class="ders-baslik" style="font-size:1.25rem">${esc(q.s)}</h2><div id="sec"></div><p class="soluk" id="ac" role="status" aria-live="polite"></p><div id="dev"></div></main>`;
    // seçenek sırası her seferinde karışır; doğru cevap sırası ezberlenmesin
    const sira = karistir(q.sec.map((s, i) => i));
    sira.forEach((i, pos) => { const b = document.createElement('button'); b.className = 'sik'; b.dataset.harf = 'ABCD'[pos]; b.textContent = q.sec[i];
      b.onclick = () => {
        app.querySelectorAll('.sik').forEach(e => { e.disabled = true; if (e.dataset.i == q.d) { e.classList.add('dogru'); e.dataset.ek = '✓ ' + T('Doğru cevap', 'Correct answer'); } });
        if (i !== q.d) { b.classList.add('yanlis'); b.dataset.ek = T('Bu değil', 'Not this one'); (Q.yanlis = Q.yanlis || []).push(q); } else Q.puan++;
        tekrarYaz(q, i === q.d); kaydet();
        $('#ac').textContent = (i === q.d ? T('Doğru. ', 'Correct. ') : T('Olsun, doğru cevaba birlikte bakalım. ', 'That’s okay, let’s look at the answer together. ')) + q.a;
        const n = document.createElement('button'); n.className = 'btn'; n.innerHTML = `${T(Q.k + 1 >= Q.S.length ? 'Bitir' : 'Devam', Q.k + 1 >= Q.S.length ? 'Finish' : 'Continue')} ${ik('ileri')}`;
        n.onclick = () => { Q.k++; ciz(); window.scrollTo(0, 0); }; $('#dev').append(n); n.focus();
      };
      b.dataset.i = i; $('#sec').append(b); });
  };

  // İlk açılış: dil ve mod tek seferde seçilir (sonra yalnız "Ben" ekranından değişir)
  EKRAN.ilk = function () {
    app.innerHTML = `<main class="welcome"><div class="welcome-head"><div class="welcome-art">${bugunSahne()}</div><h1>Siyer Yolum</h1><p class="soluk">${T('Peygamberimizin (s.a.v.) hayatını adım adım öğren', 'Learn the Prophet’s (pbuh) life step by step')}</p></div>
      <p class="baslik">Dil / Language</p>
      <div class="secim" style="grid-template-columns:repeat(2,1fr)"><button data-dil="tr" class="${S.dil === 'tr' ? 'on' : ''}" lang="tr">Türkçe</button><button data-dil="en" class="${S.dil === 'en' ? 'on' : ''}" lang="en">English</button></div>
      <p class="baslik">${T('Kim okuyacak?', 'Who is reading?')}</p>
      <div class="secim" style="grid-template-columns:repeat(2,1fr)"><button data-m="buyuk" class="${cocuk() ? '' : 'on'}">${T('Yetişkin', 'Adult')}</button><button data-m="cocuk" class="${cocuk() ? 'on' : ''}">${T('Çocuk', 'Kids')}</button></div>
      <p class="soluk kucukyazi">${T('Daha sonra “Ben” ekranından değiştirebilirsin.', 'You can change this later in “Me”.')}</p>
      <button class="btn" id="basla">${T('Başla', 'Start')} ${ik('ileri')}</button></main>`;
    app.querySelectorAll('[data-dil]').forEach(b => b.onclick = () => dilAyarla(b.dataset.dil));
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mod = b.dataset.m; kaydet(); ciz(); });
    $('#basla').onclick = () => { S.hosgeldin = 1; kaydet(); sekme('ana'); };
  };
  EKRAN.tekrar = function () {
    const l = tekrarSorulari(); if (!l.length) return sekme('ana');
    Q = { S: l, anahtar: 't-tekrar', ileri: null, baslik: T(cocuk() ? 'Dünden hatırlıyor musun?' : 'Kısa tekrar', cocuk() ? 'Do you remember?' : 'Quick review'), renk: 'var(--ana)', k: 0, puan: 0 };
    yigin[yigin.length - 1] = ['soru', []]; ciz(); window.scrollTo(0, 0);
  };
  EKRAN.mola = function () {
    const sn = MOLA_SONRA;
    app.innerHTML = `${ust(T('Mola', 'Break'), false)}<main><section class="kart nazik" style="text-align:center"><div class="buyuk" aria-hidden="true" style="font-size:3rem">🌙</div><h2>${T('Bugünlük bu kadar, yarın devam edelim', 'That’s enough for today, let’s continue tomorrow')}</h2><p class="soluk">${T((S.limit || 3) + ' ders okudun, harikasın. Biraz dinlenmek de güzeldir.', 'You read ' + (S.limit || 3) + ' lessons, well done. A little rest is nice too.')}</p></section>
      <button class="btn" id="ana">${T('Ana ekrana dön', 'Back to home')}</button>
      ${sn ? `<button class="btn ikincil" id="devam">${T('Yine de bir ders daha', 'One more lesson anyway')}</button>` : ''}</main>`;
    $('#ana').onclick = () => sekme('ana');
    const dv = $('#devam'); if (dv) dv.onclick = () => git('kapi', () => { S.gunluk.devam = 1; kaydet(); yigin.pop(); git('ders', sn.x.id); });
  };
  EKRAN.sinav = function (id) {
    const z = SIN.find(x => x.id === id); if (!z) return geri();
    Q = { S: karistir(havuz(z)).slice(0, 10), anahtar: id, ileri: null, baslik: z.ad, renk: 'var(--ana)', k: 0, puan: 0 };
    yigin[yigin.length - 1] = ['soru', []]; ciz(); window.scrollTo(0, 0);
  };

  // Rozetler: kayıtlı veriden hesaplanır (ayrıca saklanmaz)
  function rozetler() {
    const n = TUM.filter(e => gecti(e.x.id)).length, tum = TUM.length, seri = Math.max(S.enSeri || 0, S.seri.gun || 0);
    const yil3 = Object.values(S.yildiz).filter(v => v === 3).length, tk = Object.values(S.tekrar).filter(r => r.lvl >= 1).length;
    const R = [
      ['🌱', n >= 1, 'İlk ders', 'First lesson', 'İlk dersini tamamla', 'Finish your first lesson'],
      ['📖', n >= 5, '5 ders', '5 lessons', '5 ders tamamla', 'Finish 5 lessons'],
      ['🧭', n >= 10, '10 ders', '10 lessons', '10 ders tamamla', 'Finish 10 lessons'],
      ['⛰️', n >= 25, '25 ders', '25 lessons', '25 ders tamamla', 'Finish 25 lessons'],
      ['🌟', n >= tum, 'Tüm dersler', 'All lessons', 'Bütün dersleri tamamla', 'Finish every lesson'],
      ['🔥', seri >= 3, '3 günlük seri', '3-day streak', '3 gün üst üste ders yap', 'Study 3 days in a row'],
      ['🌙', seri >= 7, '7 günlük seri', '7-day streak', '7 gün üst üste ders yap', 'Study 7 days in a row'],
      ['☀️', seri >= 14, '14 günlük seri', '14-day streak', '14 gün üst üste ders yap', 'Study 14 days in a row'],
      ['🎯', yil3 >= 5, '5 tam yıldız', '5 full stars', '5 derste sınavın hepsini doğru yap', 'Answer every question right in 5 lessons'],
      ['🔁', tk >= 10, 'Tekrar ustası', 'Review master', 'Tekrar kutusunda 10 soruyu hatırla', 'Remember 10 questions in the review box']
    ].map(([e, ok, a, b, ia, ib]) => ({ e, ok, ad: T(a, b), ip: T(ia, ib) }));
    DON.forEach(d => { const dd = d.dersler.filter(x => !x.sinavsiz); R.push({ e: '🏅', ok: dd.length && dd.every(x => gecti(x.id)), ad: d.ad, ip: T('Bu bölümün bütün derslerini tamamla', 'Finish all lessons of this section') }); });
    return R;
  }
  function rozetKarti() {
    const R = rozetler(), k = R.filter(r => r.ok).length;
    return `<section class="kart"><h2>${T('Rozetlerim', 'My badges')} <small class="soluk" style="font-weight:400;font-size:.8rem">· ${k}/${R.length}</small></h2><div class="rozetler">${R.map(r => `<div class="rozet ${r.ok ? 'kazanildi' : ''}" title="${esc(r.ip)}" role="img" aria-label="${esc(r.ad)}: ${r.ok ? T('kazanıldı', 'earned') : esc(r.ip)}"><span class="re" aria-hidden="true">${r.ok ? r.e : '🔒'}</span><small>${esc(r.ad)}</small></div>`).join('')}</div></section>`;
  }
  // Günlük hedef halkası (ana ekran)
  function hedefKarti() {
    const h = S.hedef || 1, n = S.gecmis[gunBugun()] || 0, o = Math.min(1, n / h), C = 2 * Math.PI * 26;
    return `<section class="kart hedef"><svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="${T('Bugünkü hedef: ' + n + ' / ' + h, 'Today’s goal: ' + n + ' / ' + h)}"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--cizgi)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ana)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * o).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">${n >= h ? '✓' : n + '/' + h}</text></svg>
      <div><b>${n >= h ? T('Bugünkü hedefi tamamladın!', 'Today’s goal is done!') : T('Bugünkü hedef', 'Today’s goal')}</b><p class="soluk" style="margin:2px 0 0">${n >= h ? T('Yarın da devam edelim.', 'Let’s continue tomorrow.') : T('Günde ' + h + ' ders', h + ' lesson' + (h > 1 ? 's' : '') + ' a day')}${currentStreak() ? ' · 🔥 ' + currentStreak() : ''}</p></div></section>`;
  }
  function favoriKarti() {
    const l = Object.keys(S.favori).map(ders).filter(Boolean); if (!l.length) return '';
    return `<section class="kart"><h2>${T('Kaydettiklerim', 'Saved lessons')}</h2><div class="ara-liste">${l.map(e => `<button class="ara-sonuc" data-ders="${e.x.id}">${esc(e.x.baslik)}<small>${esc(e.d.ad)}</small></button>`).join('')}</div></section>`;
  }
  function ozetKarti() {
    const tum = TUM.length, bitti = TUM.filter(e => gecti(e.x.id)).length;
    return `<section class="kart"><h2>${currentStreak() ? T(currentStreak() + ' günlük seri', currentStreak() + '-day streak') : T('İlerlemen', 'Your progress')}</h2><p class="soluk" style="margin:0 0 8px"><b>${bitti} / ${tum}</b> ${T('ders tamamlandı', 'lessons completed')}</p><div class="ilerle" style="margin:0"><i style="width:${bitti / tum * 100}%"></i></div></section>`;
  }
  // Android uygulamasında Google, WebView içinden girişe izin vermez; e-posta ile giriş kullanılır
  const yerliMi = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  // ------------------------------------------------------------ günlük hatırlatma (yalnız Android uygulaması)
  // Önümüzdeki 14 gün için seçilen saatte birer bildirim kurulur; bugün ders bitirildiyse bugünkü atlanır. Ayar telefona aittir, hesaba yazılmaz.
  const HATIR_K = 'siyer-yolum.hatir', HATIR_ID = Array.from({ length: 14 }, (_, i) => 5200 + i);
  let HATIR = { acik: false, saat: '20:00' };
  try { Object.assign(HATIR, JSON.parse(localStorage.getItem(HATIR_K) || '{}')); } catch (e) { }
  const bildirimE = () => (yerliMi() && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
  async function hatirKur(izinIste) {
    const ln = bildirimE(); if (!ln) return false;
    try {
      await ln.cancel({ notifications: HATIR_ID.map(id => ({ id })) });
      if (!HATIR.acik) return true;
      let izin = await ln.checkPermissions();
      if (izin.display !== 'granted' && izinIste) izin = await ln.requestPermissions();
      if (izin.display !== 'granted') return false;
      const [sa, dk] = HATIR.saat.split(':').map(Number), sn = siradaki(), l = [];
      const metin = [T('Bugün siyerden kısa bir ders oku.', 'Read a short seerah lesson today.'), sn ? T('Sıradaki ders: ', 'Next lesson: ') + sn.x.baslik : T('Bir dersi yeniden okumaya ne dersin?', 'How about rereading a lesson?'), T('Birkaç dakikada bir ders: yolculuğa devam edelim.', 'One lesson in a few minutes: let’s continue the journey.')];
      for (let g = 0; g < 14; g++) {
        const at = new Date(); at.setDate(at.getDate() + g); at.setHours(sa, dk, 0, 0);
        if (at.getTime() <= Date.now() + 60000 || (g === 0 && S.gecmis[gunBugun()])) continue;
        const r = ramOn() && ramadan(gunYaz(at)), id = r && RAMADAN_PLAN[r.day - 1];
        l.push({ id: HATIR_ID[g], title: T('Siyer Yolum', 'Seerah Path'), body: id ? ramDayName(r, r.day) + ': ' + ders(id).x.baslik : metin[g % metin.length], schedule: { at, allowWhileIdle: true }, isExactNotification: false });
      }
      if (l.length) await ln.schedule({ notifications: l });
      return true;
    } catch (e) { return false; }
  }
  function hatirGrubu() {
    if (!bildirimE() || aktifP) return '';
    return grup('hatir', T('Günlük hatırlatma', 'Daily reminder'), HATIR.acik ? T('Her gün ' + HATIR.saat, 'Every day at ' + HATIR.saat) : T('Kapalı', 'Off'), `<div class="secim" style="grid-template-columns:repeat(2,1fr);margin-top:8px" role="group" aria-label="${T('Hatırlatma', 'Reminder')}"><button data-hat="1" class="${HATIR.acik ? 'on' : ''}">${T('Açık', 'On')}</button><button data-hat="0" class="${HATIR.acik ? '' : 'on'}">${T('Kapalı', 'Off')}</button></div>
      <label class="baslik" for="hat-saat" style="display:block">${T('Saat', 'Time')}</label><input id="hat-saat" class="alan" type="time" value="${esc(HATIR.saat)}"><p class="soluk kucukyazi">${T('O gün ders bitirdiysen bildirim gelmez. Uygulama 14 gün hiç açılmazsa hatırlatma durur.', 'No notification on days you finish a lesson. Reminders stop if the app is not opened for 14 days.')}</p>`);
  }
  function hatirBagla() {
    const yaz = async izin => { try { localStorage.setItem(HATIR_K, JSON.stringify(HATIR)); } catch (e) { } const ok = await hatirKur(izin); if (!ok && HATIR.acik) { HATIR.acik = false; try { localStorage.setItem(HATIR_K, JSON.stringify(HATIR)); } catch (e) { } toast(T('Bildirim izni verilmedi. Telefonun ayarlarından açabilirsin.', 'Notifications are not allowed. You can enable them in your phone’s settings.')); } ciz(); };
    app.querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { HATIR.acik = b.dataset.hat === '1'; yaz(true); });
    const s = $('#hat-saat'); if (s) s.onchange = () => { if (/^\d\d:\d\d$/.test(s.value)) { HATIR.saat = s.value; yaz(false); } };
  }
  function hesapKarti() {
    const u = HESAP.u, hata = EKRAN.ben._hata ? `<p class="soluk" role="alert" style="color:var(--kotu)">${esc(EKRAN.ben._hata)}</p>` : '';
    if (u) return `<section class="kart"><h2>${T('Hesabın', 'Your account')}</h2><p class="soluk" style="margin:0 0 10px">${esc(u.email || '')}<br><small>${silmeYarim(u) ? T('Hesap silme yarım kaldı; eşitleme durdu. Bitirmek için “Hesabımı tamamen sil”e dokun.', 'Account deletion is unfinished; sync is paused. Tap “Delete my account completely” to finish.') : HESAP.durum === 'hata' ? T('Eşitlenemedi; internet gelince tekrar denenir.', 'Could not sync; will retry when online.') : T('İlerlemen hesabına kaydediliyor ✓', 'Your progress is saved to your account ✓')}</small></p><button class="btn ikincil" id="cikis">${T('Çıkış yap', 'Sign out')}</button><button class="btn ikincil" id="veri-sil" style="color:var(--kotu);border-color:var(--kotu)">${T(EKRAN.ben._silOnay ? 'Emin misin? Tekrar dokun' : 'Hesabımdaki Siyer Yolum verilerini sil', EKRAN.ben._silOnay ? 'Are you sure? Tap again' : 'Delete my Seerah Path data from my account')}</button><p class="soluk kucukyazi">${T('Buluttaki kayıt silinir ve çıkış yapılır; bu telefondaki ilerleme kalır. Hesabın kendisi ve Kur’an Yolum verilerin durur.', 'The cloud record is deleted and you are signed out; progress on this phone stays. The account itself and your Kur’an Yolum data stay.')}</p><button class="btn ikincil" id="hesap-sil" style="color:var(--kotu);border-color:var(--kotu)">${T('Hesabımı tamamen sil', 'Delete my account completely')}</button></section>`;
    return `<details class="kart" id="hesap-kart" open><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center"><b>${T('Hesabını bağla', 'Connect your account')}</b></summary><p class="soluk" style="margin:8px 0 10px">${T('İlerlemen kaybolmasın; Kur’an Yolum hesabınla giriş yap.', 'Keep your progress safe; sign in with your Kur’an Yolum account.')}</p>
      <form id="hesap-form"><input id="eposta" type="email" autocomplete="email" placeholder="${T('E-posta', 'Email')}" required style="width:100%;padding:12px;margin:0 0 8px;border:2px solid var(--cizgi);border-radius:var(--r);font:inherit;background:var(--kart);color:inherit;box-sizing:border-box">
      <input id="sifre" type="password" autocomplete="current-password" placeholder="${T('Şifre', 'Password')}" required minlength="6" style="width:100%;padding:12px;margin:0 0 8px;border:2px solid var(--cizgi);border-radius:var(--r);font:inherit;background:var(--kart);color:inherit;box-sizing:border-box">${hata}
      <button class="btn" type="submit" id="giris">${T('Giriş yap', 'Sign in')}</button></form>
      <button class="btn ikincil" id="kayit">${T('Hesap oluştur', 'Create account')}</button>
      ${yerliMi() ? '' : `<button class="btn ikincil" id="google">${T('Google ile devam et', 'Continue with Google')}</button>`}
      <p style="text-align:center;margin:8px 0 0"><a href="#" id="unuttum" class="lnk">${T('Şifremi unuttum', 'Forgot password')}</a></p></details>`;
  }
  function hesapBagla() {
    const c = $('#cikis'); if (c) c.onclick = () => window.Bulut.cikis().then(() => { HESAP.u = null; silmeIzi(); try { localStorage.setItem(ANAHTAR + '.bulut', '0'); } catch (e) { } ciz(); });
    const vs = $('#veri-sil'); if (vs) vs.onclick = async () => {
      if (!EKRAN.ben._silOnay) { EKRAN.ben._silOnay = 1; return ciz(); }
      EKRAN.ben._silOnay = 0; clearTimeout(HESAP.yazTimer);
      try { await window.Bulut.sil(); silmeIzi(); HESAP.u = null; await window.Bulut.cikis(); try { localStorage.setItem(ANAHTAR + '.bulut', '0'); } catch (e) { } toast(T('Buluttaki veriler silindi', 'Cloud data deleted')); }
      catch (e) { HESAP.u = window.Bulut.kullanici(); toast(T('Silinemedi; internet bağlantını kontrol et', 'Could not delete; check your connection')); }
      ciz();
    };
    const hs = $('#hesap-sil'); if (hs) hs.onclick = () => git('hesapSil');
    if (!$('#hesap-form')) return;
    bulutYukle(() => { }); // form açıldığında Firebase arka planda yüklenir
    const calis = f => async ev => { if (ev) ev.preventDefault(); EKRAN.ben._hata = ''; const e = $('#eposta').value, p = $('#sifre').value;
      try { const B = await new Promise(r => bulutYukle(r)); await f(B, e, p); HESAP.yeni = true; try { localStorage.setItem(ANAHTAR + '.bulut', '1'); } catch (x) { } hesapBaslatSifirla(); } catch (x) { EKRAN.ben._hata = x.message; ciz(); } };
    $('#hesap-form').onsubmit = calis((B, e, p) => B.giris(e, p));
    $('#kayit').onclick = calis((B, e, p) => B.kayit(e, p));
    const gg = $('#google'); if (gg) gg.onclick = calis(B => B.googleIle());
    $('#unuttum').onclick = async ev => { ev.preventDefault(); const e = $('#eposta').value; if (!e) { EKRAN.ben._hata = T('Önce e-posta adresini yaz.', 'Enter your email first.'); return ciz(); } try { const B = await new Promise(r => bulutYukle(r)); await B.sifreSifirla(e); toast(T('Şifre sıfırlama e-postası gönderildi', 'Password reset email sent')); } catch (x) { EKRAN.ben._hata = x.message; ciz(); } };
  }
  // Hesabı tamamen silme: hesap ortak olduğu için Kur'an Yolum verileri de silinir. Webdeki eşi: hesap-sil.html
  EKRAN.hesapSil = function () {
    const B = window.Bulut; if (!HESAP.u || !B) return EKRAN.ben();
    const sifreli = B.hesapTuru() === 'sifre';
    app.innerHTML = `${ust(T('Hesabımı sil', 'Delete my account'), true)}<main>
      <section class="kart"><h2>${esc(HESAP.u.email || '')}</h2><p><b>${T('Bu hesap Kur’an Yolum ile ortaktır. İki uygulamanın hesaptaki verileri de kalıcı olarak silinir ve geri getirilemez.', 'This account is shared with Kur’an Yolum. The account data of both apps is deleted for good and cannot be restored.')}</b></p>
      <ul><li>${T('Siyer Yolum: ilerlemen, sınavların, kaydettiğin dersler ve ayarların', 'Seerah Path: your progress, quizzes, saved lessons and settings')}</li><li>${T('Kur’an Yolum: bütün profillerin ilerlemesi ve notları', 'Kur’an Yolum: progress and notes of all profiles')}</li><li>${T('Kur’an Yolum: katıldığın sınıflardaki kaydın ve gönderdiğin ses kayıtları', 'Kur’an Yolum: your entry in classes you joined and the recordings you sent')}</li><li>${T('E-posta adresin ve giriş bilgilerin', 'Your email address and sign-in details')}</li></ul><p id="hs-sinif" hidden></p>
      <p class="soluk kucukyazi">${T('Telefonlarda kayıtlı ilerleme kendiliğinden silinmez. Çocuk profilleri bu telefonda kalır.', 'Progress stored on phones is not deleted by itself. Child profiles stay on this phone.')}</p></section>
      <form class="kart" id="hs-form">${sifreli ? `<label class="baslik" for="hs-sifre">${T('Onay için şifreni yaz', 'Enter your password to confirm')}</label><input id="hs-sifre" class="alan" type="password" autocomplete="current-password">` : `<p>${T('Onay için Google hesabını bir kez daha seçmen istenecek.', 'You will be asked to choose your Google account once more to confirm.')}</p>`}
      <label style="display:flex;gap:10px;align-items:center;min-height:48px"><input type="checkbox" id="hs-onay" style="width:22px;height:22px;flex:none"> <span>${T('İki uygulamadaki verilerimin de silineceğini anladım', 'I understand that my data in both apps will be deleted')}</span></label>
      <label style="display:flex;gap:10px;align-items:center;min-height:48px"><input type="checkbox" id="hs-yerel" style="width:22px;height:22px;flex:none"> <span>${T('Bu telefondaki ilerlememi de sil', 'Also delete my progress on this phone')}</span></label>
      <p id="hs-hata" role="alert" style="color:var(--kotu)"></p>
      <button class="btn" type="submit" id="hs-sil" disabled style="background:var(--kotu);color:var(--on-ana)">${T('Hesabımı kalıcı olarak sil', 'Delete my account for good')}</button><button class="btn ikincil" type="button" id="hs-vaz">${T('Vazgeç', 'Cancel')}</button></form></main>`;
    const dug = $('#hs-sil'), onay = $('#hs-onay'), yaz = m => { const e = $('#hs-hata'); if (e) e.textContent = m; };
    $('#hs-vaz').onclick = geri;
    let eksikTamam = false; // okunamayan kayıt uyarısı görüldü
    let bilindi = false; // hocalık durumu bilinmeden ve sınıfı varken düğme açılmaz
    const sinifBak = () => B.siniflarim().then(l => { bilindi = !l.length; const p = $('#hs-sinif'); if (p) { p.hidden = !l.length; p.style.color = 'var(--kotu)'; p.innerHTML = l.length ? `<b>${T('Hocası olduğun sınıf var: ', 'You still teach: ')}${esc(l.join(', '))}.</b> ${T('Öğrencilerinin verisi korunsun diye hesap şimdi silinemez. Önce <a href="https://latif07.github.io/tecvid-ogren/" target="_blank" rel="noopener">Kur’an Yolum</a>’da sınıfını açıp “Sınıfı sil”e dokun.', 'To protect your students’ data the account cannot be deleted yet. First open the class in <a href="https://latif07.github.io/tecvid-ogren/" target="_blank" rel="noopener">Kur’an Yolum</a> and delete it there.')}` : ''; } yaz(''); dug.disabled = !(onay.checked && bilindi); }, e => yaz(e.message + ' ' + T('Tekrar denemek için kutuyu işaretle.', 'Tick the box to try again.')));
    onay.onchange = () => { dug.disabled = !(onay.checked && bilindi); if (onay.checked && !bilindi) sinifBak(); };
    sinifBak();
    $('#hs-form').onsubmit = async ev => {
      ev.preventDefault(); if (dug.disabled || HESAP.mesgul) return;
      const s = sifreli ? $('#hs-sifre').value : ''; if (sifreli && !s) return yaz(T('Şifreni yaz.', 'Enter your password.'));
      yaz(''); document.activeElement && document.activeElement.blur();
      const o = document.createElement('div'); o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-modal', 'true'); o.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.6)';
      o.innerHTML = `<div class="kart"><h2>${T('Hesabın siliniyor…', 'Deleting your account…')}</h2><p>${T('Uygulamayı kapatma.', 'Do not close the app.')}</p></div>`; document.body.appendChild(o);
      const yerel = $('#hs-yerel').checked, onceYarim = silmeYarim(HESAP.u), uid = HESAP.u.uid; HESAP.mesgul = HESAP.siliniyor = true; clearTimeout(HESAP.yazTimer);
      try { if (await B.hesapDogrula(s, onceYarim) !== 'silinmis') { silmeIzi(uid); await B.hesapSil(s, eksikTamam); } }
      catch (x) {
        const yarim = x.yarim || onceYarim; eksikTamam = eksikTamam || !!x.okunamadi; if (!yarim) silmeIzi(); HESAP.mesgul = HESAP.siliniyor = false; o.remove(); // yarım kaldıysa iz durur, silinen veriler yeniden yüklenmez
        return yaz(x.message + ' ' + (x.belirsiz ? '' : yarim ? T('Verilerinin bir kısmı silinmiş olabilir ama hesabın duruyor. Bitirmek için tekrar dene.', 'Some of your data may be gone but your account is still there. Try again to finish.') : T('Hesabın silinmedi; tekrar deneyebilirsin.', 'Your account was not deleted; you can try again.')));
      }
      HESAP.u = null; HESAP.mesgul = HESAP.siliniyor = false; silmeIzi(); try { localStorage.setItem(ANAHTAR + '.bulut', '0'); } catch (e) { }
      if (yerel) { ilerlemeSil(); S.favori = {}; S.favSil = {}; kaydetYerel(); }
      o.remove(); sekme('ben'); toast(T('Hesabın silindi', 'Your account was deleted'));
    };
  };
  function hesapBaslatSifirla() { HESAP.u = null; hesapBaslat(); }
  // Ebeveyn kapısı: çocuk modundan çıkış, mola atlama ve Ben ayarları için basit işlem sorusu
  EKRAN.kapi = function (sonra) {
    const a = 20 + Math.floor(Math.random() * 40), b = 20 + Math.floor(Math.random() * 40);
    app.innerHTML = `${ust(T('Ebeveyn kapısı', 'Parent gate'), true)}<main><section class="kart nazik"><h2>${T('Bu bölüm büyükler için 🔒', 'This part is for grown-ups 🔒')}</h2><p class="soluk">${T('Devam etmek için işlemi çöz:', 'To continue, solve this sum:')}</p><p style="font-size:1.6rem;font-weight:700;margin:6px 0 12px">${a} + ${b} = ?</p><input id="kcev" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" style="width:100%;padding:12px;font-size:1.2rem;border:2px solid var(--cizgi);border-radius:12px;background:var(--kart);color:var(--metin)" aria-label="${T('Cevap', 'Answer')}"><p id="khata" class="soluk" role="alert" style="color:var(--kotu);min-height:1.4em"></p></section><button class="btn" id="kok">${T('Devam', 'Continue')}</button></main>`;
    const ok = () => { if (+$('#kcev').value === a + b) { EBV = true; yigin.pop(); if (typeof sonra === 'function') sonra(); else ciz(); } else { $('#khata').textContent = T('Cevap doğru değil, tekrar dene.', 'That is not right, try again.'); $('#kcev').value = ''; } };
    $('#kok').onclick = ok; $('#kcev').onkeydown = e => { if (e.key === 'Enter') ok(); };
  };
  // Çocuk etkinliği: dersteki olayları doğru sıraya diz (dokunarak)
  // Yalnız olay kartları gerçekten zaman sırasında olan dersler (konu dersleri ve vefat dersleri dışarıda)
  const SIRALI = ['fil', 'sut', 'hatice', 'hacer', 'vahiy', 'habese', 'hamza', 'omer-islam', 'boykot', 'taif', 'isra', 'akabe', 'hicret', 'medine-ilk', 'kible', 'kaynuka', 'uhud', 'nadir', 'zeyd', 'hudeybiye', 'kaza', 'mute', 'veda', 'ebubekir', 'hasan'];
  EKRAN.oyun = function (id) {
    const e = ders(id); if (!e) return sekme('ana');
    const v = e.x[S.mod] || e.x.buyuk, ol = v.olaylar.map((o, i) => ({ i, t: (o.e ? o.e + ' ' : '') + o.b }));
    const st = EKRAN.oyun._s && EKRAN.oyun._s.id === id ? EKRAN.oyun._s : (EKRAN.oyun._s = { id, k: 0, sira: karistir(ol), yanlis: 0 });
    const bitti = st.k >= ol.length;
    app.innerHTML = `${ust(T('Olayları sırala', 'Put the events in order'), true)}<main style="--renk:${e.d.renk}"><h2 class="ders-baslik" style="font-size:1.2rem">${esc(e.x.baslik)}</h2>
      <p class="soluk">${bitti ? '' : T('Önce hangisi oldu? Sırayla dokun.', 'Which came first? Tap them in order.')}</p>
      ${bitti ? `<section class="kart nazik" style="text-align:center"><div class="buyuk" aria-hidden="true" style="font-size:3rem">🎉</div><h2>${T('Aferin!', 'Well done!')}</h2><p class="soluk">${T('Olayları doğru sıraya dizdin.', 'You put the events in the right order.')}</p></section>` : ''}
      <div id="oyun-liste">${st.sira.map(o => `<button class="sik" data-o="${o.i}" data-harf="${o.i < st.k ? o.i + 1 : '?'}" ${o.i < st.k ? 'disabled class="sik dogru"' : ''}>${esc(o.t)}</button>`).join('')}</div>
      <p class="soluk" id="oyun-ip" role="status" aria-live="polite"></p>
      ${bitti ? `<button class="btn" id="oyun-bitti">${T('Derse dön', 'Back to the lesson')}</button>` : ''}</main>`;
    app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      if (+b.dataset.o === st.k) { st.k++; ciz(); } else { $('#oyun-ip').textContent = T('Hmm, bir daha düşün 🙂', 'Hmm, think again 🙂'); b.classList.add('yanlis'); b.dataset.ek = ''; setTimeout(() => b.classList.remove('yanlis'), 700); }
    });
    const ob = $('#oyun-bitti'); if (ob) ob.onclick = () => { EKRAN.oyun._s = null; geri(); };
  };
  // "Bu hafta": ebeveyn için özet (yalnız yerel veriden)
  function haftaKarti() {
    let hafta = 0; for (let i = 0; i < 7; i++) hafta += S.gecmis[gunEkle(-i)] || 0;
    const b = gunBugun(), bekleyen = Object.values(S.tekrar).filter(r => r.due <= b).length;
    const zor = {}; Object.entries(S.tekrar).forEach(([k, r]) => { if (r.lvl === 0) { const id = k.split('#')[0]; zor[id] = (zor[id] || 0) + 1; } });
    const zl = Object.entries(zor).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id]) => { const e = ders(id); return e ? e.x.baslik : id; });
    const hz = (typeof HASSAS !== 'undefined' ? HASSAS : []).map(id => ders(id)).filter(e => e && !gecti(e.x.id)).slice(0, 3).map(e => e.x.baslik);
    return `<section class="kart"><h2>${T('Bu hafta', 'This week')}</h2><p class="soluk" style="margin:0 0 6px"><b>${hafta}</b> ${T('ders tamamlandı (son 7 gün)', 'lessons completed (last 7 days)')} · <b>${bekleyen}</b> ${T('tekrar sorusu bekliyor', 'review questions waiting')}</p>
      ${zl.length ? `<p class="soluk" style="margin:0 0 6px">${T('Tekrar edilmesi iyi olabilecek konular: ', 'Topics that may need a review: ')}${esc(zl.join(', '))}</p>` : ''}
      ${hz.length ? `<p class="soluk" style="margin:0">${T('Birlikte okumak isteyebileceğin hüzünlü dersler: ', 'Sad lessons you may want to read together: ')}${esc(hz.join(', '))}</p>` : ''}</section>`;
  }
  // Gizlilik: tek kaynak gizlilik.html (mağaza ve web için ayrı sayfa olarak da açılır)
  EKRAN.gizlilik = function () {
    app.innerHTML = `${ust(T('Gizlilik', 'Privacy'), true)}<main><section class="kart gizlilik" id="giz"><p class="soluk">${T('Yükleniyor…', 'Loading…')}</p></section></main>`;
    const dil = S.dil;
    fetch('gizlilik.html').then(r => r.text()).then(h => { const a = new DOMParser().parseFromString(h, 'text/html').querySelector('article[lang="' + dil + '"]'), k = $('#giz'); if (a && k) k.innerHTML = a.innerHTML; }, () => { const k = $('#giz'); if (k) k.textContent = T('Açılamadı; internet gelince tekrar dene.', 'Could not open; try again when online.'); });
  };
  // Boyama sayfası: dersin çizimi renksiz çizgiye çevrilir; renk seçip şekle dokunulur. Tarayıcıda yazdırılabilir.
  const BOYA_R = [['#e5484d', 'Kırmızı', 'Red'], ['#f5a623', 'Turuncu', 'Orange'], ['#ffd54a', 'Sarı', 'Yellow'], ['#4fb06a', 'Yeşil', 'Green'], ['#4a9be0', 'Mavi', 'Blue'], ['#8e5ac8', 'Mor', 'Purple'], ['#ff9aa8', 'Pembe', 'Pink'], ['#a8703d', 'Kahverengi', 'Brown'], ['#2b2b2b', 'Siyah', 'Black'], ['#ffffff', 'Beyaz (sil)', 'White (erase)']];
  const BOYANAN = {}; let BOYA_SEC = 0; // boyananlar uygulama açıkken hatırlanır
  EKRAN.boyama = function (id) {
    const e = ders(id); if (!e || !CIZIM_C[id]) return geri();
    app.innerHTML = `${ust(T('Boyama', 'Colouring'), true)}<main class="boyama"><h2 class="ders-baslik">${esc(e.x.baslik)}</h2><figure class="tuval" role="img" aria-label="${esc(T(CIZIM[id].ad[0], CIZIM[id].ad[1]))}">${CIZIM_C[id].svg ? CIZIM_C[id].svg() : CIZIM_C[id]()}</figure>
      <div class="boyalar yazma" role="group" aria-label="${T('Renkler', 'Colours')}">${BOYA_R.map((b, i) => `<button data-b="${i}" style="background:${b[0]}" aria-label="${T(b[1], b[2])}" aria-pressed="${i === BOYA_SEC}"></button>`).join('')}</div>
      <p class="soluk yazma">${T('Bir renk seç, sonra resme dokun.', 'Pick a colour, then tap the picture.')}</p>
      <button class="btn ikincil yazma" id="btemiz">${T('Baştan başla', 'Start again')}</button>${yerliMi() ? '' : `<button class="btn yazma" id="byaz">${T('Yazdır', 'Print')}</button>`}</main>`;
    const svg = $('.tuval svg'), B = BOYANAN[id] = BOYANAN[id] || {};
    const parlak = c => { const m = String(c).match(/\d+/g); return m ? (+m[0] * .3 + +m[1] * .59 + +m[2] * .11) : 255; };
    const bilgi = [...svg.querySelectorAll('path,rect,circle,ellipse,polygon')].map(s => { const c = getComputedStyle(s); return { s, f: c.fill, st: c.stroke, o: +c.opacity, w: parseFloat(c.strokeWidth), kalin: parseFloat(c.strokeWidth) >= 6 && c.strokeDasharray === 'none' }; });
    bilgi.forEach(({ s, f, st, o, w, kalin }, i) => {
      if (o < 1) return s.remove(); // ışık ve gölge katmanları boyamada yok
      // kalın renkli çizgiyle çizilen parçalar (ör. filin hortumu) da boyanır
      if (f === 'none' && kalin && parlak(st) >= 90) { const k = s.cloneNode(); k.setAttribute('stroke', '#333'); k.setAttribute('stroke-width', w + 5); k.setAttribute('pointer-events', 'none'); s.before(k); s.setAttribute('stroke', B[i] || '#fff'); s.style.cursor = 'pointer'; s.addEventListener('click', () => { const r = BOYA_R[BOYA_SEC][0]; s.setAttribute('stroke', r); B[i] = r; }); return; }
      if (st !== 'none') s.setAttribute('stroke', '#333');
      if (f === 'none') return s.setAttribute('pointer-events', 'none');
      if (st === 'none') { const k = s.getBBox(); if (parlak(f) < 90 && k.width < 12) return s.setAttribute('pointer-events', 'none'); s.setAttribute('stroke', '#333'); s.setAttribute('stroke-width', '1.5'); } // göz gibi küçük noktalar siyah kalır
      s.setAttribute('fill', B[i] || '#fff'); s.style.cursor = 'pointer';
      s.addEventListener('click', () => { const r = BOYA_R[BOYA_SEC][0]; s.setAttribute('fill', r); B[i] = r; });
    });
    app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { BOYA_SEC = +b.dataset.b; app.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#btemiz').onclick = () => { delete BOYANAN[id]; ciz(); };
    if ($('#byaz')) $('#byaz').onclick = () => window.print();
  };
  // Öğretmenler için: ders özeti, soru kâğıdı ve ayrı sayfada cevap anahtarı
  EKRAN.yazdir = function (id) {
    const e = ders(id); if (!e) return geri(); const x = e.x, v = x[S.mod] || x.buyuk, H = 'ABCD';
    // Veride doğru şık çoğunlukla başta; kâğıtta yeri değişsin ama aynı ders hep aynı çıksın
    const SOR = x.sorular.map((q, i) => { const k = ([...id].reduce((t, c) => t + c.charCodeAt(0), 0) + i * 2) % q.sec.length, sec = q.sec.slice(k).concat(q.sec.slice(0, k)); return { s: q.s, sec, d: sec.indexOf(q.sec[q.d]) }; });
    app.innerHTML = `${ust(T('Yazdır', 'Print'), true)}<main class="kagit"><div class="yazma"><button class="btn" id="yz">${T('Yazdır', 'Print')}</button><button class="btn ikincil" id="yb">${T('Bu dersin boyama sayfası', 'Colouring page for this lesson')}</button></div>
      <section><h2>${esc(x.baslik)}</h2><p>${esc(TRK(x.yil))}</p><p>${esc(v.ozet)}</p><ul>${v.olaylar.map(o => `<li><b>${esc(o.b)}:</b> ${esc(o.m)}</li>`).join('')}</ul></section>
      <section class="yeni-sayfa"><h2>${esc(x.baslik)}: ${T('sorular', 'questions')}</h2><p class="adsatir"><span>${T('Ad', 'Name')}:</span><span>${T('Tarih', 'Date')}:</span></p><ol>${SOR.map(q => `<li><b>${esc(q.s)}</b><ol type="A">${q.sec.map(s => `<li>${esc(s)}</li>`).join('')}</ol></li>`).join('')}</ol></section>
      <section class="yeni-sayfa"><h2>${T('Cevap anahtarı', 'Answer key')}</h2><ol>${SOR.map(q => `<li><b>${H[q.d]}</b> · ${esc(q.sec[q.d])}</li>`).join('')}</ol><p><small>${T('Siyer Yolum · metinler TDV İslâm Ansiklopedisi’ne göre hazırlanmıştır.', 'Seerah Path · texts are based on the TDV Encyclopedia of Islam.')}</small></p></section></main>`;
    $('#yz').onclick = () => window.print(); $('#yb').onclick = () => git('boyama', id);
  };
  const nrm = z => String(z).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f‘’']/g, '').replace(/ı/g, 'i');
  const dersDugme = id => { const e = ders(id); return e ? `<button class="cip" data-ders="${id}">${esc(e.x.baslik)}</button>` : ''; };
  const dersBagla = () => app.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
  // Kişiler sözlüğü
  EKRAN.kisiler = function () {
    const dl = S.dil === 'en' ? 1 : 0;
    app.innerHTML = `${ust(T('Kişiler', 'People'), true)}<main><div class="ara"><input id="kara" type="search" autocomplete="off" placeholder="${T('Kişi ara (ör. Bilâl)', 'Search a person (e.g. Bilal)')}" aria-label="${T('Kişi ara', 'Search people')}"></div>
      ${KISI_GRUP.map(([g, tr, en]) => `<section class="kgrup"><h2 class="baslik">${T(tr, en)}</h2>${KISI.filter(k => k.g === g).map(k => `<article class="kart kisi" data-ara="${esc(nrm(k.ad[dl]))}"><h3>${esc(k.ad[dl])}</h3><p>${esc(k.a[dl])}</p><div class="cipler">${k.d.map(dersDugme).join('')}</div></article>`).join('')}</section>`).join('')}
      <p class="soluk" id="kyok" role="status" hidden>${T('Sonuç bulunamadı.', 'No results.')}</p><p class="soluk kucukyazi">${T('Bilgiler derslerdeki DİA kaynaklı metinlerden özetlenmiştir.', 'Summarised from the lessons, which are based on the TDV Encyclopedia of Islam (DİA).')}</p></main>`;
    $('#kara').oninput = e => { const q = nrm(e.target.value.trim()); let n = 0; app.querySelectorAll('.kisi').forEach(k => { const v = k.dataset.ara.includes(q); k.hidden = !v; if (v) n++; }); app.querySelectorAll('.kgrup').forEach(g => { g.hidden = !g.querySelector('.kisi:not([hidden])'); }); $('#kyok').hidden = n > 0; };
    dersBagla();
  };
  // The whole Ramadan plan; any day can be opened at any time
  EKRAN.ramazan = function () {
    const r = ramadan() || Object.assign({ day: 0 }, RAMADANS[RAMADANS.length - 1]), on = !!ramOn(), done = RAMADAN_PLAN.filter(ramRead).length;
    const date = i => { const d = new Date(r.from + 'T12:00:00'); d.setDate(d.getDate() + i); return d.toLocaleDateString(T('tr-TR', 'en-GB'), { day: 'numeric', month: 'long', weekday: 'short' }); };
    app.innerHTML = `${ust(T('30 günde siyer', 'Seerah in 30 days'), true)}<main><section class="kart"><p>${T('Her gün bir ders, olayların sırasıyla. Bir gün kaçırırsan sorun değil; ders burada seni bekler.', 'One lesson a day, in the order of events. If you miss a day, that is fine; the lesson waits for you here.')}</p>
      ${on ? `<b>${done} / ${RAMADAN_PLAN.length}</b> ${T('ders okundu', 'lessons read')}<div class="ilerle" style="margin-bottom:0"><i style="width:${done / RAMADAN_PLAN.length * 100}%"></i></div>` : ramadan() ? `<button class="btn" id="ramJoin">${T('Plana katıl', 'Join the plan')}</button>` : ''}</section>
      <ol class="ram-list">${RAMADAN_PLAN.map((id, i) => { const ok = ramRead(id), now = r.day === i + 1;
        return `<li><button data-ders="${id}" class="${ok ? 'done' : ''}${now ? ' now' : ''}" ${now ? 'aria-current="date"' : ''}><span class="stop-no">${ok ? IKON.tik : i + 1}</span><span class="stop-text"><b>${esc(ders(id).x.baslik)}</b><small>${now ? T('Bugün', 'Today') : date(i)}${i >= r.days ? ' · ' + T('Bayram', 'Eid') : ''}${ramNote(id) ? ' · ' + esc(ramNote(id)) : ''}</small>${ok ? `<span class="sr">${T('okundu', 'read')}</span>` : ''}</span></button></li>`; }).join('')}</ol>
      <p class="soluk kucukyazi">${T('Günler Diyanet takvimine göredir.', 'Days follow the Diyanet calendar; your mosque may start on another day.')}${r.days < 30 ? T(' Bu yıl Ramazan 29 gün; son ders bayramın ilk gününe gelir.', ' Ramadan has 29 days this year, so the last lesson is on the first day of Eid.') : ''}</p>
      ${on ? `<button class="btn ikincil" id="ramLeave">${T('Plandan ayrıl', 'Leave the plan')}</button>` : ''}</main>`;
    if ($('#ramJoin')) $('#ramJoin').onclick = () => { ramJoin(true); toast(T('Plana katıldın', 'You joined the plan')); sekme('ana'); };
    if ($('#ramLeave')) $('#ramLeave').onclick = () => { ramJoin(false); toast(T('Plandan ayrıldın; okudukların duruyor', 'You left the plan; what you read is kept')); ciz(); };
    dersBagla();
  };
  // Zaman çizgisi: doğumdan dört halife döneminin sonuna tek liste
  EKRAN.cizgi = function () {
    const DN = [[0, 'Mekke’de çocukluk ve gençlik', 'Childhood and youth in Mecca'], [610, 'Mekke dönemi', 'The Meccan period'], [622, 'Medine dönemi', 'The Medinan period'], [632, 'Dört halife dönemi', 'The four caliphs']];
    const yil = k => +k[0].replace('~', ''), son = i => i + 1 < DN.length ? DN[i + 1][0] : 9999;
    // 622 ve 632’de sınırı olay belirler: Akabe Mekke’de, İbrâhim’in vefatı ile Veda Haccı ve vefat Medine dönemindedir
    const dn = k => k[3] === 'akabe' ? 1 : yil(k) === 632 ? 2 : DN.findIndex((d, i) => yil(k) >= d[0] && yil(k) < son(i));
    app.innerHTML = `${ust(T('Zaman çizgisi', 'Timeline'), true)}<main>${DN.map((d, i) => `<h2 class="baslik">${T(d[1], d[2])}</h2><ol class="krono">${KRONO.filter(k => dn(k) === i).map(k => { const v = k[3] && ders(k[3]), ic = `<b>${k[0]}</b><span>${esc(T(k[1], k[2]))}</span>`; return `<li>${v ? `<button data-ders="${k[3]}">${ic}</button>` : `<div>${ic}</div>`}</li>`; }).join('')}</ol>`).join('')}
      <p class="soluk kucukyazi">${T('Dokunulabilen olaylar dersini açar. “~” yaklaşık demektir. Tarihler DİA «Muhammed» maddesinin kronolojisine ve derslere göredir; peygamberlikten önceki yıllar 571 doğumuna göre hesaplanmıştır.', 'Events you can tap open their lesson. “~” means approximate. Dates follow the chronology of the DİA article “Muhammed” and the lessons; years before prophethood assume a birth in 571.')}</p></main>`;
    dersBagla();
  };
  // Profil değiştirme: çocuk profilinden asıl profile dönüş ebeveyn kapısından geçer
  EKRAN.profil = function () {
    const sil = EKRAN.profil._sil, yaz = p => { try { localStorage.setItem(PROFIL_K, JSON.stringify(p)); return true; } catch (e) { toast(T('Telefona kaydedilemedi', 'Could not save on this phone')); return false; } };
    const satir = (id, ad, alt) => { const on = id === (aktifP ? aktifP.id : ''); return `<div class="pro"><button class="bolum" data-p="${esc(id)}" ${on ? 'aria-current="true"' : ''}><span class="ikon">${id ? IKON.cocuk : IKON.ben}</span><span class="bad">${esc(ad)}<small>${on ? T('Şu an açık', 'Open now') : alt}</small></span>${on ? IKON.tik : ''}</button>${id && !aktifP ? `<button class="psil" data-psil="${esc(id)}" aria-label="${T(esc(ad) + ' profilini sil', 'Delete profile ' + esc(ad))}">${sil === id ? T('Emin misin?', 'Sure?') : IKON.sil}</button>` : ''}</div>`; };
    app.innerHTML = `${ust(T('Kim öğreniyor?', 'Who is learning?'), true)}<main>${satir('', T('Asıl profil', 'Main profile'), T('Yetişkin; hesaba bağlanabilir', 'Adult; can be linked to an account'))}${PROFIL.l.map(p => satir(p.id, p.ad, T('Çocuk profili', 'Child profile'))).join('')}
      ${aktifP ? '' : PROFIL.l.length < 6 ? `<form class="kart" id="pro-form" style="margin-top:16px"><h2>${T('Çocuk ekle', 'Add a child')}</h2><label for="pro-ad" class="soluk">${T('Takma ad', 'Nickname')}</label><input id="pro-ad" class="alan" maxlength="16" required autocomplete="off" style="margin:6px 0 10px"><button class="btn" type="submit">${T('Ekle ve aç', 'Add and open')}</button></form>` : ''}
      <p class="soluk kucukyazi">${T('Çocuk profilleri yalnız bu telefonda durur; hesaba eşitlenmez. Uygulama kaldırılırsa silinir.', 'Child profiles stay only on this phone and are not synced to the account. They are deleted if the app is removed.')}</p></main>`;
    const ac = id => { kaydetYerel(); if (yaz({ aktif: id, l: PROFIL.l })) location.reload(); };
    app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const id = b.dataset.p; if (id === (aktifP ? aktifP.id : '')) return; if (aktifP && !id) git('kapi', () => ac('')); else ac(id); });
    app.querySelectorAll('[data-psil]').forEach(b => b.onclick = () => { const id = b.dataset.psil; if (sil !== id) { EKRAN.profil._sil = id; return ciz(); } EKRAN.profil._sil = ''; const l = PROFIL.l.filter(p => p.id !== id); if (yaz({ aktif: '', l })) { PROFIL.l = l; try { localStorage.removeItem(pAnahtar(id)); } catch (e) { } ciz(); toast(T('Profil silindi', 'Profile deleted')); } });
    const f = $('#pro-form'); if (f) f.onsubmit = e => { e.preventDefault(); const ad = $('#pro-ad').value.trim(); if (!ad) return; const id = Date.now().toString(36);
      try { localStorage.setItem(pAnahtar(id), JSON.stringify({ mod: 'cocuk', dil: S.dil, tema: S.tema, yuz: S.yuz, yazi: S.yazi, limit: S.limit, hosgeldin: 1 })); } catch (x) { }
      PROFIL.l.push({ id, ad }); ac(id); };
  };
  // "Ben" ekranında katlanan bölümler: kapalı başlar, açılan bölüm ekran yenilenince açık kalır
  const GRUP_ACIK = {};
  const grup = (id, ad, alt, ic) => `<details class="detay grup" data-grup="${id}" ${GRUP_ACIK[id] ? 'open' : ''}><summary><span>${ad}<small>${alt}</small></span></summary>${ic}</details>`;
  function renkSecimi() {
    const ad = { zumrut: cocuk() ? T('Turuncu', 'Orange') : T('Gece ve kum', 'Night and sand'), yesil: T('Zümrüt', 'Emerald'), firuze: T('Firuze', 'Turquoise'), mavi: T('Gece mavisi', 'Night blue'), lavanta: T('Lavanta', 'Lavender'), gul: T('Gül', 'Rose'), toprak: T('Toprak', 'Earth') };
    return `<div class="secim renkler" role="group" aria-label="${T('Renk', 'Colour')}">${AYAR.renk.map(k => `<button data-r="${k}" class="${S.renk === k ? 'on' : ''}" aria-pressed="${S.renk === k}"><i class="nokta" data-n="${k}" aria-hidden="true"></i>${ad[k]}</button>`).join('')}</div>`;
  }
  const renkBagla = () => app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = b.dataset.r; S.renk = k; kaydet(); ciz(); const y = app.querySelector(`[data-r="${k}"]`); if (y) y.focus({ preventScroll: true }); });
  EKRAN.ben = function () {
    const sifirlaOnay = EKRAN.ben._onay;
    if (cocuk() && !EBV) {
      app.innerHTML = `${ust(T('Ben', 'Me'), false)}<main>${ozetKarti()}${favoriKarti()}<section class="kart"><h2>${T('Rengini seç', 'Pick your colour')}</h2>${renkSecimi()}</section>${rozetKarti()}<button class="bolum" id="ebv"><span class="ikon">${IKON.degis}</span><span class="bad">${T('Ebeveyn bölümü 🔒', 'Parent area 🔒')}</span></button><p class="soluk kucukyazi">${T('Dil, mod, hesap, ders süresi ve ilerleme özeti burada; açmak için işlem sorulur.', 'Language, mode, account, lesson limit and progress summary are here; a quick sum is asked to open it.')}</p></main>`;
      renkBagla();
      $('#ebv').onclick = () => git('kapi', () => { EBV = true; ciz(); });
      app.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
      return;
    }
    const RZ = rozetler();
    app.innerHTML = `${ust(T('Ben', 'Me'), false)}<main>
      ${ozetKarti()}
      <p class="baslik">${T('Dil', 'Language')}</p>
      <div class="secim" style="grid-template-columns:repeat(2,1fr)" role="group" aria-label="${T('Dil', 'Language')}"><button data-dil="tr" class="${S.dil === 'tr' ? 'on' : ''}" lang="tr">Türkçe</button><button data-dil="en" class="${S.dil === 'en' ? 'on' : ''}" lang="en">English</button></div>
      <p class="baslik">${T('Yazı boyutu', 'Text size')}</p>
      <div class="secim" role="group" aria-label="${T('Yazı boyutu', 'Text size')}">${[[100, 'Normal', 'Normal'], [120, 'Büyük', 'Large'], [140, 'Çok büyük', 'Extra large']].map(([v, a, e]) => `<button data-y="${v}" class="${(S.yazi || 100) === v ? 'on' : ''}" style="font-size:${v / 100}rem">${T(a, e)}</button>`).join('')}</div>
      <div style="height:18px"></div>
      ${aktifP ? '' : hesapKarti()}
      <button class="bolum" data-git="profil" style="margin-bottom:14px"><span class="ikon">${IKON.cocuk}</span><span class="bad">${T('Çocuk profilleri', 'Child profiles')}<small>${PROFIL.l.length ? esc(PROFIL.l.map(p => p.ad).join(', ')) : T('Her çocuğun ilerlemesi ayrı tutulsun', 'Keep each child’s progress separate')}</small></span></button>
      ${favoriKarti()}
      ${grup('gorunum', T('Mod ve tema', 'Mode and theme'), T(cocuk() ? 'Çocuk modu' : 'Yetişkin modu', cocuk() ? 'Kids mode' : 'Adult mode'), `${aktifP ? '' : `      <p class="baslik">${T('Görünüm modu', 'Display mode')}</p>
      <div class="secim" style="grid-template-columns:repeat(2,1fr)" role="group" aria-label="${T('Mod', 'Mode')}"><button data-m="buyuk" class="${cocuk() ? '' : 'on'}">${T('Yetişkin', 'Adult')}</button><button data-m="cocuk" class="${cocuk() ? 'on' : ''}">${T('Çocuk', 'Kids')}</button></div>
      <p class="soluk kucukyazi">${T('Çocuk modunda anlatım kısa ve emojili; Yetişkin modunda ayrıntılı ve kaynaklıdır (yazıyı büyütmek için yukarıdaki “Yazı boyutu”nu kullan).', 'In kids mode the account is short and with emoji; in adult mode it is detailed and sourced.')}</p>`}
      <p class="baslik">${T('Renk', 'Colour')}</p>
      ${renkSecimi()}
      <p class="baslik">${T('Tema', 'Theme')}</p>
      <div class="secim" role="group" aria-label="${T('Tema', 'Theme')}"><button data-t="oto" class="${S.tema === 'oto' ? 'on' : ''}">${T('Otomatik', 'Auto')}</button><button data-t="acik" class="${S.tema === 'acik' ? 'on' : ''}">${T('Açık', 'Light')}</button><button data-t="koyu" class="${S.tema === 'koyu' ? 'on' : ''}">${T('Koyu', 'Dark')}</button></div>
      <p class="baslik">${T('Çocuk çizimlerinde hayvanlar', 'Animals in the kids’ drawings')}</p>
      <div class="secim" style="grid-template-columns:repeat(2,1fr)" role="group" aria-label="${T('Çocuk çizimlerinde hayvanlar', 'Animals in the kids’ drawings')}"><button data-yz="var" class="${S.yuz === 'yok' ? '' : 'on'}">${T('Yüzlü', 'With faces')}</button><button data-yz="yok" class="${S.yuz === 'yok' ? 'on' : ''}">${T('Yüzsüz', 'Without faces')}</button></div>
      <p class="soluk kucukyazi">${T('“Yüzsüz” seçilince deve, koyun ve kuş gibi hayvanların gözü ve ağzı çizilmez; boyama sayfaları da böyle olur. İnsan figürü zaten hiç yoktur. Emojiler değişmez.', '“Without faces” leaves out the eyes and mouths of camels, sheep, birds and other animals, on colouring pages too. People are never drawn. Emoji stay the same.')}</p>
`)}
      ${grup('hedef', T('Günlük hedef ve çocuk sınırı', 'Daily goal and kids limit'), T('Hedef ' + (S.hedef || 1) + ' ders · çocukta en çok ' + (S.limit || 3), 'Goal ' + (S.hedef || 1) + ' · kids up to ' + (S.limit || 3)), `      <p class="baslik">${T('Günlük hedefin', 'Your daily goal')}</p>
      <div class="secim" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="${T('Günlük hedef', 'Daily goal')}">${[1, 2, 3].map(v => `<button data-hed="${v}" class="${(S.hedef || 1) === v ? 'on' : ''}">${v} ${T('ders', v > 1 ? 'lessons' : 'lesson')}</button>`).join('')}</div>
      <p class="baslik">${T('Çocuk modunda günde kaç ders?', 'Lessons per day in kids mode')}</p>
      <div class="secim" style="grid-template-columns:repeat(4,1fr)" role="group" aria-label="${T('Günlük ders sınırı', 'Daily lesson limit')}">${[1, 2, 3, 5].map(v => `<button data-lim="${v}" class="${(S.limit || 3) === v ? 'on' : ''}">${v}</button>`).join('')}</div>
`)}
      ${hatirGrubu()}
      ${grup('rozet', T('Rozetlerim', 'My badges'), RZ.filter(z => z.ok).length + ' / ' + RZ.length, rozetKarti())}
      ${grup('hafta', T('Bu hafta', 'This week'), T('Haftalık özet ve zorlanılan dersler', 'Weekly summary and difficult lessons'), haftaKarti())}
      ${grup('uygulama', T('Uygulama', 'App'), T('Gizlilik, sıfırlama', 'Privacy, reset'), `      ${yerliMi() ? '' : `<button class="bolum" id="cevrimdisi"><span class="ikon">${IKON.harita}</span><span class="bad">${T('Fotoğrafları çevrimdışı için indir', 'Download photos for offline use')}<small class="soluk" style="display:block;font-weight:400">${T('Uygulama bir kez açıldıktan sonra yazılar çevrimdışı da çalışır; fotoğraflar açıldıkça saklanır.', 'After the first open the text works offline; photos are stored as you view them.')}</small></span></button>`}
      <button class="bolum" data-git="gizlilik"><span class="ikon">${IKON.kitap}</span><span class="bad">${T('Gizlilik', 'Privacy')}<small>${T('Hangi bilgiler nerede saklanır, nasıl silinir', 'What is stored, where, and how to delete it')}</small></span></button>
      <button class="bolum" id="yorumYaz"><span class="ikon">${IKON.kitap}</span><span class="bad">${T('Yorum yaz', 'Send feedback')}<small>${T('Görüşünü ve isteğini bize gönder', 'Send us your thoughts and requests')}</small></span></button>
      <button class="bolum tehlike" id="sifirla"><span class="ikon" style="color:var(--kotu)">${IKON.sil}</span><span class="bad">${T(sifirlaOnay ? 'Emin misin? Tekrar dokun' : 'İlerlemeyi sıfırla', sifirlaOnay ? 'Are you sure? Tap again' : 'Reset progress')}<small>${T(sifirlaOnay ? 'Dersler, yıldızlar, seri ve sınav sonuçları silinir; kaydettiklerin kalır' : 'Dersler, yıldızlar, seri ve sınav sonuçları silinir', sifirlaOnay ? 'Lessons, stars, streak and quiz results will be deleted; saved lessons stay' : 'Lessons, stars, streak and quiz results are deleted')}</small></span></button>`)}
      <p class="soluk kucukyazi" style="margin-top:18px">${T('İçerik taslaktır: tarihler TDV İslâm Ansiklopedisi «Muhammed» maddesi ve kronolojisiyle karşılaştırılmıştır; yayın öncesi Diyanet yayınlarıyla da doğrulanmalıdır.', 'The content is a draft: dates were compared with the TDV Encyclopedia of Islam “Muhammed” article and its chronology, and should also be verified against Diyanet publications before release. The English text is a translation of the Turkish content.')}</p>
      <p class="soluk kucukyazi">${T('Siyer Yolum', 'Seerah Path')} ${esc(SURUM_BILGI.SURUM)}</p><lt-foot${cocuk() ? ' kids' : ''}></lt-foot></main>`;
    $('#yorumYaz').onclick = () => window.ltFeedback({ version: SURUM_BILGI.SURUM, adult: cocuk() || !!aktifP });
    app.querySelectorAll('[data-grup]').forEach(g => g.ontoggle = () => { GRUP_ACIK[g.dataset.grup] = g.open; });
    if (!aktifP) hesapBagla();
    app.querySelectorAll('[data-ders]').forEach(b => b.onclick = () => git('ders', b.dataset.ders));
    app.querySelectorAll('[data-dil]').forEach(b => b.onclick = () => dilAyarla(b.dataset.dil));
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mod = b.dataset.m; kaydet(); ciz(); });
    renkBagla(); hatirBagla();
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.tema = b.dataset.t; kaydet(); ciz(); });
    app.querySelectorAll('[data-yz]').forEach(b => b.onclick = () => { S.yuz = b.dataset.yz; kaydet(); ciz(); });
    app.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { S.yazi = +b.dataset.y; kaydet(); ciz(); });
    app.querySelectorAll('[data-hed]').forEach(b => b.onclick = () => { S.hedef = +b.dataset.hed; kaydet(); ciz(); });
    app.querySelectorAll('[data-lim]').forEach(b => b.onclick = () => { S.limit = +b.dataset.lim; kaydet(); ciz(); });
    if ($('#cevrimdisi')) $('#cevrimdisi').onclick = async () => {
      const yol = new Set(); if (typeof GORSEL !== 'undefined') Object.values(GORSEL).forEach(l => (l || []).forEach(g => g.dosya && yol.add(g.dosya)));
      let n = 0; toast(T('İndiriliyor…', 'Downloading…'));
      for (const u of yol) { try { await fetch(u); n++; } catch (e) { } }
      toast(T(n + ' fotoğraf kaydedildi', n + ' photos saved'));
    };
    $('#sifirla').onclick = () => { if (!EKRAN.ben._onay) { EKRAN.ben._onay = 1; ciz(); return; } EKRAN.ben._onay = 0; ilerlemeSil(); S.sifirT = Date.now(); kaydet(); ciz(); toast(T('İlerleme sıfırlandı', 'Progress was reset')); };
  };

  window.SY = { EKRAN, ramMerge, git, sekme, geri, S, get TUM() { return TUM; }, ciz, dilAyarla, durum: () => yigin.slice() };
  temaUygula(); ciz(); hesapBaslat(); if (HATIR.acik && !aktifP) hatirKur(false);
})();
