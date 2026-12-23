/* ===== EK DERSLER 3: Hz. Hamza, Peygamberimizin ahlâkı, Hz. Hasan (TR + EN) =====
 Kaynaklar: DİA «Muhammed» maddesi kronolojisi ve Siyer Vakfı yazıları (22 Aralık 2026'da okundu); cümleler bizim.
 Benî Kaynukâ yazılmadı: erişilebilen kaynaklarda sebebi ve seyri yok. detay-ek.js'den sonra, app.js'den önce yüklenir. */
(function () {
  const sonra = (donemId, oncekiId, ders) => { const d = DONEMLER.find(q => q.id === donemId), i = d.dersler.findIndex(x => x.id === oncekiId); d.dersler.splice(i + 1, 0, ders); };
  const SVY = (yol, baslik) => ({ baslik, kisi: 'Siyer Vakfı', sayfa: 'https://siyervakfi.org/' + yol + '/' });
  const KRO = 'DİA, “Muhammed” md. (kronoloji)', S_MEKKE = 'Siyer Vakfı, “Nübüvvetten Sonra Mekke Dönemi -II-”', S_HASAN = 'Siyer Vakfı, “Bir Vahdet Kahramanı Olarak Hz. Hasan (ra)”', S_AHLAK = 'Siyer Vakfı, “Hadisler Işığında Hz. Peygamber’in (sas) Örnekliği”';

  sonra('mekke', 'habese', L('hamza', 'Hz. Hamza’nın Müslüman Oluşu', '616',
    'Peygamberimizin (s.a.v.) amcası Hamza, yeğenine kötü davranıldığını duyunca onun yanında durdu ve müslüman oldu.',
    [['🏹', 'Avdan dönüş', 'Hamza avdan dönerken Ebû Cehil’in yaptığı kötülüğü duydu.'], ['💚', 'Karar', 'Çok üzüldü ve “Ben de müslümanım” dedi.'], ['🛡️', 'Destek', 'Artık müslümanların güçlü bir koruyucusu daha vardı.']],
    'DİA kronolojisi Hz. Hamza’nın müslüman olmasını 616’ya, Hz. Ömer’inkiyle aynı yıla koyar; 615 tarihini veren çalışmalar da vardır.',
    [['Avdan dönüş', 'Hz. Peygamber’in (s.a.v.) amcası Hamza, avdan dönerken Ebû Cehil’in kötü davranışını öğrendi; öfkeyle yanına gidip yayıyla başına vurdu ve müslüman olduğunu ilân etti.', S_MEKKE], ['Ne duymuştu?', 'Rivayetler ayrıntıda ayrılır: birinde bir câriye ona Ebû Cehil’in Hz. Peygamber’e (s.a.v.) hakaret ettiğini haber verir; bir başkasında olay Hz. Ebû Bekir’in dövüldüğü güne bağlanır.', 'DİA; ' + S_MEKKE], ['Tarih', 'DİA kronolojisi Hz. Hamza ile Hz. Ömer’in müslüman olmasını 616 yılında art arda kaydeder.', KRO]],
    [['Hz. Hamza, Peygamberimizin (s.a.v.) nesiydi?', ['Amcası', 'Dedesi', 'Sütbabası'], 0, 'Amcasıydı.'], ['Hz. Hamza, Ebû Cehil’in yaptığını nereden dönerken öğrendi?', ['Avdan', 'Suriye’ye yaptığı ticaretten', 'Habeşistan’dan'], 0, 'Avdan dönerken öğrendi.']]));

  sonra('aile', 'iliskiler', L('ahlak', 'Peygamberimizin Ahlâkı ve Günlük Hayatı', 'Konu',
    'Peygamberimiz (s.a.v.) güler yüzlü ve nazikti. Evinde kendi işini kendisi yapardı.',
    [['🌷', 'Güler yüz', 'Herkese güler yüzle ve yumuşak sözle davranırdı.'], ['🐑', 'Evinde', 'Elbisesini temizler, koyununu sağardı.'], ['🍞', 'Sofrada', 'Hiçbir yemeğe kusur bulmaz, yemekten sonra Allah’a şükrederdi.']],
    'Kur’an onun “büyük bir ahlâka sahip” olduğunu bildirir (Kalem 68/4); Hz. Âişe de ahlâkının Kur’an olduğunu söylemiştir. Hadislerde güler yüzü, sadeliği ve ev işlerine katılması anlatılır.',
    [['İnsanlarla', 'Hz. Âişe, onun çarşıda bağırıp çağırmadığını, kötülüğe kötülükle karşılık vermeyip bağışladığını anlatır. Hz. Ali de güler yüzlü, yumuşak huylu ve nazik olduğunu söyler.', S_AHLAK + '; Tirmizî, “Birr”, 69'], ['Evinde', 'Evde ne yaptığı sorulunca Hz. Âişe, herkes gibi bir insan olduğunu, elbisesini temizlediğini, koyununu sağdığını ve kendi ihtiyaçlarını kendisinin gördüğünü söylemiştir.', S_AHLAK + '; İbn Hanbel, VI, 256'], ['Sofrada', 'Hiçbir yemeğe kusur bulmaz, canı çekerse yer, hoşlanmazsa yemezdi. Yemeğe Allah’ın adıyla başlar, sonunda şükrederdi.', S_AHLAK + '; Buhârî, “Et‘ime”, 21; Ebû Dâvûd, “Et‘ime”, 52']],
    [['Hz. Âişe, Peygamberimizin (s.a.v.) evde ne yaptığını anlatmıştır?', ['Kendi işini kendisinin gördüğünü', 'Bütün işleri hizmetçilere bıraktığını', 'Evde hiç vakit geçirmediğini'], 0, 'Elbisesini temizler, koyununu sağar, kendi ihtiyaçlarını kendisi görürdü.'], ['Peygamberimiz (s.a.v.) sevmediği bir yemek olunca ne yapardı?', ['Kusur bulmaz, yemezdi', 'Sofradakilere kızardı', 'Yemeğin değiştirilmesini isterdi'], 0, 'Yemeğe kusur bulmaz, hoşlanmazsa yemezdi.']]));

  sonra('halifeler', 'ali', L('hasan', 'Hz. Hasan ve Birlik Yılı', '661',
    'Hz. Hasan, Peygamberimizin (s.a.v.) torunuydu. Müslümanlar birbiriyle savaşmasın diye halifelikten vazgeçti.',
    [['🌟', 'Doğumu', 'Hz. Ali ile Hz. Fâtıma’nın oğluydu; adını Peygamberimiz (s.a.v.) koydu.'], ['🕌', 'Halife oldu', 'Babası Hz. Ali’den sonra Kûfe’de halife seçildi.'], ['🕊️', 'Barış', 'Kan dökülmesin diye halifeliği Hz. Muâviye’ye bıraktı.']],
    'Hz. Ali’nin 661’de şehit edilmesinin ardından Kûfe’de Hz. Hasan’a biat edildi. Aynı yıl hilâfeti belli şartlarla Hz. Muâviye’ye bıraktı; hicretin 41. yılı bu yüzden “birlik yılı” (âmü’l-cemâa) diye anılır.',
    [['Doğumu', 'Hicretin 3. yılında doğdu; DİA kronolojisi Şâban ile 15 Ramazan (1 Mart 625) tarihlerini birlikte verir. Adını Hz. Peygamber (s.a.v.) koymuştur.', KRO + '; ' + S_HASAN], ['Halife seçilmesi', 'Hz. Ali’den sonra Kûfe’de ona ilk biat eden Kays b. Sa‘d oldu; birkaç gün içinde binlerce kişi biat etti.', S_HASAN], ['Antlaşma', 'Cemâziyelevvel 41’de (Eylül 661) hilâfeti Hz. Muâviye’ye bıraktı. Kardeşi Hz. Hüseyin’in de aralarında olduğu yakınları buna karşı çıktı, fakat o kararından dönmedi.', S_HASAN]],
    [['Hz. Hasan’ın hilâfeti bıraktığı hicrî 41. yıla ne ad verilir?', ['Birlik yılı', 'Hüzün yılı', 'Heyetler yılı'], 0, '“Âmü’l-cemâa”, yani birlik yılı.'], ['Hz. Hasan hilâfeti neden bıraktı?', ['Müslümanların kanı dökülmesin diye', 'Ticaretle uğraşmak istediği için', 'Habeşistan’a hicret edeceği için'], 0, 'Müslümanlar arasında daha fazla kan dökülmemesi için.']]));

  Object.assign(BOLUM_NO, { hamza: 6, ahlak: 0, hasan: 0 });
  DONEMLER.forEach(d => d.dersler.forEach(x => { if (BOLUM_NO[x.id]) x.bolum = BOLUM_NO[x.id]; }));
  Object.assign(HARITA, { hamza: { yer: ['mekke'] }, hasan: { yer: ['medine', 'kufe'].filter(y => YERLER[y]) } });
  Object.assign(DUSUN, {
    hamza: ['Haksızlığa uğrayan birinin yanında durmak neden önemlidir?', 'Why does it matter to stand beside someone who is wronged?'],
    ahlak: ['Bugün evde kendi başına yapabileceğin bir iş var mı?', 'Is there a chore at home you could do by yourself today?'],
    hasan: ['Barış için bir hakkından vazgeçmek sence neden zordur?', 'Why might it be hard to give up a right for the sake of peace?']
  });
  Object.assign(DETAY, {
    hamza: { metin: [
      'Hz. Peygamber’in (s.a.v.) peygamberliğine yetişen dört amcası vardı: Ebû Leheb, Ebû Tâlib, Hamza ve Abbas. İlk ikisi iman etmedi, son ikisi müslüman oldu.',
      'Hamza’nın müslüman oluşu, Hz. Ömer’inkiyle birlikte müslümanların durumunu değiştirdi. DİA, Kureyş’in boykot kararını bu iki olaydan sonraki bir gelişme olarak anlatır. DİA kronolojisi ikisini de 616’ya koyar; Siyer Vakfı’nda yayımlanan bir kronoloji çalışması ise Hamza için 615 yılını verir.',
      'Hicretten sonra ilk askerî birliklerden biri onun komutasında yola çıktı (Îs / Sîfülbahr Seriyyesi, Ramazan 1 / Mart 623). Bedir’de Hz. Ali ve Ubeyde b. Hâris’le birlikte teke tek dövüşenlerdendi. Uhud’da şehit düştü (625).'],
      dia: [DIA('muhammed', 'Muhammed')], sv: [SVY('nubuvvetten-sonra-mekke-donemi-ii', 'Nübüvvetten Sonra Mekke Dönemi -II-'), SVY('hz-peygamberin-sas-akrabalari-ve-bu-baglarin-islami-davete-etkisi', 'Hz. Peygamber’in Akrabaları ve Bu Bağların İslamî Davete Etkisi')] },
    ahlak: { metin: [
      'Kur’an, Hz. Peygamber’in (s.a.v.) büyük bir ahlâka sahip olduğunu (Kalem 68/4) ve onda müminler için güzel bir örnek bulunduğunu (Ahzâb 33/21) bildirir. Hz. Âişe, ahlâkının Kur’an olduğunu söylemiştir (Müslim, “Müsâfirîn”, 139). Peygamberlikten önce de Mekkeliler ona güvenir, değerli eşyalarını ona emanet ederdi; bu yüzden “el-Emîn” diye tanındı.',
      'İki iş arasında seçim yapması gerektiğinde günah olmadıkça kolay olanı seçerdi (Müslim, “Fedâil”, 77). Çocuğa verilen sözün tutulmasına önem verirdi: bir annenin çocuğunu “Gel, sana bir şey vereceğim” diye çağırdığını duyunca ne vereceğini sormuş, hiçbir şey vermeseydi bunun yalan yazılacağını söylemiştir (Ebû Dâvûd, “Edeb”, 80).',
      'Devlet başkanıyken de sade yaşadı. Hasırın yüzünde iz bıraktığını görenler ona bir yatak yaptırmak isteyince, kendisini bir ağacın gölgesinde dinlenip yoluna devam eden yolcuya benzetti (Tirmizî, “Zühd”, 44). İsraftan kaçınır, abdest alırken bile suyun boşa harcanmamasını isterdi (İbn Mâce, “Tahâret”, 48).',
      'Yaşlılara saygı, küçüklere merhamet gösterilmesini öğütledi: “Küçüğümüze merhamet etmeyen ve büyüğümüzün saygınlığını kabul etmeyen bizden değildir” (Tirmizî, “Birr”, 15). Hayvanların hapsedilerek öldürülmesini ve canlı hedef yapılmasını yasakladı (Müslim, “Sayd”, 58-59).'],
      dia: [DIA('muhammed', 'Muhammed')], sv: [SVY('hadisler-isiginda-hz-peygamberin-sas-ornekligi', 'Hadisler Işığında Hz. Peygamber’in Örnekliği')] },
    hasan: { metin: [
      'Hz. Hasan, Hz. Ali ile Hz. Fâtıma’nın büyük oğludur. Hz. Peygamber (s.a.v.) torunlarını çok severdi; Ebû Hüreyre, onun Hasan ile Hüseyin’e sarılıp “Allah’ım, ben onları seviyorum, sen de sev” diye dua ettiğini aktarır (Buhârî, “Libâs”, 60). Dedesi vefat ettiğinde sekiz yaşlarındaydı.',
      'Hz. Osman’ın evi kuşatıldığında onu korumaya çalışanlar arasındaydı. Babasının halifeliği boyunca yanında bulundu. Hz. Ali, kendisinden sonra Hasan’ın halife yapılmasını soranlara ne emrettiğini ne de yasakladığını söylemiştir; onu bizzat tayin ettiğine dair rivayetler de vardır.',
      'Hilâfeti bırakması bir hadisle birlikte anılır: Hz. Peygamber (s.a.v.), “Bu oğlum bir seyyiddir; umulur ki Allah onun sayesinde iki büyük mümin topluluğunu barıştırır” buyurmuştu (Buhârî, “Sulh”, 9).',
      'Antlaşmadan sonra Medine’ye döndü ve yaklaşık sekiz yıl orada yaşadı. Birçok kaynak zehirlenerek vefat ettiğini bildirir.'],
      dia: [DIA('muhammed', 'Muhammed')], sv: [SVY('bir-vahdet-kahramani-olarak-hz-hasan-ra', 'Bir Vahdet Kahramanı Olarak Hz. Hasan'), SVY('fedakarligi-hz-hasandan-ra-ogrenmek', 'Fedakârlığı Hz. Hasan’dan Öğrenmek')] }
  });
  Object.assign(EN.ders, {
    hamza: ['Hamza Accepts Islam',
      'Hamza, the Prophet’s (pbuh) uncle, heard that his nephew had been treated badly. He stood by him and became a Muslim.',
      [['Back from the hunt', 'On his way back from hunting, Hamza heard about the wrong Abu Jahl had done.'], ['A decision', 'He was very upset and said, “I am a Muslim too.”'], ['Support', 'Now the Muslims had one more strong protector.']],
      'The DİA chronology places Hamza’s acceptance of Islam in 616, the same year as ‘Umar’s; some studies give 615.',
      [['Back from the hunt', 'Hamza, the Prophet’s (pbuh) uncle, learned of Abu Jahl’s behaviour while returning from hunting. In anger he went to him, struck him on the head with his bow and declared that he was a Muslim.'], ['What had he heard?', 'Reports differ in detail: in one, a slave woman tells him that Abu Jahl had insulted the Prophet (pbuh); in another, the event is linked to the day Abu Bakr was beaten.'], ['Date', 'The DİA chronology records Hamza and ‘Umar becoming Muslims one after the other in 616.']],
      [['How was Hamza related to the Prophet (pbuh)?', ['His uncle', 'His grandfather', 'His foster father'], 0, 'He was his uncle.'], ['Where was Hamza returning from when he learned what Abu Jahl had done?', ['Hunting', 'A trading journey to Syria', 'Abyssinia'], 0, 'He was returning from hunting.']],
      ['Four of the Prophet’s (pbuh) uncles lived to see his prophethood: Abu Lahab, Abu Talib, Hamza and ‘Abbas. The first two did not believe; the last two became Muslims.',
        'Together with ‘Umar’s, Hamza’s acceptance of Islam changed the Muslims’ situation. DİA describes the boycott decision of Quraysh as a development that followed these two events. The DİA chronology places both in 616, while a chronology study published by the Siyer Foundation gives 615 for Hamza.',
        'After the Hijra, one of the first military units set out under his command (the expedition of al-‘Is / Sif al-Bahr, Ramadan 1 / March 623). At Badr he was one of those who fought the duels, together with ‘Ali and ‘Ubayda ibn al-Harith. He was martyred at Uhud (625).']],
    ahlak: ['The Prophet’s Character and Daily Life',
      'The Prophet (pbuh) was cheerful and kind. At home he did his own work himself.',
      [['A cheerful face', 'He treated everyone with a smile and gentle words.'], ['At home', 'He cleaned his clothes and milked his sheep.'], ['At the table', 'He never found fault with food, and he thanked God after eating.']],
      'The Qur’an says that he had “a great moral character” (68:4), and ‘A’isha said that his character was the Qur’an. The hadiths describe his cheerfulness, his simplicity and his share in the housework.',
      [['With people', '‘A’isha relates that he did not shout in the market and did not repay evil with evil but forgave. ‘Ali also says that he was cheerful, gentle and kind.'], ['At home', 'When asked what he did at home, ‘A’isha said that he was a human being like others: he cleaned his clothes, milked his sheep and saw to his own needs.'], ['At the table', 'He never found fault with food: if he wanted it he ate it, and if he did not like it he left it. He began in God’s name and gave thanks at the end.']],
      [['What did ‘A’isha say the Prophet (pbuh) did at home?', ['He did his own work himself', 'He left all the work to servants', 'He never spent time at home'], 0, 'He cleaned his clothes, milked his sheep and saw to his own needs.'], ['What did the Prophet (pbuh) do when he did not like a food?', ['He did not criticise it; he just left it', 'He got angry with those at the table', 'He asked for the food to be changed'], 0, 'He did not find fault with it; he simply did not eat it.']],
      ['The Qur’an says that the Prophet (pbuh) had a great moral character (68:4) and that believers have a good example in him (33:21). ‘A’isha said that his character was the Qur’an (Muslim, “Musafirin”, 139). Even before prophethood the Meccans trusted him and left their valuables with him, so he was known as “al-Amin”.',
        'When he had to choose between two things, he chose the easier one as long as it was not a sin (Muslim, “Fada’il”, 77). He cared about keeping promises to children: hearing a mother call her child with “Come, I will give you something”, he asked what she would give, and said that had she given nothing it would have been written as a lie (Abu Dawud, “Adab”, 80).',
        'He lived simply even as head of state. When people saw the marks a mat had left on his face and wanted to have a bed made, he compared himself to a traveller who rests in the shade of a tree and then moves on (Tirmidhi, “Zuhd”, 44). He avoided waste and asked that water not be wasted even in ablution (Ibn Majah, “Tahara”, 48).',
        'He taught respect for the old and mercy to the young: “Whoever does not show mercy to our young and does not acknowledge the honour of our old is not one of us” (Tirmidhi, “Birr”, 15). He forbade killing animals by confining them and using them as live targets (Muslim, “Sayd”, 58-59).']],
    hasan: ['Hasan and the Year of Unity',
      'Hasan was the Prophet’s (pbuh) grandson. He gave up being caliph so that Muslims would not fight each other.',
      [['His birth', 'He was the son of ‘Ali and Fatima; the Prophet (pbuh) gave him his name.'], ['He became caliph', 'After his father ‘Ali, he was chosen as caliph in Kufa.'], ['Peace', 'He left the caliphate to Mu‘awiya so that no blood would be shed.']],
      'After ‘Ali was martyred in 661, allegiance was given to Hasan in Kufa. In the same year he handed the caliphate to Mu‘awiya on certain conditions; the 41st year of the Hijra is therefore called the “year of unity” (‘am al-jama‘a).',
      [['His birth', 'He was born in the 3rd year of the Hijra; the DİA chronology gives both Sha‘ban and 15 Ramadan (1 March 625). The Prophet (pbuh) named him.'], ['Chosen as caliph', 'After ‘Ali, the first to pledge allegiance to him in Kufa was Qays ibn Sa‘d; thousands did so within a few days.'], ['The agreement', 'In Jumada al-Ula 41 (September 661) he handed the caliphate to Mu‘awiya. Some of those close to him, including his brother Husayn, objected, but he did not change his mind.']],
      [['What is the 41st year of the Hijra, when Hasan gave up the caliphate, called?', ['The year of unity', 'The year of sorrow', 'The year of delegations'], 0, '“‘Am al-jama‘a”, the year of unity.'], ['Why did Hasan give up the caliphate?', ['So that Muslims’ blood would not be shed', 'Because he wanted to work in trade', 'Because he was moving to Abyssinia'], 0, 'To prevent more bloodshed among Muslims.']],
      ['Hasan was the elder son of ‘Ali and Fatima. The Prophet (pbuh) loved his grandsons dearly; Abu Hurayra relates that he embraced Hasan and Husayn and prayed, “O God, I love them, so love them too” (Bukhari, “Libas”, 60). Hasan was about eight when his grandfather died.',
        'He was among those who tried to protect ‘Uthman when his house was besieged, and he stood by his father throughout his caliphate. Asked whether Hasan should be made caliph after him, ‘Ali said that he neither ordered nor forbade it; there are also reports that he appointed him himself.',
        'His giving up the caliphate is remembered with a hadith. The Prophet (pbuh) had said: “This son of mine is a leader; it is hoped that through him God will reconcile two great groups of believers” (Bukhari, “Sulh”, 9).',
        'After the agreement he returned to Medina and lived there for about eight years. Many sources report that he died by poisoning.']]
  });
})();
