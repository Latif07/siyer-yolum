# Oturum Devir Notu — Siyer Yolum

> Son güncelleme: 2026-12-06 · Son commit: bkz. `git log` (ekran sadeleştirme dahil) (main) · Her hafta güncellenir (aşağıdaki "Haftalık güncelleme" bölümüne bak).
> Yeni oturumda önce bu dosyayı oku, sonra `CLAUDE.md`'yi.

## 01 · Hedef
Kur'an Yolum mantığında, Peygamberimizin hayatını (çocukluktan vefata, sonra dört halife) adım adım öğreten PWA/Capacitor uygulaması. Çocuk ve Büyük modu, Türkçe + İngilizce, ders + kısa sınav + bölüm sınavı. İçerik Diyanet/TDV İslâm Ansiklopedisi (DİA) ve Siyer Vakfı'na dayanır; ders sırası «Siyer-i Nebî» (Habib Yazıcı) içindekilerini izler (yalnız sıra; metin DİA'dan, kendi cümlelerimizle).
Kural özeti: kaynak/video adresi uydurma; yalnız özgür lisanslı Commons fotoğrafları; insan figürü ve Peygamberimizi gösteren görsel yok; Siyer Atlası görselleri yalnız yazılı izinle.

## 02 · Son durum
- **Canlı:** Pages https://latif07.github.io/siyer-yolum/ · Artifact önizleme https://claude.ai/artifact/GNZJ4FvR5zT4YhTzfB42gs (Version 17) · Repo https://github.com/Latif07/siyer-yolum
- **Sürüm 0.2.0:** 52 ders, 9 bölüm sınavı; her derste âyet kartı (32 derste) ve "Bugün bize ne diyor?" kutusu; tekrar kutusu (1-3-7-21 gün); nazik geri bildirim; çocuk modunda hüzünlü derslerde uyarı kapısı (17 ders) ve günde 3 dersten sonra mola; seri bir dinlenme gününü tolere eder; Kaynaklar bölümü + tahmini/kesin tarih etiketi.
- **Hesap girişi:** Kur'an Yolum ile aynı Firebase projesi (`tecvid-ogren`). İlerleme `users/{uid}/profiller/siyer-yolum` belgesine yazılır; girişte yerel+bulut birleştirilir. **Gerçek hesapla uçtan uca denenmedi** (bu ortamdan Firebase'e erişilemedi).
- **Test:** `NODE_PATH=$(npm root -g) npm run test:smoke` → 272 ekran, 52/52 ders, 0 hata.
- APK yalnız commit mesajında `[apk]` varsa derlenir (0.2.0 commit'inde vardı).

## 03 · İlgili dosyalar
| Dosya | Ne için |
|---|---|
| `www/js/app.js` | Motor: `EKRAN` tablosu, yığın (`git/geri/sekme`), quiz (`Q`), tekrar, mola, hassas kapı, hesap/bulut eşitleme |
| `www/js/data.js` | 30 ilk ders (`L(...)`), DETAY, GORSEL, HARITA, YERLER, KARA, SINAVLAR |
| `www/js/data-ek.js` | Kitap sırası (`BOLUMLER`, `BOLUM_NO`), 17 ek ders, giris/aile dönemleri |
| `www/js/data-ek2.js` | 5 yeni ders (omer-islam, kible, suffe, zeyd, ridde) + `DUSUN` (TR/EN) + `HASSAS` |
| `www/js/ayet.js` | `AYET[dersId]` — Arapça + Diyanet meali / Saheeh (kaynak: Tanzil, Kur'an Yolum verisi) |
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
| Âyet metinleri | Kur'an Yolum verisinden alındı; **Diyanet'e karşı elle doğrulanmadı**. |

## 06 · Sıradaki adım
**A. Ekran sadeleştirme: yapıldı (bkz. 04-10).** Kalan: gerçek telefonda kullanıcı testi (çocuk + yetişkin), geri bildirime göre ince ayar.

**B. Doğrulamalar:** gerçek hesapla giriş + eşitleme dene; Firestore kuralı; Firebase Authorized domains'e `latif07.github.io`; âyet metinlerini Diyanet'le karşılaştır; son Pages çalıştırması başarılı mı bak.

**C0. "Daha fazla bilgi" genişletme (devam ediyor):** `www/js/detay-ek.js` içinde `EK(id,[TR],[EN])` ile mevcut ayrıntıya paragraf eklenir (kaynak: scratchpad'deki DİA önbelleği; yeniden almak için `curl -A curl/8 https://islamansiklopedisi.org.tr/<slug>`). Yapılan 15 ders: siyer-ilmi…omer-islam (giriş, çocukluk, gençlik, vahiy, gizli, habese). Kalan: acik, boykot, huzun, taif, isra, akabe ile tüm Medine, Aile ve Halifeler dersleri (≈37). Hedef: ders başına ≈1500+ karakter, yalnız okunmuş kaynaktan.

**C. İçerik/görsel açıkları:** büyük modda daha fazla/gerçek görsel isteniyor: Siyer Atlası izin olmadan kullanılamaz; yapılabilir olan: lisans doğrulamalı yeni Commons fotoğrafları (31 dersin fotoğrafı yok).  erken çocukluk dersleri ve Hudeybiye/Fetih/Tebük/Mûte/Hayber için çizim; eksik fotoğraflar; Uhud ok çizimi küçük/sıkışık; Siyer Atlası izin talebi kullanıcıda bekliyor.

**D. Ertelenenler:** kıraat/ses; ebeveyn süre sınırı; boşluk doldurma tipi soru.

## Haftalık güncelleme
Her hafta bu dosyada: tarih + son commit satırını, 02/04/05/06 bölümlerini güncelle; bitenleri 06'dan 04'e taşı, yeni hata/ders çıkar. Commit mesajı: `handoff: haftalık güncelleme`.
