# Siyer Yolum

**Peygamberimizin hayatını ve dört halife dönemini adım adım öğreten uygulama.** Kısa dersler bir yol haritası üzerinde ilerler; her dersin sonunda sorular, her bölümün sonunda sınav vardır.

**[▶ Tarayıcıda dene](https://latif07.github.io/siyer-yolum/)**

*In short: a step-by-step app for learning the Prophet's life and the era of the four caliphs, with quizzes, in Turkish and English.*

<p>
  <img src="docs/ekran-1.jpg" alt="Ana ekran" width="30%">
  <img src="docs/ekran-2.jpg" alt="Ders yolu" width="30%">
</p>

## Hemen kullan

- **[▶ Tarayıcıda dene](https://latif07.github.io/siyer-yolum/)**
- **[⬇ Android uygulamasını indir (APK)](https://github.com/Latif07/siyer-yolum/releases/latest/download/siyer-yolum.apk)**: indirdikten sonra telefon "bilinmeyen kaynak" izni isteyebilir.

## Neler var?
- Çocukluktan vefata ve dört halife dönemine uzanan ders yolu
- Çocuk ve büyük modu
- Şematik haritalar
- Ders sonu soruları ve bölüm sınavları
- Türkçe ve İngilizce

## Durum
Geliştiriliyor. İçerik taslaktır. Tarihler TDV İslâm Ansiklopedisi «Muhammed» maddesiyle karşılaştırıldı; yayın öncesi Diyanet yayınlarıyla da doğrulanmalı.

## Geliştirici notları
HTML/JavaScript, derleme adımı yok. Android paketi Capacitor ile üretilir.

- `www/`: uygulama (tarayıcıda `www/index.html` açılır)
- `www/js/data.js`: dersler, sorular, harita ve "daha fazla bilgi" içeriği
- `npm run test:smoke`: duman testi
- APK: GitHub Actions → "APK derle" (commit mesajına `[apk]` yaz ya da elle başlat)

## Diğer uygulamalarımız

| Uygulama | Ne işe yarar? | Bağlantı |
|---|---|---|
| **Kur'an Yolum** | Kur'an okumayı ve tecvidi adım adım öğretir | [Tarayıcıda dene](https://latif07.github.io/tecvid-ogren/) · [Android APK](https://github.com/Latif07/tecvid-ogren/releases/latest/download/tecvid-ogren.apk) |
| **Poster Hazırlayıcı** | Etkinlik posterleri dakikalar içinde | [Tarayıcıda dene](https://latif07.github.io/GeneratePoster/) |
| **Davetli** | Etkinlikler için oturma planı | [Tarayıcıda dene](https://latif07.github.io/davetli/) |
| **Emoji Dedektif** | Çocuklar için emoji bulmaca oyunu | [Tarayıcıda dene](https://latif07.github.io/emoji-dedektif/) |

Bütün çalışmalar: [LT Digital](https://ltdigital.pages.dev)
