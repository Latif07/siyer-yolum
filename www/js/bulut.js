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
// Hesap Kur'an Yolum ile ortaktır; kapsam oradaki bulut.js hesapSil gibidir, ama sınıf hocası burada silemez:
// sınıfta başkalarının kaydı da vardır, hoca önce sınıfını Kur'an Yolum'da kapatır.
const sureli = (p, ms = 20000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const agHata = e => /^auth\//.test((e && e.code) || '') ? hata(e) : new Error(/permission/i.test((e && e.code) || '') ? yazi('Bu işlem için izin verilmedi.', 'Permission was denied.') : /unavailable|network|offline|timeout/i.test(String(e && (e.code || e.message))) ? yazi('İnternet bağlantısı yok ya da çok yavaş.', 'There is no internet connection or it is too slow.') : (e && e.message) || yazi('Bilinmeyen hata', 'Unknown error'));
async function sorguSil(kaynak, adim = 10) { // ses kayıtları büyük olabilir: onlar tek tek
  for (;;) {
    const l = (await sureli(getDocsFromServer(query(kaynak, limit(adim))), 60000)).docs; if (!l.length) return;
    await sureli(Promise.all(l.map(d => deleteDoc(d.ref))));
  }
}
// true: hesap artık yok; false: duruyor; null: öğrenilemedi (ağ)
async function silinmisMi(u) {
  try { await sureli(reload(u)); return false; }
  catch (e) { return /auth\/(user-not-found|user-token-expired)/.test(e && e.code) ? true : null; } // silinen hesapta SDK çoğunlukla token-expired verir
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
  async hesapDogrula(sifre, oncekiDeneme) {
    const u = kullanici;
    try {
      if (this.hesapTuru() === 'sifre') await reauthenticateWithCredential(kullanici, EmailAuthProvider.credential(kullanici.email, sifre));
      else await reauthenticateWithPopup(kullanici, new GoogleAuthProvider(), browserPopupRedirectResolver);
    } catch (e) {
      // Yalnız yarım kalmış bir denemeden sonra: yoksa şifresi başka yerde değişen hesap “silinmiş” sanılır
      if (oncekiDeneme && await silinmisMi(u)) { await signOut(auth); return 'silinmis'; }
      throw /invalid-credential|wrong-password/.test(e && e.code) ? new Error(yazi('Şifre hatalı.', 'Wrong password.')) : hata(e);
    }
  },
  // Önce hesapDogrula çağrılmalı. Hatada .yarim: verilerin bir kısmı silinmiş; .belirsiz: hesap silinmiş olabilir;
  // .okunamadi: bazı kayıtlar okunamadı, hiçbir şey silinmedi (eksikTamam ile yine de silinir)
  async hesapSil(sifre, eksikTamam) {
    const u = kullanici, kok = doc(db, 'users', u.uid), prof = collection(db, 'users', u.uid, 'profiller'); let yarim = false;
    try {
      const kayit = [await sureli(getDocFromServer(kok)), ...(await sureli(getDocsFromServer(prof))).docs], kod = new Set();
      let okunamadi = false;
      const topla = ham => {
        try {
          const v = JSON.parse(ham || 'null') || {};
          [...(v.joinedCodes || []), ...(v.siniflar || (v.sinif ? [v.sinif] : [])).map(c => c && c.kod)].forEach(k => { if (typeof k === 'string' && k && !k.includes('/')) kod.add(k); });
        } catch (e) { console.warn('class codes unreadable', e); okunamadi = true; }
      };
      kayit.forEach(d => { if (d.id !== 'siyer-yolum') topla((d.data() || {}).veri); });
      // Webde Kur'an Yolum aynı adreste: telefondaki profil kayıtlarında buluta gitmemiş sınıf kodu olabilir
      Object.keys(localStorage).filter(k => /^tecvid-ogren\.v1(\.|$)/.test(k)).forEach(k => topla(localStorage.getItem(k)));
      if ((await siniflar()).length) throw new Error(yazi('Hocası olduğun sınıf var. Önce Kur’an Yolum’da sınıfını sil.', 'You still teach a class. Delete the class in Kur’an Yolum first.'));
      if (okunamadi && !eksikTamam) throw Object.assign(new Error(yazi('Bazı kayıtların okunamadı; katıldığın bir sınıfta adın ve ses kayıtların kalabilir. Yine de silmek için düğmeye tekrar dokun.', 'Some of your records could not be read; your name and recordings may stay in a class you joined. Tap the button again to delete anyway.')), { okunamadi: true });
      yarim = true;
      for (const k of kod) { // öğrenci olduğu sınıflar: ses kayıtları, sonra sınıf kaydı
        await sorguSil(query(collection(db, 'classes', k, 'dinletme'), where('ogrUid', '==', u.uid)), 1);
        await sureli(deleteDoc(doc(db, 'classes', k, 'ogrenciler', u.uid)));
      }
      await sorguSil(prof);
      await sureli(deleteDoc(kok));
      try {
        try { await sureli(deleteUser(u)); }
        catch (e) { // uzun silmede onayın süresi dolabilir
          if (!(e && e.code === 'auth/requires-recent-login' && this.hesapTuru() === 'sifre')) throw e;
          await this.hesapDogrula(sifre); await sureli(deleteUser(u));
        }
      } catch (e) { // silme gerçekleşip yanıtı kaybolmuş olabilir
        const gitti = await silinmisMi(u);
        if (gitti) { await signOut(auth); return; }
        if (gitti === null) throw Object.assign(new Error(yazi('Bağlantı koptu; hesabın silinmiş olabilir. İnternet gelince tekrar dene.', 'The connection dropped; your account may already be deleted. Try again when you are online.')), { belirsiz: true });
        throw e;
      }
    } catch (e) { const x = agHata(e); x.yarim = yarim; x.okunamadi = e.okunamadi; x.belirsiz = e.belirsiz; if (e.belirsiz || e.okunamadi) x.message = e.message; throw x; }
  }
});
window.dispatchEvent(new Event('bulut-hazir'));
