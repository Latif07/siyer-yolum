# Play Console form cevapları (taslak)

Koda, gizlilik sayfasına ve 0.4.0 APK'sına bakılarak yazıldı (23 Aralık 2026). Formlar senin beyanındır; göndermeden önce oku. Soruların metni Play Console'da biraz farklı olabilir.

## Önce çözülmesi gerekenler

1. **Hesap silme (engel).** Google Play, içinde hesap açılabilen uygulamada hesabın hem uygulamadan hem bir web sayfasından silinebilmesini ister. Bizde yalnız Siyer Yolum verisi siliniyor, hesabın kendisi kalıyor. Hesap Kur'an Yolum ile ortak olduğu için karar senin:
   - **A (önerilen):** "Hesabımı tamamen sil" düğmesi ve web sayfası. İki uygulamadaki veri de silinir; kullanıcı açıkça uyarılır.
   - **B:** Mağaza sürümünde giriş hiç olmaz. İlerleme yalnız telefonda kalır.
2. **Âyet sesi izni.** `docs/izin-talebi-everyayah.md`. Cevap gelmezse ses mağaza sürümünden çıkarılır.
3. **Hoca kontrolü.** `docs/hocaya-sorular.md`.
4. **İletişim e-postası.** Google mağaza sayfasında bir e-posta ister ve bunu herkese gösterir. Kişisel adresin yerine bu iş için ayrı bir adres açman iyi olur.
5. **Test şartı.** 13 Kasım 2023'ten sonra açılmış kişisel geliştirici hesaplarında, yayın başvurusundan önce kapalı testte en az 12 kişinin 14 gün kesintisiz kayıtlı kalması gerekir.
6. **İmza anahtarı.** `docs/magaza-imzasi.md`.

## Uygulama içeriği

| Soru | Cevap |
|---|---|
| Reklam var mı? | Hayır |
| Bütün bölümler girişsiz açılıyor mu? | Evet. Giriş yalnız ilerlemeyi eşitlemek içindir. |
| Hedef yaş | Çocuk grupları ve 18+ birlikte. Çocuk modu olduğu için yalnız yetişkin seçilemez; Aile politikası uygulanır. |
| Haber uygulaması mı? | Hayır |
| Sağlık, finans, devlet uygulaması mı? | Hayır |
| Reklam kimliği kullanılıyor mu? | Hayır (APK'da `AD_ID` izni yok) |
| Uygulama içi satın alma | Yok |

**Aile politikası:** Reklam yok; konum, kişiler, kamera, mikrofon izni yok. Çocuk modunda giriş ve ayarlar işlem sorusunun arkasında. Google'ın çocuklara açık uygulamalarda hesap ve veri kurallarını, giriş açık kalacaksa ayrıca incelemek gerekir.

**İçerik derecelendirme anketi:** Kategori "Eğitim/Başvuru". Cinsellik, küfür, kumar, uyuşturucu, kullanıcılar arası iletişim: yok. **Şiddet:** Bedir, Uhud gibi savaşlar ve şehitlikler yazıyla anlatılır; kan veya yaralama görseli yoktur. Soruda tarihî şiddet anlatımı sorulursa "evet" de.

## Veri güvenliği

| Soru | Cevap |
|---|---|
| Kullanıcı verisi toplanıyor mu? | Evet, yalnız giriş yapılırsa |
| Aktarımda şifreleniyor mu? | Evet (HTTPS) |
| Kullanıcı silinmesini isteyebilir mi? | Siyer Yolum verisi için evet; hesap için 1. madde çözülünce evet |
| Veri satılıyor / paylaşılıyor mu? | Hayır. Firebase (Google) hizmet sağlayıcıdır. |

| Veri türü | Toplanır | Zorunlu mu? | Amaç |
|---|---|---|---|
| E-posta adresi | Evet | İsteğe bağlı | Hesap yönetimi |
| Kullanıcı kimliği (Firebase uid) | Evet | İsteğe bağlı | Hesap yönetimi, uygulama işlevi |
| Uygulama etkinliği (biten dersler, sınavlar, tekrarlar, kaydedilenler, ayarlar) | Evet | İsteğe bağlı | Uygulama işlevi |
| Konum, kişiler, fotoğraf, ses kaydı, ödeme, reklam kimliği | Hayır | | |

- Çocuk profillerindeki takma ad ve ilerleme telefondan çıkmaz; "toplanan veri" sayılmaz.
- "Âyeti dinle" everyayah.com'a bağlanır; o site IP adresini görebilir. Gizlilik sayfasında yazılıdır.
- Firebase giriş hizmeti güvenlik için IP adresi ve cihaz bilgisi işleyebilir. Göndermeden önce Firebase'in kendi veri açıklaması sayfasıyla karşılaştır.

## İzinler (0.4.0 APK)

| İzin | Neden |
|---|---|
| INTERNET | Giriş, eşitleme, fotoğraflar, âyet sesi |
| POST_NOTIFICATIONS | Günlük hatırlatma; kullanıcı açınca sorulur |
| RECEIVE_BOOT_COMPLETED, WAKE_LOCK | Hatırlatma, telefon yeniden açılınca kaybolmasın |
| SCHEDULE_EXACT_ALARM | Bildirim eklentisi ekliyor. Dakikası dakikasına bildirim gerekmediği için mağaza sürümünden çıkarılabilir. |

Hedef Android sürümü API 36: Capacitor 8 şablonunun değeri, Google'ın 31 Ağustos 2026 şartına uyar.

## Kaynaklar
- Hesap silme: https://support.google.com/googleplay/android-developer/answer/13327111
- Test şartı: https://support.google.com/googleplay/android-developer/answer/14151465
- Görsel ölçüleri: https://support.google.com/googleplay/android-developer/answer/9866151
- Aile politikası: https://support.google.com/googleplay/android-developer/answer/9893335
- Hedef API: https://support.google.com/googleplay/android-developer/answer/11926878
