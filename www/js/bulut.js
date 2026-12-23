/* Siyer Yolum — hesap ve bulut eşitleme (Kur'an Yolum ile aynı Firebase projesi ve girişi).
 * Uygulama internetsiz çalışır; ilerleme önce telefona yazılır, giriş yapılmışsa users/{uid}/profiller/siyer-yolum belgesine eşitlenir. */
import { initializeApp } from './firebase/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail,
  GoogleAuthProvider, signOut, signInWithPopup, browserPopupRedirectResolver,
  EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, deleteUser, reload
} from './firebase/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, serverTimestamp, collection, query, where, limit, getDocsFromServer, getDocFromServer } from './firebase/firebase-firestore.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const EN = window.DIL === 'en', yazi = (tr, en) => EN ? en : tr;
const app = initializeApp(FIREBASE_CONFIG);
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
auth.languageCode = EN ? 'en' : 'tr';
const db = getFirestore(app);
let kullanici = null, hazir = false; const dinleyiciler = new Set();
onAuthStateChanged(auth, u => { kullanici = u; hazir = true; dinleyiciler.forEach(f => { try { f(u); } catch (e) { console.error(e); } }); });

const HATA = {
  'auth/invalid-email': ['E-posta adresi geçersiz.', 'The email address is not valid.'],
  'auth/missing-password': ['Şifre gir.', 'Enter a password.'],
  'auth/weak-password': ['Şifre en az 6 karakter olmalı.', 'The password must be at least 6 characters.'],
  'auth/email-already-in-use': ['Bu e-posta ile zaten bir hesap var. Giriş yap sekmesini kullan.', 'An account already exists with this email. Use Sign in.'],
  'auth/invalid-credential': ['E-posta veya şifre hatalı.', 'Wrong email or password.'],
  'auth/wrong-password': ['E-posta veya şifre hatalı.', 'Wrong email or password.'],
  'auth/user-not-found': ['Bu e-posta ile hesap bulunamadı.', 'No account found with this email.'],
  'auth/too-many-requests': ['Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.', 'Too many attempts. Wait a little and try again.'],
  'auth/network-request-failed': ['İnternet bağlantısı yok. Bağlanınca tekrar dene.', 'No internet connection. Try again when you are online.'],
  'auth/unauthorized-domain': ['Google girişi bu adreste henüz açık değil. E-postayla giriş yap.', 'Google sign-in is not enabled on this address yet. Use email.'],
  'auth/popup-closed-by-user': ['Google girişi iptal edildi.', 'Google sign-in was cancelled.'],
  'auth/cancelled-popup-request': ['Google girişi iptal edildi.', 'Google sign-in was cancelled.'],
  'auth/requires-recent-login': ['Güvenlik için yeniden onay gerekiyor.', 'Please confirm again for security.'],
  'auth/user-mismatch': ['Başka bir Google hesabı seçtin. Bu hesapla giriş yaptığın Google hesabını seç.', 'You chose a different Google account. Choose the one you signed in with.'],
  'auth/popup-blocked': ['Açılır pencere engellendi. İzin ver ya da e-postayla giriş yap.', 'The pop-up was blocked. Allow pop-ups or use email.']
};
const hata = e => { const h = HATA[e && e.code]; return new Error(h ? yazi(h[0], h[1]) : (e && e.message) || yazi('Bilinmeyen hata', 'Unknown error')); };
const belge = () => doc(db, 'users', kullanici.uid, 'profiller', 'siyer-yolum');

window.Bulut = {
  kullanici: () => kullanici,
  dinle(f) { dinleyiciler.add(f); if (hazir) f(kullanici); return () => dinleyiciler.delete(f); },
  async kayit(e, s) { try { return (await createUserWithEmailAndPassword(auth, e.trim(), s)).user; } catch (x) { throw hata(x); } },
  async giris(e, s) { try { return (await signInWithEmailAndPassword(auth, e.trim(), s)).user; } catch (x) { throw hata(x); } },
  async sifreSifirla(e) { try { await sendPasswordResetEmail(auth, e.trim()); } catch (x) { throw hata(x); } },
  async googleIle() { try { return (await signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver)).user; } catch (x) { throw hata(x); } },
  async cikis() { await signOut(auth); },
  async sil() { if (kullanici) await deleteDoc(belge()); },
  async indir() { if (!kullanici) return null; const s = await getDoc(belge()); return s.exists() ? JSON.parse(s.data().veri || 'null') : null; },
  async yukle(veri) { if (!kullanici) return; await setDoc(belge(), { veri: JSON.stringify(veri), eposta: kullanici.email || '', guncelleme: serverTimestamp() }, { merge: true }); }
};

