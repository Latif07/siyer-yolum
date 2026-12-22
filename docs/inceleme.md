# Siyer Yolum: içerik inceleme dosyası

Bu dosya hocaların, hafızların ve siyer uzmanlarının uygulamayı gözden geçirmesi için hazırlandı. İlk bölüm otomatik denetimde ne bulduğumuzu ve düzelttiğimizi, ikinci bölüm uzmanların kendi gözüyle doğrulaması gereken noktaları, üçüncü bölüm eklenebilecek özellikleri ve kullanışlılık önerilerini içerir.

**Not:** Bu denetim bir yazılım denetimidir. Hiçbir ilim heyeti uygulamayı henüz görmedi. Aşağıdaki öneriler uzman görüşü değil, kaynaklarla yapılan karşılaştırmaya dayanır. «Hiç hata yok» denemez; yalnızca denetlenen şeyler için «hata bulunmadı» denir.

## 1. Denetlenenler ve sonuçları

| Denetim | Kapsam | Sonuç |
|---|---|---|
| Türkçe imlâ (Hunspell tr_TR) | 6.500 farklı kelime | Sözlük denetiminde yazım hatası çıkmadı; işaretlenenler özel isim, Arapça terim ve kısaltmaydı. Sözlük denetimi yanlış ama geçerli kelimeleri (ör. yanlış isim) yakalamaz. |
| İmlâ birliği (aynı kelimenin farklı yazımı) | Bütün Türkçe metin | Karışık yazımlar bulundu ve DİA imlâsına çekildi (İslâm, Ebû, Kubâ, Hâlid, Halîme, Ca‘fer, Cebrâil, Bahîrâ, Abbâs, muhâcir, ensâr, sahâbî, milâdî, mi‘râc vb.). |
| İngilizce imlâ | Bütün İngilizce metin | Metin İngiliz imlâsında; dört Amerikan yazımı düzeltildi (honor, criticizing, favor, recognized). |
| Sayılar | 52 dersin bütün sayıları | Her sayı, dersin DİA kaynağında aranır. Üç yıl kaynakta bulunmadı (582, 590, 595); bunlar düzeltildi (bkz. aşağı). |
| Hicrî ve milâdî tarih ifadeleri | 61 «gün ay (yıl)» ifadesi | 57'si DİA'da aynen geçiyor. 4'ü tabloda yıl ayrı sütunda olduğu için aynen geçmiyor; DİA kronolojisiyle elle karşılaştırıldı, doğru. |
| Dönem yılları | 52 dersin başlık yılı | DİA «Hz. Peygamber Devri Kronolojisi» tablosuyla karşılaştırıldı; çocukluk ve gençlik yılları düzeltildi. |
| Sınavlar | 104 soru | Şık sayısı, doğru şık numarası ve açıklaması geçerli. Şıklar gösterimde karıştırılıyor. |
| Âyet metni (Arapça) | 32 âyet | Kur'an Yolum uygulamasının veri dosyasıyla birebir aynı; âyet ve sûre numaraları doğru. Veri dosyasının kendi kaynağını hafız ayrıca doğrulamalı. |
| Türkçe meal | 32 âyet | **Doğrulanamadı.** Diyanet meal sitesine bu ortamdan erişilemiyor. |

### Düzeltilen tarihler

DİA kronoloji tablosu doğumu 569 alır, ama 571'i de verir ve «milâdî tarihler esas alınan doğum yılına göre değişebilir» der. Uygulama doğum için ikisini de yazıyor. Çocukluk olaylarının yılları ise tabloya uymuyordu:

| Ders | Eski | Yeni (DİA tablosu) |
|---|---|---|
| Annesi ve dedesinin vefatı | 576–578 | ~577–579 (571 doğumuna göre; DİA tablosu 575 ve 577) |
| Suriye yolculuğu | ~582, «on iki yaşında» | ~580–583; yaş dokuz veya on iki olarak anılır (DİA tablosu 578) |
| Hılfü'l-Fudûl | ~590–595 | ~591 (DİA tablosu 589 [?]) |
| Hz. Hatice ile evlilik | 595 | ~596 (DİA tablosu 594) |
| Dönemler | Çocukluk 571–595, Gençlik 595–610 | 571–596 ve 596–610 |

## 2. Uzmanların doğrulaması gereken noktalar

