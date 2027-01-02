// Sürüm ve yenilikler. Yeni sürümde: SURUM'u artır, LISTE'nin başına ekle (APK notu buradan alınır).
(function () {
  const SURUM = '0.4.12';
  const LISTE = [
    { s: '0.4.12', t: '2027-01-02', l: [
      'Ara verilince biten “gün üst üste” serisi artık sürüyormuş gibi görünmüyor',
    ] },
    { s: '0.4.11', t: '2027-01-02', l: [
      'Yeni ayar: çocuk çizimlerinde hayvanlar yüzsüz olabilir (Ben › Mod ve tema). Boyama sayfalarında da geçerli',
      'Fil Olayı dışındaki çizimlerde kuşlar artık taş taşımıyor',
    ] },
    { s: '0.4.10', t: '2027-01-02', l: [
      'Hicret dersine, Medine’deki karşılama için kaynaklı bir satır eklendi',
      'Çocuk modunda Hayber ve Huneyn derslerinden önce de “Bir büyüğünle birlikte oku” uyarısı çıkıyor',
    ] },
    { s: '0.4.9', t: '2027-01-02', l: [
      'Telefonun geri tuşu açık “Hata bildir” ve “Yorum yaz” penceresini kapatıyor; arkadaki ders yerinde kalıyor',
      'Oyun, mola ve ebeveyn kapısında da alttaki sekme yanık görünüyor'
    ] },
    { s: '0.4.8', t: '2027-01-01', l: [
      'Ben sekmesinin altında «Uygulama olarak ekle»: simgesi ana ekranına gelir',
    ] },
    { s: '0.4.7', t: '2027-01-01', l: [
      'Ramazan planı: 30 günde siyer, her gün bir ders. 29 Ocak’ta ana ekranda görünür; istersen katılırsın',
    ] },
    { s: '0.4.6', t: '2027-01-01', l: [
      'Her dersin sonunda «Bu derste yanlış var»: gördüğün yanlışı ders adıyla birlikte bize gönder',
      'Âyet başlığına dokunmak kolaylaştı',
    ] },
    { s: '0.4.5', t: '2026-12-31', l: [
      'Ben sekmesinde «Yorum yaz»: görüşünü ve isteğini bize gönder',
    ] },
    { s: '0.4.4', t: '2026-12-28', l: [
      'Medine dönemi ve dört halife dersleriyle birlikte 31 derse daha «olayın hikâyesi» eklendi; artık 48 derste var',
      'Yeni ders: Benî Kaynukâ Olayı',
    ] },
    { s: '0.4.3', t: '2026-12-28', l: [
      'On yedi derse «olayın hikâyesi» eklendi: Hz. Hamza, Hz. Ömer, Habeşistan, ilk vahiy, Tâif, boykot ve diğerleri; Türkçe ve İngilizce, kaynağıyla',
    ] },
    { s: '0.4.2', t: '2026-12-26', l: [
      'Beş çocuk dersi artık hikâye gibi anlatılıyor: Fil, Hılfü’l-Fudûl, Hacerülesved, Hira ve Gizli Davet',
    ] },
    { s: '0.4.1', t: '2026-12-26', l: [
      'Sekiz derse eksik olaylar eklendi (İlk Vahiy, Açık Davet, Tâif, Hicret, Hudeybiye, Recî‘, Huneyn, Veda)',
      'Bazı bilgi ve yazım hataları düzeltildi',
    ] },
    { s: '0.4.0', t: '2026-12-22', l: [
      'Üç yeni ders: Hz. Hamza’nın Müslüman oluşu, Peygamberimizin ahlâkı, Hz. Hasan ve birlik yılı',
      'Çocuk profilleri: her çocuğun ilerlemesi ayrı',
      'Günlük hatırlatma bildirimi (Android uygulamasında, "Ben" ekranında)',
      'Âyetleri dinleme (internet gerekir)',
      'Kişiler sözlüğü ve zaman çizgisi',
      'Her derse boyama sayfası; sitede yazdırılabilir özet ve soru kâğıdı',
    ] },
    { s: '0.3.3', t: '2026-12-22', l: [
      'Beş yeni renk teması: Firuze, Gece mavisi, Lavanta, Gül ve Toprak ("Ben" ekranında)',
      'Çocuk modunda turuncu düğmelerin yazısı daha okunaklı',
    ] },
    { s: '0.3.2', t: '2026-12-22', l: [
      'Her derste konuyla ilgili âyet; çocuk modunda her derse çizim',
      'Beş derse yeni fotoğraf',
      '"Ben" ekranı kısaldı: dil ve yazı boyutu üstte, diğerleri dokununca açılır',
      'Hızlı geçilen derste "Bu dersi okudun mu?" sorusu',
      'Çocuğun günlük ders sınırı "Yol" ekranında da geçerli',
      'Sınav şıkları yenilendi',
    ] },
    { s: '0.3.1', t: '2026-12-22', l: [
      'Uygulama yeniden açılınca hesap bağlı kalır ve ilerleme eşitlenir',
      'Yeni telefonda giriş yapınca ayarlar da gelir',
      'Kaldırılan kayıtlar ve sıfırlanan ilerleme diğer cihazdan geri gelmez',
      'Hesaptaki Siyer Yolum verilerini silme düğmesi ve gizlilik sayfası',
      'Çevrimdışı kullanım iyileştirildi',
    ] },
    { s: '0.3.0', t: '2026-12-22', l: [
      'Telefonun geri tuşu artık önceki ekrana döner',
      'Yeni ana ekran, çocuklar için yıldız, seri ve rozet kutuları',
      'Çocuk modunda 22 dersin olay kartları düzeltildi',
      'Tarihler, bazı bilgiler ve salavatlar gözden geçirildi; yeni fotoğraflar',
      'Gün artık telefonun saatine göre değişir; sıfırlama yıldız ve seriyi de siler',
      'Koyu temada ve düğmelerde okunurluk düzeltmeleri; giriş kolayca bulunur',
    ] },
    { s: '0.2.0', t: '2026-11-24', l: [
      'Her derste konuyla ilgili âyet ve “Bugün bize ne diyor?” kutusu',
      '5 yeni ders: Hz. Ömer’in müslüman oluşu, kıble, Suffe ve ezan, Zeyd b. Hârise, Ridde',
      'Tekrar kutusu, nazik geri bildirim, hüzünlü derslerde çocuk modu uyarısı ve mola',
      'Daha geniş kaynaklar; tahmini/kesin tarih etiketi',
    ] },
    { s: '0.1.0', t: '2026-11-23', l: [
      'İlk sürüm: 30 ders, çocuk ve büyük modu, şematik haritalar, bölüm sınavları',
    ] },
  ];
  const d = { SURUM, LISTE };
  if (typeof module !== 'undefined') module.exports = d; else window.SURUM_BILGI = d;
})();