// ---------------------------------------------------------------- hesabı tamamen silme
// Hesap Kur'an Yolum ile ortaktır; sıra ve kapsam oradaki bulut.js hesapSil ile aynıdır (firestore.rules: sınıf belgesi en son silinir)
const sureli = (p, ms = 20000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const agHata = e => /^auth\//.test((e && e.code) || '') ? hata(e) : new Error(/permission/i.test((e && e.code) || '') ? yazi('Bu işlem için izin verilmedi.', 'Permission was denied.') : /unavailable|network|offline|timeout/i.test(String(e && (e.code || e.message))) ? yazi('İnternet bağlantısı yok ya da çok yavaş.', 'There is no internet connection or it is too slow.') : (e && e.message) || yazi('Bilinmeyen hata', 'Unknown error'));
async function sorguSil(kaynak, adim = 10) { // ses kayıtları büyük olabilir: onlar tek tek
  for (;;) {
    const l = (await sureli(getDocsFromServer(query(kaynak, limit(adim))), 60000)).docs; if (!l.length) return;
    await sureli(Promise.all(l.map(d => deleteDoc(d.ref))));
  }
}
const siniflar = () => sureli(getDocsFromServer(query(collection(db, 'classes'), where('hocaUid', '==', kullanici.uid)))).then(q => q.docs);
Object.assign(window.Bulut, {
  hesapTuru: () => kullanici && kullanici.providerData.some(p => p.providerId === 'password') ? 'sifre' : 'google',
  // Hesap başka cihazda silindiyse false döner ve çıkış yapar; internet yoksa hata verir
  async hesapVarMi() {
    if (!kullanici) return false;
    try { await sureli(reload(kullanici)); return true; }
    catch (e) { if (!/user-not-found|user-token-expired|user-disabled/.test(e && e.code)) throw e; await signOut(auth); return false; }
  },
  async siniflarim() { try { return (await siniflar()).map(d => d.data().ad || d.id); } catch (e) { throw agHata(e); } },
  // Silmeden önce kullanıcı kendini yeniden doğrular (Google penceresi yalnız dokunuştan hemen sonra açılabilir)
  async hesapDogrula(sifre) {
    try {
      if (this.hesapTuru() === 'sifre') await reauthenticateWithCredential(kullanici, EmailAuthProvider.credential(kullanici.email, sifre));
      else await reauthenticateWithPopup(kullanici, new GoogleAuthProvider(), browserPopupRedirectResolver);
    } catch (e) { throw /invalid-credential|wrong-password/.test(e && e.code) ? new Error(yazi('Şifre hatalı.', 'Wrong password.')) : hata(e); }
  },
  // Önce hesapDogrula çağrılmalı. Hatada .yarim = true ise verilerin bir kısmı silinmiştir
  async hesapSil(sifre) {
    const u = kullanici, kok = doc(db, 'users', u.uid), prof = collection(db, 'users', u.uid, 'profiller'); let yarim = false;
    try {
      const kayit = [await sureli(getDocFromServer(kok)), ...(await sureli(getDocsFromServer(prof))).docs], kod = new Set();
      kayit.forEach(d => { try { const v = JSON.parse((d.data() || {}).veri || 'null') || {}; (v.joinedCodes || []).forEach(k => kod.add(k)); (v.siniflar || (v.sinif ? [v.sinif] : [])).forEach(c => c && c.kod && kod.add(c.kod)); } catch (e) { /* okunamayan kayıtta sınıf aranmaz */ } });
      const benim = await siniflar(); yarim = true;
      for (const k of kod) { // öğrenci olduğu sınıflar: ses kayıtları, sonra sınıf kaydı
        await sorguSil(query(collection(db, 'classes', k, 'dinletme'), where('ogrUid', '==', u.uid)), 1);
        await sureli(deleteDoc(doc(db, 'classes', k, 'ogrenciler', u.uid)));
      }
      for (const c of benim) { // hocası olduğu sınıflar
        await sorguSil(collection(db, 'classes', c.id, 'dinletme'), 1);
        await sorguSil(collection(db, 'classes', c.id, 'ogrenciler'));
        await sureli(deleteDoc(c.ref));
      }
      await sorguSil(prof);
      await sureli(deleteDoc(kok));
      try { await sureli(deleteUser(u)); }
      catch (e) { // uzun silmede onayın süresi dolabilir
        if (!(e && e.code === 'auth/requires-recent-login' && this.hesapTuru() === 'sifre')) throw e;
        await this.hesapDogrula(sifre); await sureli(deleteUser(u));
      }
    } catch (e) { const x = agHata(e); x.yarim = yarim; throw x; }
  }
});
window.dispatchEvent(new Event('bulut-hazir'));