1. **Türkçe meal.** Bütün âyet meallerinin Diyanet İşleri Başkanlığı meâliyle karşılaştırılması.
2. **Arapça metnin kaynağı.** Âyet metinleri Kur'an Yolum veri dosyasından geliyor. Hafız, harekeleri ve vakf işaretlerini elinde bulunan mushafla karşılaştırmalı.
3. **Doğum yılı.** 569 mu 571 mi? Şu an 571 başlık, 569 «bir rivayete göre» olarak yazılı.
4. **Salavat ifadesi.** «Hz. Peygamber», «Peygamberimiz», «Resûlullah», «Resûl-i Ekrem» ve «Hz. Muhammed» ifadelerinin her geçtiği cümlede ardından «(s.a.v.)» yazılıyor (305 yer). Başlıklar, şıklar ve âyet mealleri hariç. Çıplak «Muhammed» adı ve İngilizce metin değişmedi. Biçim ve yer hocalarca uygun mu?
5. **Ihtilaflı konular.** Ficâr'da yaş (14, 15, 17, 20), Suriye yolculuğunda yaş (9 veya 12), vefat günü (12 veya 13 Rebîülevvel), Hatice'nin yaşı gibi yerlerde iki rivayet yazılıyor. Sıralama ve ifade uygun mu?
6. **Hassas dersler.** Hassas diye işaretli 17 dersin çocuk metni (Hüzün Yılı, Uhud, Recî‘, Nadîr, İfk, Kurayza, Mûte, Hz. Ali dönemi vb.) pedagojik olarak uygun mu?
7. **Kaynakların kapsamı.** Habeşistan'a Hicret ve Son Hastalık dersleri için ayrı DİA maddeleri bu denetimde okunamadı; sayılar yalnızca «Muhammed» maddesine karşı denendi.
8. **Ders içi kaynak künyeleri** («İbn Hişâm, es-Sîre» gibi) DİA bibliyografyasına dayanır; bunların ilgili cümleyi gerçekten içerdiği tek tek doğrulanmadı.

## 3. Öneriler

Bunlar uzman görüşü değil; denetimden ve uygulamanın yapısından çıkan öneriler.

**Hafızlar için**
- Âyet kartında sesli okuma düğmesi (Kur'an Yolum'daki karî sesleri kullanılabilir; telif ve lisansı ayrıca doğrulanmalı).
- Âyetin Arapçasını yazı boyutundan bağımsız büyütme.
- Âyet kartında sûre adının yanında mushaftaki sayfa numarası.

**Hocalar için**
- Her derste «bugün bize ne diyor» kutusuna kısa bir hadis-i şerif, kaynağıyla (yalnızca sahih ve kaynağı doğrulanmış).
- Derslerde «ihtilaf» etiketi: rivayetlerin farklı olduğu yerler tek bakışta görünsün.
- Dua ve zikir kartları (yalnızca kaynağı doğrulanmış olanlar).

**Siyer uzmanları için**
- Ders sonunda zaman çizelgesi: aynı yılın olayları yan yana.
- Kişi kartları (sahâbî, kabile): kısa tanım, ilgili dersler. Portre yok.
- Her dersin sonunda «daha derin okuma» bağlantıları: DİA maddesi, Siyer Vakfı dersi.

**Öğretmen ve ebeveyn için**
- Sınav şıkları: 104 sorunun 72'sinde doğru şık en uzun. Şıkların uzunlukları dengelenmeli; aksi hâlde çocuk uzun olanı seçerek bilir.
- Haftalık ders planı (52 haftalık yıl).
- Sınıf için çıktı almadan paylaşılabilir ders özeti kartı.
- Ramazan, Mevlid Kandili ve Hicrî yılbaşında o güne özel ders önerisi.

## 4. Ders – kaynak tablosu

DİA maddeleri `www/js/detay-ek.js` ve `www/js/data-ek*.js` içindeki `DETAY` kayıtlarından alınmıştır. Son sütun, dersin Siyer Vakfı ders kaydı sayısıdır.

