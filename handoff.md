# Oturum Devir Notu — Siyer Yolum

> Son güncelleme: 2026-12-26 · Son commit: bkz. `git log` (ekran sadeleştirme dahil) (main) · Her hafta güncellenir (aşağıdaki "Haftalık güncelleme" bölümüne bak).
> Yeni oturumda önce bu dosyayı oku, sonra `CLAUDE.md`'yi.

## 01 · Hedef
Kur'an Yolum mantığında, Peygamberimizin hayatını (çocukluktan vefata, sonra dört halife) adım adım öğreten PWA/Capacitor uygulaması. Çocuk ve Büyük modu, Türkçe + İngilizce, ders + kısa sınav + bölüm sınavı. İçerik Diyanet/TDV İslâm Ansiklopedisi (DİA) ve Siyer Vakfı'na dayanır; ders sırası «Siyer-i Nebî» (Habib Yazıcı) içindekilerini izler (yalnız sıra; metin DİA'dan, kendi cümlelerimizle).
Kural özeti: kaynak/video adresi uydurma; yalnız özgür lisanslı Commons fotoğrafları; insan figürü ve Peygamberimizi gösteren görsel yok; Siyer Atlası görselleri yalnız yazılı izinle.

## 02 · Son durum
- **Canlı:** Pages https://latif07.github.io/siyer-yolum/ · Repo https://github.com/Latif07/siyer-yolum
- **Sürüm 0.4.1:** 55 ders, 9 bölüm sınavı; her derste âyet kartı (32 derste) ve "Bugün bize ne diyor?" kutusu; tekrar kutusu (1-3-7-21 gün); nazik geri bildirim; çocuk modunda hüzünlü derslerde uyarı kapısı (17 ders) ve günde 3 dersten sonra mola; seri bir dinlenme gününü tolere eder; Kaynaklar bölümü + tahmini/kesin tarih etiketi.
- **Hesap girişi:** Kur'an Yolum ile aynı Firebase projesi (`tecvid-ogren`). İlerleme `users/{uid}/profiller/siyer-yolum` belgesine yazılır; girişte yerel+bulut birleştirilir. Site adresi Firebase’de yetkili, giriş sunucusu yanıt veriyor, `profiller` kuralı tecvid-ogren/firestore.rules’ta var; **gerçek hesapla denenmedi**. Sahte bulutla iki cihaz testi: `npm run test:esitleme`. APK’da Google düğmesi gizli (Firebase’de Android uygulaması kayıtlı değil).
- **Test:** `NODE_PATH=$(npm root -g) npm run test:smoke` → 308 ekran, 55/55 ders, 0 hata. Ayrıca `tools/test/esitleme.js`, `tools/test/cevrimdisi.js`; üçü de Pages yayınından önce çalışır.
- **Tüm testler + satır kapsaması:** `cd tests && npm ci && npm test` (yukarıdaki üç betik + `tests/*.test.mjs`, sahte Firebase SDK; %90 altında başarısız; CI `.github/workflows/test.yml`). `tools/test/hesap-sil.js` (emülatör) buna dahil değil.
- APK yalnız commit mesajında `[apk]` varsa derlenir (0.2.0 commit'inde vardı).

## 03 · İlgili dosyalar
| Dosya | Ne için |
|---|---|
| `www/js/app.js` | Motor: `EKRAN` tablosu, yığın (`git/geri/sekme`), quiz (`Q`), tekrar, mola, hassas kapı, hesap/bulut eşitleme |
| `www/js/data.js` | 30 ilk ders (`L(...)`), DETAY, GORSEL, HARITA, YERLER, KARA, SINAVLAR |
| `www/js/data-ek.js` | Kitap sırası (`BOLUMLER`, `BOLUM_NO`), 17 ek ders, giris/aile dönemleri |
| `www/js/data-ek2.js` | 5 yeni ders (omer-islam, kible, suffe, zeyd, ridde) + `DUSUN` (TR/EN) + `HASSAS` |
| `www/js/ayet.js` | `AYET[dersId]` — Arapça + Diyanet meali / Saheeh (kaynak: Tanzil, Kur'an Yolum verisi) |
| `www/js/data-ek3.js` | 3 ders (hamza, ahlak, hasan), TR ve EN birlikte |
| `www/js/kisi.js` | Kişiler sözlüğü ve zaman çizgisi verisi |
| `www/js/content-en*.js` | İngilizce içerik (aynı sıra/yapı); yeni ders → ikisine de ekle |
| `www/js/cizim.js`, `cizim-cocuk.js` | Kendi SVG çizimlerimiz (gerçekçi / çocuksu) |
| `www/js/bulut.js`, `firebase-config.js`, `js/firebase/` | Giriş + Firestore (lazy yüklenir) |
| `www/js/surum.js` | Sürüm ve yenilikler |
| `tools/test/smoke.js` | Duman testi; yeni ekran → `EKRANLAR` |
| `docs/izin-talebi-siyer-atlasi.md` | Siyer Vakfı'na izin talebi taslağı (gönderilmedi) |
| `.github/workflows/pages.yml`, `apk.yml` | Web yayını / APK |

## 04 · Yapılan değişiklikler (özet, eskiden yeniye)
1. Kur'an Yolum mimarisiyle ilk sürüm; ayrı repo; Pages.
2. İçerik: dönemler, sorular, bölüm sınavları; DİA + Siyer Vakfı bağlantıları (curl ile doğrulandı).
3. Gerçek kıyı çizgili şematik haritalar (Natural Earth), rota okları, ölçek, kuzey oku.
4. İleri tuşu (soruları atlayarak), "Daha fazla bilgi" ayrıntı + doğrudan DİA/Siyer Vakfı bağlantıları.
5. UI/ikon düzeltmeleri; İngilizce seçeneği (`T(tr,en)`, `EN.ders`).
6. Lisans doğrulamalı Commons fotoğrafları; kitap içindekilerine göre 17 ek ders.
7. Kendi SVG çizimleri (12 gerçekçi + 12 çocuksu); resim açıklamaları sayfa sonu "Kaynaklar"a taşındı.
8. Uzman toplantısı yol haritası (6 madde) → v0.2.0 (bkz. 02).
9. Hesap girişi + bulut eşitleme.
10. Ekran sadeleştirme: sekmeler 4→3 (Bugün, Yol, Ben); Sınavlar ve İlerleme ekranları kaldırıldı; dönem sınavı Yol'da dönemin sonunda; Yol dönemleri akordeon (mevcut dönem açık); Ana ekran tek 'Devam et' kartı + ilerleme çubuğu; seri/ilerleme özeti Ben'de; ders ekranında harita+foto katlanır (çocukta kapalı); çocuk modunda âyet ve kaynaklar da katlanır; ilk açılışta dil+mod seçim ekranı (`EKRAN.ilk`, yalnız kayıtsız yeni kullanıcıda).

11. Büyük mod: çizimler yalnız çocuk modunda; büyükte gerçek fotoğraf/belge/harita. Commons'tan 20 yeni fotoğraf (toplam ≈42 dosya `www/img/foto`; GORSEL ekleri `data-ek2.js` sonunda). 37 dersin 'Daha fazla bilgi' metni DİA'dan genişletildi (`detay-ek.js`, artık 52/52 ders; TR=EN paragraf sayısı). Pages son çalıştırmaları başarılı.

12. Tasarım toplantısı (UI, UX, çocuk+anne, yetişkin/erişilebilirlik) önerileri uygulandı: 'Sonraki ders' ilk bitmemiş ders, günün bilgisi sırayı bozmaz; sınav sonucunda yanlışlar/yeniden dene, ders ≥1 doğruda tamamlanır; ders başına 1-3 yıldız ve 18 rozet; ebeveyn kapısı (toplama sorusu) arkasında çocuk modundan çıkış, mola atlama, Ben ayarları, 'Büyüklerle oku'; günlük ders sınırı (S.limit), günlük hedef halkası (S.hedef), 'Bu hafta' özeti (S.gecmis); yazı boyutu (S.yazi); arama + Kaydet (S.favori); kaldığın yerden devam (S.okuma, yerel); Dinle (konuşma sentezi); çocuk 'Olayları sırala'; Terimler (`sozluk.js`); fotoğraf şeridi; Yol patikası; kontrast/dokunma hedefi/aria-pressed düzeltmeleri; 'Büyük' → 'Yetişkin'; fotoğrafları çevrimdışı indir. Çocuk için 10 yeni SVG çizim.

13. 22 Aralık: baştan sona inceleme (43 madde). 1–16 (kartlar, 571 tabanlı tarihler, geri tuşu, yerel gün, sıfırlama, içerik, salavat), 19–22 (tasarım) ve teknik 28–37 yapıldı. Hesap ve önbellek düzeltmeleri, gizlilik sayfası, `docs/magaza-imzasi.md`. 23–27 de yapıldı: Ben ekranı katlanır, «okudun mu?» sorusu, soru şıkları dengeli, çocuk sınırı `git()` içinde, 52/52 âyet ve çocuk çizimi. Kalan: 17 (hocaya sorulacaklar), 6 dersin fotoğrafı, 38–43 (yeni özellikler).

14. 22 Aralık (0.4.0): `docs/hocaya-sorular.md`; günlük hatırlatma (yalnız APK, `hatirKur`, eklenti `@capacitor/local-notifications`, **telefonda denenmedi**); çocuk profilleri (`EKRAN.profil`, kayıt `siyer-yolum.v1.p.<id>`, yalnız telefonda); kişiler ve zaman çizgisi (`kisi.js`); boyama (`EKRAN.boyama`) ve yazdırma (`EKRAN.yazdir`, yalnız web); âyet sesi (everyayah.com, Husarî, 80 dosya; sitede açık lisans metni yok, dosya kopyalanmadı); 3 yeni ders `data-ek3.js` (hamza, ahlak, hasan) → 55 ders. Benî Kaynukâ yazılmadı: erişilebilen kaynakta sebebi yok (DİA 403).

15. 23 Aralık: mağaza hazırlığı. `docs/magaza/` (metin TR/EN, 7'şer görsel, `form-cevaplari.md`), `tools/magaza-gorsel.js`, `docs/izin-talebi-everyayah.md` (kullanıcı gönderecek). **Mağaza engeli:** hesap açılıyor ama hesabın kendisi silinemiyor; Google Play uygulama içinden ve webden silme ister. Karar kullanıcıda (tam silme ya da mağaza sürümünde girişsiz).
16. 22 Aralık: Ben ekranındaki giriş kartının başlığı sadeleşti (yalnız «Hesabını bağla»; iki sütuna bölünme ve cümle tekrarı giderildi).
17. Yeni tasarım (23 Aralık): ana ve ilk ekranda manzara çizimi (canlı resmi yok); ders ekranı kartlara bölündü (kart sayacı + üst çubukta ilerleme). İçerik metni değişmedi (55 ders × TR/EN × iki mod karşılaştırıldı).
18. «Gece yolculuğu» tasarımı (`claude/yeni-tasarim` dalı): ana ekranda gökyüzünden kuma geçiş, sıradaki 2 ders + dönem sınavı; yeni varsayılan renk «Gece ve kum», eski zümrüt ayrı seçenek (`yesil`).
19. 23 Aralık: hesabı tamamen silme (**yayınlanmadı**). `Bulut.hesapSil` (bulut.js), `EKRAN.hesapSil`, `www/hesap-sil.html`; Kur'an Yolum verileri de silinir (orada yeni veri türü eklenirse burayı da güncelle). Sınıf hocası silemez: önce sınıfını Kur'an Yolum'da siler (öğrenci verisi korunur). Yarım silme `siyer-yolum.v1.silme` ile hatırlanır, eşitleme durur. Test: `tools/test/hesap-sil.js`, yerel Firebase emülatörü + Kur'an Yolum'un `firestore.rules` dosyası (firebase-tools@14, Java 21). Google ile onay penceresi ve gerçek sunucu denenmedi.
20. 24 Aralık: yetişkin derslerine «Siyer TV’den izle» bağlantıları (`siyer-tv.js`, 42 ders; yayında). Çocuk modunda ve çocuk profilinde hiç görünmez (test: `tests/siyertv.test.mjs`). Eşleştirme yalnız video başlığına göre; videolar izlenmedi.
21. 26 Aralık, **0.4.1 olarak yayınlandı** (`claude/ders-icerik`): içerik incelemesindeki açık hatalar düzeltildi; 8 derste eksik olaylar tamamlandı (veda, reci, huneyn, vahiy, acik, hudeybiye, taif, hicret). Kaynak: Diyanet «Hadislerle İslâm» (PDF, hadislerleislam.diyanet.gov.tr; DİA sayfaları bu ortamda 403). Hudeybiye–Ümmü Habîbe evliliğinde rivayet farkı (6./7. yıl) metne yazıldı. Hoca incelemesi hâlâ bekliyor.
22. 26 Aralık (`claude/cocuk-hikaye`, **0.4.2 olarak yayınlandı**): beş çocuk dersi (fil, fudul, hacer, hira, gizli) 120-180 kelimelik hikâyeye çevrildi (TR+EN); kaynak Diyanet «Hadislerle İslâm». Yetişkin metni ve sorular aynı. Sahip onayı ve hoca incelemesi bekliyor.
23. 28 Aralık (0.4.3): kısa geçilen 17 derse "olayın hikâyesi" (`www/js/kissa.js`), iki dil. Çocuk metni zaten hikâye olan beş derste (`b: 1`) yalnız yetişkinde görünür. Kaynak İbn Hişâm (1955 Kahire baskısının OpenITI metni, sayfa numaralı; çeviri bizim); Hz. Hasan Siyer Vakfı yazılarından. Hoca incelemesi bekliyor.
24. 28 Aralık (0.4.4): 31 derse daha "olayın hikâyesi" (toplam 48) ve **Benî Kaynukâ dersi** (`data-ek3.js`, kaynak İbn Hişâm II, 47-49). Hikâyesi olmayanlar: siyer-ilmi, mekke-toplum, kurayza, esler, cocuklar, iliskiler, ahlak (konu dersleri) ve ridde (kaynak bulunamadı). Hz. Ömer/Osman/Ali Siyer Vakfı yazılarından. Hoca incelemesi bekliyor.
24. 1 Ocak 2027 (0.4.7, `claude/ramazan-plani`): Ramazan planı. `www/js/ramadan.js` (30 ders, olay sırası; Bedir 17., Fetih 20. gün; her yıl `RAMADANS`'a Diyanet takviminden yeni yıl ekle), `EKRAN.ramazan`, `ramHero`, `S.ramazan` (hesaba eşitlenir). Ana ekranda 10 gün önceden bayrama kadar görünür, katılmak isteğe bağlı; yeni ders metni yok. Test: `tests/ramadan.test.mjs`.

## 05 · Neleri yanlış yaptık / nerede sıkıntı yaşadık
| Ne tutmadı | Neden yanlış varsayım |
|---|---|
| Commons/DİA'ya Python ile istek → 403/429 | Tarayıcı UA'sı ve hızlı istek serbest sanıldı. Çözüm: sade UA'lı `curl`, bekleme, hafif sorgu. |
| `thumb.wikimedia.org` engeli | Proxy izin listesi her hostu kapsar sanıldı → ortama eklendi. |
| Yanlış fotoğraflar (Bedir için kuş yuvası, Tâif için futbol sahası, doğrulanamayan Mûte) | Başlıktaki anahtar kelimeye güvenildi. Görseli gözle + lisansla doğrula; emin değilsen koyma. |
| `sar(ic, id)` çizim yardımcısında parametre sırası → boş çizimler | Yardımcının imzası hatırlandı, okunmadı. Sıra `(id, ic)`. |
| i18n yaması app.js'te sözdizimi hatası (`T()` tek tırnaklı dizgede) | Toplu replace sonrası `node --check` şart. |
| Çift `quiz` bloğu | `s.index` ilk eşleşmeyi buldu; `rindex`/benzersiz bağlam kullan. |
| `rm -rf dizin/*` engellendi | Her yayında yeni, boş staging dizini kullan. |
| İlk push 403 | GitHub App kurulu değildi → kullanıcı kurdu. |
| Pages ilk çalıştırma düştü | Kaynak "GitHub Actions" seçilmemişti; sonra düzeldi. Son push'ların Pages sonucu **kontrol edilmedi**. |
| Firestore alt koleksiyon izni | Kuralları göremedik; `profiller/siyer-yolum` yazımı reddedilirse "Eşitlenemedi" görünür. |
| Foto dosya adı çakışması (`ali-1.jpg` ezildi) | Ajan çıktısını kopyalamadan önce mevcut adlara bakılmadı; geri alındı, yenisi `ali-2.jpg`. Kopyalamadan önce `git log -- dosya` / `ls` ile çakışma kontrol et. |
| Commons 429 / cirrussearch-too-busy saatlerce | Aynı IP'den çok ajan + hızlı istek. Tek ajan, 20-30 sn aralık; kategori (`categorymembers`) araması arama API'sinden dayanıklı. |
| Ajan komutuna yer tutucu metinle başlatma (iptal edildi) | Uzun istemi göndermeden önce metni kontrol et. |
| Test seçicisi `[data-mod]` | `<body>` da `data-mod` taşır; testlerde `#app [data-mod]` kullan. |
| Âyet metinleri | Kur'an Yolum verisinden alındı; **Diyanet'e karşı elle doğrulanmadı**. |

## 06 · Sıradaki adım
**A. Ekran sadeleştirme: yapıldı (bkz. 04-10).** Kalan: gerçek telefonda kullanıcı testi (çocuk + yetişkin), geri bildirime göre ince ayar.

**B. Doğrulamalar:** gerçek hesapla giriş + eşitleme dene; Firestore kuralı; Firebase Authorized domains'e `latif07.github.io`. Âyetlerin Arapça metni ve sure/âyet numaraları Kur'an Yolum verisiyle karşılaştırıldı (32/32 aynı); Türkçe meâl Diyanet sitesiyle **karşılaştırılamadı** (kuran.diyanet.gov.tr ortama eklendi ama bağlantı kapanıyor).

**C0. 'Daha fazla bilgi' genişletme: YAPILDI (52/52).** Metinler uzun (çoğu 1500-2300 kr); çok uzun bulunursa her dersin son paragrafı çıkarılabilir. Zayıf kaynak: akabe/isra/nadir/iliskiler dia.txt'ten derlendi.

**C. Görsel açıkları:** fotoğrafı olmayan 8 ders: siyer-ilmi, amine, boykot, reci, hamza, ahlak, huneyn, kaynuka (28 Aralık: Commons 429 metni «robot policy», iletişim bilgili User-Agent istiyor; sahibin izni olmadan bilgi gönderilmez. Hamza için uygun aday: `File:Makam Syuhada Uhud.jpg`, Imam Khairul Annas, CC BY-SA 3.0, henüz gözle bakılmadı. 24 Aralık: omer-islam, hasan eklendi; çocuk çizimi 55/55 tam. Commons API ve araması 429/«too busy» iken kategori ve dosya sayfaları + 45 sn aralık işe yaradı. 22 Aralık: Commons API 429, Openverse günlük sınır, Met API 410). Commons sakinleşince kategori adlarıyla dene (Al-Masjid an-Nabawi alt kategorileri, Views of Mecca, Buildings in Mecca, Great Mosque of Kufa, Amr ibn al-As Mosque). Bedir'in ikinci fotoğrafı (`General view of the battlefield … Badr … (1).jpg`, Richard Mortel) lisansı doğrulanamadığı için eklenmedi. Siyer Atlası izin talebi kullanıcıda bekliyor.

**D. Ertelenenler:** boşluk doldurma tipi soru; çocuk için 'Daha çok öğren' sade metinleri (şimdilik ebeveyn kapısı arkasında); Siyer Vakfı başlıklarının İngilizcesi; ders başına fotoğraf (15 ders hâlâ fotoğrafsız, Commons denemesi 2/3 planlı).

## Haftalık güncelleme
Her hafta bu dosyada: tarih + son commit satırını, 02/04/05/06 bölümlerini güncelle; bitenleri 06'dan 04'e taşı, yeni hata/ders çıkar. Commit mesajı: `handoff: haftalık güncelleme`.
