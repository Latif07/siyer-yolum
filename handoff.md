# Oturum Devir Notu — Siyer Yolum

> Son güncelleme: 2026-12-06 · Son commit: `ecebc98` (main) · Her hafta güncellenir (aşağıdaki "Haftalık güncelleme" bölümüne bak).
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
**A. Ekran sadeleştirme (kullanıcı istedi: "fazla ekran olmasın, gerekirse baştan yazarız").** 2026-12-06 ekran incelemesinin bulguları (tek oturumda yapılan inceleme; çok ajanlı toplantı yapılmadı, istenirse yapılır):
- **Ana ekran** şişkin: günün bilgisi + Devam et + üç kart (Yol/Sınav/İlerleme). Son ikisi alt sekmeyle aynı işi yapıyor → kaldır; ilerleme halkasını "Devam et" kartına koy; tekrar kartı yalnız zamanı gelince görünsün.
- **İlerleme** ayrı ekran, "Ben" altında gömülü; dönem çubukları Yol'da zaten var → ekranı kaldır; seri + toplam ilerleme "Ben" üstüne (veya Bugün'e) özet olarak.
- **Sınavlar** sekmesi: 9 bölüm sınavı ayrı sekme. Öneri: her dönemin sonuna Yol'da "Dönem sınavı" düğümü; sekme sayısı 4 → 3 (Bugün, Yol, Ben).
- **Yol**: 52 ders tek uzun liste → dönemleri akordeon yap, yalnız mevcut dönem açık.
- **Ders** ekranı çok uzun (çizim, harita, foto, zaman çizelgesi, âyet, düşün, ayrıntı, kaynaklar): sırayı sadeleştir; harita/foto/ayrıntıyı katlanır yap, çocuk modunda daha az blok.
- **Mod/Dil**: mod her üst çubukta, dil yalnız "Ben"de → ilk açılışta tek seferlik seçim, sonra yalnız "Ben".
- Hedef ekran sayısı: Bugün, Yol, Ders, Soru, Ben (+ mola/kapı örtü kartları). Şu an: ana, yol, ders, soru, sinavlar, sinav, ilerleme, ben, tekrar, mola, kapı.
- Yapınca: `EKRAN`/`SEKME`/`SEKME_EKRAN`, smoke `EKRANLAR` ve bu dosya güncellenir.

**B. Doğrulamalar:** gerçek hesapla giriş + eşitleme dene; Firestore kuralı; Firebase Authorized domains'e `latif07.github.io`; âyet metinlerini Diyanet'le karşılaştır; son Pages çalıştırması başarılı mı bak.

**C. İçerik/görsel açıkları:** erken çocukluk dersleri ve Hudeybiye/Fetih/Tebük/Mûte/Hayber için çizim; eksik fotoğraflar; Uhud ok çizimi küçük/sıkışık; Siyer Atlası izin talebi kullanıcıda bekliyor.

**D. Ertelenenler:** kıraat/ses; ebeveyn süre sınırı; boşluk doldurma tipi soru.

## Haftalık güncelleme
Her hafta bu dosyada: tarih + son commit satırını, 02/04/05/06 bölümlerini güncelle; bitenleri 06'dan 04'e taşı, yeni hata/ders çıkar. Commit mesajı: `handoff: haftalık güncelleme`.