| Ders | Yıl | DİA maddeleri | SV |
|---|---|---|---|
| Siyer İlmi ve Önemi | Giriş | Siyer, İbn İshak, İbn Hişâm | 2 |
| Mekke, İbrâhim ve Kâbe | Giriş | Kâbe, Mekke, Hacerülesved | 1 |
| Mekke’nin Toplum Yapısı ve Değerleri | Giriş | Mekke, Ukâz, Câhiliye | 2 |
| Fil Olayı ve Doğum | 571 | Fil Vak‘ası, Ebrehe | 2 |
| Süt Annesi Halime | 571–576 | Halîme | 1 |
| Annesi ve Dedesinin Vefatı | ~577–579 | Âmine, Abdülmuttalib, Ebû Tâlib, Ebvâ | 1 |
| Suriye Yolculuğu | ~580–583 | Busrâ, Bahîrâ | 2 |
| Hılfü’l-Fudûl ve “el-Emîn” | ~591 | Ficâr | 1 |
| Hz. Hatice ile Evlilik | ~596 | Hatice | 1 |
| Hacerülesved Hakemliği | 605 | Hacerülesved | 1 |
| Hira’da Tefekkür | ~605–610 | Hira, Vahiy | 1 |
| İlk Vahiy | 610 | Vahiy, Hira | 1 |
| Gizli Davet | 610–613 | Dârülerkam | 1 |
| Açık Davet ve Eziyetler | 613– | Ebû Leheb, Bilâl-i Habeşî | 1 |
| Habeşistan’a Hicret | 615 | Ca‘fer b. Ebû Tâlib | 1 |
| Hz. Ömer’in Müslüman Oluşu | 616 | Ömer, Dârülerkam | 1 |
| Boykot Yılları | 617–620 | Ebû Tâlib | 1 |
| Hüzün Yılı | 620 | Hatice, Ebû Tâlib | 1 |
| Tâif Yolculuğu | 620 | Tâif | 2 |
| İsrâ ve Mi‘râc | ~621 | İsrâ, Mi‘râc | 2 |
| Akabe Biatları | 621–622 | Akabe, Mus‘ab b. Umeyr | 2 |
| Hicret | 622 | Hicret, Sevr Mağarası, Kubâ Mescidi | 2 |
| Medine’de İlk Adımlar | 622–623 | Mescid-i Nebevî, Muâhât, Medine Vesikası | 2 |
| Kıblenin Kâbe’ye Çevrilmesi | 624 | Kıble, Kâbe | 1 |
| Suffe ve Ezan | 622–623 | Suffe, Ehl-i Suffe, Ezan | 1 |
| Bedir Savaşı | 624 | Bedir Gazvesi | 1 |
| Uhud Savaşı | 625 | Uhud Gazvesi | 1 |
| Recî‘ ve Bi’rimaûne Olayları | 625 | Recî‘ Vak‘ası, Bi’rimaûne | 2 |
| Nadîroğulları’nın Medine’den Çıkarılması | 625 | Medine Vesikası, Hendek Gazvesi, Hayber | 2 |
| İfk Hadisesi | 627 | İfk Hadisesi, Ezvâc-ı Tâhirât | 1 |
| Hendek Savaşı | 627 | Hendek Gazvesi, Selmân-ı Fârisî | 1 |
| Benî Kurayza | 627 | Hendek Gazvesi, Medine Vesikası | 2 |
| Zeyd b. Hârise ve Evlâtlık Meselesi | 627 | Zeyd b. Hârise, Mûte Savaşı | 1 |
| Hudeybiye Antlaşması | 628 | Hudeybiye Antlaşması | 1 |
| Hayber’in Fethi | 628 | Hayber | 2 |
| Davet Mektupları | 628 | Tebük Gazvesi, Muhammed (kronoloji) | 2 |
| Kaza Umresi | 629 | Umretü’l-kazâ, Hudeybiye Antlaşması | 1 |
| Mûte Savaşı | 629 | Mûte Savaşı, Ca‘fer b. Ebû Tâlib | 2 |
| Mekke’nin Fethi | 630 | Mekke, Huneyn Gazvesi | 1 |
| Huneyn Gazvesi ve Tâif Kuşatması | 630 | Huneyn Gazvesi, Tâif | 2 |
| Tebük Seferi | 630 | Tebük Gazvesi, Mescid-i Dırâr | 2 |
| Mescid-i Dırâr ve Heyetler Yılı | 630–631 | Mescid-i Dırâr, Münâfık | 2 |
| Veda Haccı | 632 | Vedâ Haccı, Vedâ Hutbesi | 1 |
| Son Hastalık ve Vefat | 632 | Muhammed (kronoloji) | 1 |
| Peygamberimizin Eşleri | Konu | Ezvâc-ı Tâhirât, Hatice | 2 |
| Peygamberimizin Çocukları | Konu | Hatice, Muhammed (kronoloji) | 2 |
| Müminler, Müşrikler ve Ehl-i Kitapla İlişkiler | Konu | Medine Vesikası, Muâhât, Ehl-i Kitap | 3 |
| Hz. Ebû Bekir | 632–634 | Ebû Bekir, Sakīfetü Benî Sâide, Ridde, Mushaf | 1 |
| Ridde Savaşları | 632–633 | Ridde, Ebû Bekir | 1 |
| Hz. Ömer | 634–644 | Ömer, Yermük Savaşı | 1 |
| Hz. Osman | 644–656 | Osman, Mushaf | 1 |
| Hz. Ali | 656–661 | Ali, Cemel Vak‘ası, Sıffîn Savaşı, Kûfe | 1 |