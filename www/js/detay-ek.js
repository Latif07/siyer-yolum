/* "Daha fazla bilgi" metinlerine eklenen genişletilmiş anlatım (TR + EN). Kaynak: TDV İslâm Ansiklopedisi maddeleri, kendi cümlelerimizle.
 EK(dersId, [TR paragraflar], [EN paragraphs]) mevcut metnin sonuna eklenir. content-en-3.js'den sonra yüklenir. */
const EK = (id, tr, en) => {
  if (DETAY[id]) DETAY[id].metin = (DETAY[id].metin || []).concat(tr);
  if (EN.ders[id] && EN.ders[id][6]) EN.ders[id][6] = EN.ders[id][6].concat(en);
};

// ---- Giriş ve çocukluk
EK('siyer-ilmi', [
  'Klasik fıkıh literatüründe “siyer”, hem özel bir eser türünün hem de fıkıh kitaplarındaki özel bir bölümün adıdır. İslâm hukukçuları, müslüman bir toplumun gayri müslim toplum ve kişilerle ilişkisinde izleyeceği tutumu özellikle Hz. Peygamber’in ve Hulefâ-yi Râşidîn’in davranış ve yolundan (sîret) çıkardıkları için ilgili hükümleri “siyer” başlığı altında toplamışlardır.',
  'Bu yaklaşımın verdiği mesaj, devletler arası ilişkilerde günlük siyasetin ve keyfîliğin değil hukukîliğin esas olması gerektiğidir; çünkü uygulamanın dayanağı Hz. Peygamber gibi ideal bir örnektir. Sîret kelimesi Kur’an’da bir yerde “durum” anlamında (Tâhâ 20/21), hadislerde de “tutum, davranış biçimi” anlamında geçer.'
], [
  'In classical fiqh literature “siyar” is both a special genre of books and a special section within fiqh works. Jurists derived the rules on a Muslim society’s relations with non-Muslim societies and individuals from the conduct (sira) of the Prophet and the Rightly-Guided Caliphs, and gathered them under the heading “siyar”.',
  'The message of this approach is that relations between states should rest on law rather than on day-to-day politics and arbitrariness, because the practice is grounded in an ideal example, the Prophet. The word sira appears once in the Qur’an in the sense of “state, condition” (Ta-Ha 20:21), and in hadith in the sense of “attitude, manner of conduct”.'
]);
EK('mekke-kabe', [
  'Mescid-i Harâm’ın ortasındaki Kâbe, dıştan dışa yaklaşık 10,70 × 12 m. ölçüsünde ve 15 m. yüksekliğindedir; duvarları 1,25 m. kalınlığında olup Mekke çevresindeki dağlardan getirilen bazalt parçalarıyla yapılmıştır. Dört köşesi yaklaşık olarak dört ana yönü gösterir; doğu yönündeki köşede Haceru’l-Esved bulunur.',
  'Kur’an’da Kâbe’ye Beyt, Beytullah, el-Beytü’l-atîk, el-Beytü’l-harâm ve el-Mescidü’l-harâm gibi çeşitli adlar verilir. Bu adlardan birkaçı (el-Bakara 2/125-127, Âl-i İmrân 3/96-97) Kâbe’nin ibadet için kurulmuş ilk evlerden biri olduğunu anlatan âyetlerde geçer.'
], [
  'The Kaaba, at the center of the Sacred Mosque, measures roughly 10.70 × 12 m on the outside and stands about 15 m high; its walls are 1.25 m thick and built of basalt brought from the mountains around Mecca. Its four corners roughly mark the four cardinal directions, and the Black Stone sits in the eastern corner.',
  'The Qur’an calls the Kaaba by several names, such as al-Bayt, Bayt Allah, al-Bayt al-Atiq, al-Bayt al-Haram and al-Masjid al-Haram. Some of these occur in verses (Al-Baqarah 2:125-127, Al Imran 3:96-97) that describe it as one of the first houses established for worship.'
]);
EK('mekke-toplum', [
  'İslâm’dan önceki döneme “Câhiliye” denir; ashap bu adla, vahyin inmeye başladığı milâdî 610 yılından önceki devri kastederdi. Kelimenin kökü “cehl”dir ve bu bağlamda yalnız bilgisizlik değil, doğru olanın tersine inanma ve davranma anlamını da taşır.',
  'Mekke ekonomisi için Ukâz panayırı çok önemliydi. Mekke’ye 30, Tâif’e 15 mil uzaklıktaki bu geniş vadide insanlar alışveriş yapar, şiir yarışları düzenler ve kabilelerinin şerefi için birbirleriyle yarışırdı. Panayır Fil Vak‘ası’ndan yaklaşık on beş yıl sonra, 584 veya 585’te kuruldu; hac mevsiminde zilkade ayının başından yirmisine kadar sürer, ardından Mecenne ve Zülmecâz panayırlarıyla devam edip Arafat’a çıkılırdı.'
], [
  'The period before Islam is called “Jahiliyya”; the Companions meant by it the era before 610 CE, when the revelation began. The root is “jahl”, which here means not only lack of knowledge but also believing and acting contrary to what is right.',
  'The Ukaz fair was very important for Mecca’s economy. In this broad valley, 30 miles from Mecca and 15 from Ta’if, people traded, held poetry contests and competed for the honor of their tribes. It was established about fifteen years after the Year of the Elephant, in 584 or 585, ran from the start of Dhu al-Qa‘da for twenty days in the pilgrimage season, and was followed by the Majanna and Dhu al-Majaz fairs before pilgrims went up to Arafat.'
]);
EK('fil', [
  'DİA’ya göre Ebrehe, Araplar’ın Kâbe’yi ziyaret etmek için Mekke’ye gittiğini görünce San‘a’da büyük bir katedral (Kulleys) yaptırdı; süslemesi için Bizans’tan mermer ve mozaik ustaları getirtti. Bu yapının bazı araştırmacılara göre bugünkü San‘a Ulucamii’nin öncüsü olduğu düşünülür.',
  'İnşaat bitince Ebrehe halkı mâbedi ziyarete çağırdı; ancak Kâbe’yi Hz. İbrâhim’den beri kutsal sayan Kinâne kabilesinden bir Arap kiliseyi kirletti. Ebrehe bu olaya karşılık Kâbe’yi yıkmak üzere yola çıktı ve karşılaştığı sonuç Fîl sûresinde anlatılır.'
], [
  'According to DİA, when Abraha saw that Arabs went to Mecca to visit the Kaaba, he had a great cathedral (al-Qullays) built in Sana‘a and brought marble and mosaic craftsmen from Byzantium to decorate it. Some researchers think it was the predecessor of today’s Great Mosque of Sana‘a.',
  'When the building was done, Abraha called people to visit the temple; but an Arab of the Kinana tribe, which had held the Kaaba sacred since Ibrahim, defiled the church. In response Abraha set out to destroy the Kaaba, and what happened is told in Surah Al-Fil.'
]);
EK('sut', [
  'Kaynaklara göre Halîme, yetim olduğu için Hz. Muhammed’i almakta önce tereddüt etti; fakat boş dönmemek için ona sütannelik yapmayı kabul etti. İki yıl sonra çocuğu sütten kesti ve ailesine teslim etmek istedi.',
  'Annesi Âmine, çöl havasının çocuğa yaradığını gördüğü veya o sırada Mekke’de veba salgını bulunduğu için çocuğun bir süre daha Halîme’nin yanında kalmasını uygun buldu. Hz. Muhammed beş yaşına gelince Halîme onu ailesine teslim etti. Halîme daha sonra bir kıtlık yılında Mekke’ye geldiğinde Hz. Hatice ona kırk koyun ve bir deve verdi; kaynaklar Halîme’nin müslüman olduğunda ittifak eder.'
], [
  'According to the sources, Halima at first hesitated to take Muhammad because he was an orphan, but she agreed to nurse him rather than return empty-handed. After two years she weaned him and wanted to return him to his family.',
  'His mother Amina, because she saw that the desert air suited the child or because a plague was then in Mecca, thought it better for him to stay with Halima a while longer. When Muhammad turned five, Halima handed him back to his family. When she later came to Mecca in a year of famine, Khadija gave her forty sheep and a camel; the sources agree that Halima became a Muslim.'
]);
EK('amine', [
  'Hz. Muhammed’in babası Abdullah akranları arasında çok beğenilen bir gençti. Dedesi Abdülmuttalib bir adak yüzünden onu kurban etmeyi düşünmüş, fakat pek çok kişinin itirazı üzerine oğlunun yerine 100 deve kurban etmişti; Hz. Peygamber bu olaya ve atası İsmâil’e atfen “Ben iki kurbanlığın çocuğuyum” demiştir.',
  'Abdullah on sekiz yaşlarında Âmine ile evlendi; Âmine, Kureyş’in Benî Zühre koluna mensup Vehb b. Abdümenâf’ın kızıdır. Yaygın rivayete göre Abdullah ticaret için gittiği Suriye’den dönerken Yesrib’de (Medine) hastalanıp vefat etti.',
  'Doğum tarihi için DİA, genel kabule göre Fil Vak‘ası’ndan elli (veya elli beş) gün sonra, Rebîülevvel’in 12’sinde Pazartesi günü olduğunu belirtir. Astronom Mahmûd Paşa el-Felekî bunu 20 Nisan 571, Muhammed Hamîdullah ise 17 Haziran 569 olarak hesaplamıştır; bu yüzden uygulamadaki tarihler “yaklaşık” sayılmalıdır.'
], [
  'Muhammad’s father Abdullah was a young man much admired among his peers. His grandfather Abd al-Muttalib, because of a vow, had considered sacrificing him, but after many objected he sacrificed 100 camels in his son’s place; referring to this and to his ancestor Isma‘il, the Prophet said, “I am the son of the two sacrificed ones.”',
  'Abdullah married Amina when he was about eighteen; Amina was the daughter of Wahb b. Abd Manaf of the Banu Zuhra branch of Quraysh. According to the common account, Abdullah fell ill and died in Yathrib (Medina) on his way back from a trading trip to Syria.',
  'For the birth date DİA says the generally accepted view is fifty (or fifty-five) days after the Year of the Elephant, on Monday, 12 Rabi‘ al-Awwal. The astronomer Mahmud Pasha al-Falaki calculated 20 April 571, and Muhammad Hamidullah 17 June 569, so dates in the app should be read as approximate.'
]);
EK('sam', [
  'Busrâ (Bostra), Suriye’nin güneyinde stratejik bir şehirdi. Nabatîler’in merkezi olduktan sonra 106 yılında Romalılar şehri alıp Arabistan eyaletinin merkezi yaptı ve “Nova Trajana Bostra” adını verdi; zamanla önemli bir ticaret merkezi oldu.',
  'Busrâ panayırına Kızıldeniz’den Eyle-Petra yoluyla ve Yemen’den kervan yollarıyla mal gelirdi. Mekke kervanlarının Şam yolculuğunda uğradığı bu şehir, genç Muhammed’in Suriye seferinin de önemli bir durağıdır.'
], [
  'Busra (Bostra) was a strategically placed city in southern Syria. After becoming the Nabataean center, it was taken by the Romans in 106, made the capital of the province of Arabia and renamed “Nova Trajana Bostra”; over time it became an important trade center.',
  'Goods came to the Busra fair from the Red Sea via the Aila-Petra road and by caravan routes from Yemen. A stop on Meccan caravans’ journeys to Syria, it was also an important station on the young Muhammad’s trip to Syria.'
]);
EK('fudul', [
  'Hılfü’l-fudûl’den önce Arabistan’da “Ficâr” denen dört savaş yaşandı. Birincisi Ukâz’da bir kişinin kendini aşırı övmesiyle, ikincisi bazı gençlerin bir kadına saldırması yüzünden, üçüncüsü bir borcun inkâr edilmesiyle çıktı; dördüncüsü bunların en şiddetlisiydi ve Kinâne ile Hevâzin kabileleri arasında geçti.',
  'Bu savaşların adı, kutsal sayılan ayların savaşla ihlal edilmesinden (“fücûr”) gelir. Kısa süreli çatışmalar Ukâz gibi barış ve ticaret alanlarında bile adaletin korunmasının ne kadar kırılgan olduğunu gösterdi; Hılfü’l-fudûl bu ihtiyaca verilmiş bir cevaptır.'
], [
  'Before the Hilf al-Fudul, four wars called “Fijar” took place in Arabia. The first started when a man boasted excessively at Ukaz, the second because some youths attacked a woman, the third over denial of a debt; the fourth was the fiercest and was fought between the Kinana and Hawazin tribes.',
  'The name comes from the violation (“fujur”) of the sacred months by war. These short conflicts showed how fragile justice was even in places of peace and trade such as Ukaz; the Hilf al-Fudul is a response to that need.'
]);

// ---- Gençlik ve vahiy
EK('hatice', [
  'Hz. Hatice, üstün iffeti sebebiyle İslâm’dan önce “Tâhire” lakabıyla anılırdı; “Kübrâ” sıfatı ise Resûl-i Ekrem’in en büyük hanımı olması dolayısıyla sonraki dönemlerde kullanıldı. Hz. Peygamber’le evlenmeden önce iki evlilik yapmıştı: Ebû Hâle Hind b. Zürâre ve Atîk b. Âbid el-Mahzûmî ile. Kaynaklar bu iki evliliğin sırası konusunda farklı bilgi verir.',
  'İlk evliliğinden Hind adlı oğlu doğdu; bu oğul Resûl-i Ekrem’in terbiyesinde yetişti ve onun şemâilini anlatan rivayetleriyle tanınır. Kocalarının ölümünden sonra Kureyş’in ileri gelenlerinden bazıları soylu, güzel ve zengin olan Hatice ile evlenmek istedi.'
], [
  'Because of her exceptional chastity Khadija was called “al-Tahira” (the pure) before Islam; the epithet “al-Kubra” (the eldest) was used later because she was the Prophet’s senior wife. Before marrying him she had been married twice: to Abu Hala Hind b. Zurara and to Atiq b. Abid al-Makhzumi. The sources differ on the order of the two marriages.',
  'From her first marriage she had a son named Hind, who grew up under the Prophet’s care and is known for his reports describing the Prophet’s appearance. After her husbands’ deaths some Quraysh notables wished to marry Khadija, who was noble, beautiful and wealthy.'
]);
EK('hacer', [
  'Haceru’l-Esved’in kökeni ve mahiyeti hakkında kaynaklarda birçoğu zayıf isnada dayanan çeşitli rivayetler vardır; bunlarda taşın cennetten indirildiği, Nûh tufanı sırasında Ebûkubeys dağında korunduğu ve Hz. İbrâhim’in Kâbe’yi inşası sırasında yerine konduğu anlatılır.',
  'İslâm’dan önce Araplar taşlara özel önem verdiği için bazı Batılı araştırmacılar onun eski bir putun artığı olabileceğini ileri sürmüştür; DİA bunu yanlış bir kanaat olarak değerlendirir. Taş, Hz. İbrâhim’den beri süregelen hac ve tavaf ibadetinin önemli bir öğesidir.'
], [
  'The sources contain various reports, many with weak chains, about the origin and nature of the Black Stone: that it came down from Paradise, was kept on Mount Abu Qubays during the Flood, and was set in place when Ibrahim built the Kaaba.',
  'Because pre-Islamic Arabs gave stones special importance, some Western scholars suggested it might be a remnant of an old idol; DİA regards this as a mistaken view. The stone is an important element of the pilgrimage and circumambulation that continued from Ibrahim.'
]);
EK('hira', [
  'Hira dağı kaynaklarda genellikle yakınındaki Sebîr dağı ile birlikte anılır. Çevresindeki dağlardan daha dik ve yüksektir; çıkılması zor, çıplak ve kaygan kayalardan oluşan sivri zirvesi uzaktan bile fark edilir.',
  'Hz. Peygamber’in hayatında çok önemli yeri olan mağara zirvenin yaklaşık 20 m. aşağısındadır. Aslında üst üste yığılmış kaya blokları arasında kalmış, iki tarafı açık, sivri tonozlu tünele benzer düzensiz bir boşluktur. Girişin Kâbe tarafındaki açıklığın bugün taşlarla kapatıldığı, hava akımı için yalnızca küçük bir aralık bırakıldığı belirtilir.'
], [
  'Mount Hira is usually mentioned in the sources together with the nearby Mount Sabir. It is steeper and higher than the surrounding mountains; its pointed summit of bare, slippery rock is hard to climb and visible even from far away.',
  'The cave, so important in the Prophet’s life, lies about 20 m below the summit. It is really an irregular hollow among piled rock blocks, open on both sides, like a tunnel with a pointed vault. The opening on the Kaaba side is said to be closed with stones today, leaving only a small gap for air.'
]);
EK('vahiy', [
  'Vahiy, sözlükte “gizli ve hızlı bilgi verme” anlamına gelir; yalnız peygamberlere değil, Mûsâ’nın annesi, arılar gibi varlıklara yönelik “ilham” anlamında da kullanılır. Şeytana atfedilen vahiy ise onun dostlarına gizlice telkinde bulunması demektir (el-En‘âm 6/112, 121).',
  'Peygamberlere inen vahiy bazı âyetlerde “ruh” diye anılır; çünkü vahiy insanı bilgisizlik ve imansızlıktan, mecazî anlamda ölümden kurtarır (en-Nahl 16/2; el-Mü’min 40/15). Vahiy meleği Cebrâil’in “er-rûhu’l-emîn” (güvenilir ruh) diye anılması da manevî hayatla ilgili vahiy getirmesiyle açıklanır.'
], [
  'Wahy (revelation) means in the dictionary “secret and swift communication”, and is also used in the sense of inspiration toward beings such as Musa’s mother and the bees. The wahy attributed to Satan means whispering secretly to his friends (Al-An‘am 6:112, 121).',
  'The revelation sent to prophets is called “ruh” (spirit) in some verses because it saves people from ignorance and disbelief, a figurative death (An-Nahl 16:2; Ghafir 40:15). Jibril being called “al-ruh al-amin” (the trustworthy spirit) is likewise explained by his bringing revelation for spiritual life.'
]);
EK('gizli', [
  'Hz. Peygamber, ilk dönemde Erkam b. Ebü’l-Erkam’ın evini (Dârülerkam) merkez edindi. Burada ashâba dinî bilgiler öğretiyor, ilâhî gerçeği arayan insanları İslâm’a davet ediyor, onlara Kur’an okuyor ve onlarla birlikte namaz kılıyordu.',
  'Bu evin seçilmesinde Kâbe’nin haremine dâhil olması, hac ve umre vesilesiyle Mekkeliler ve dışarıdan gelenlerle dikkat çekmeden temas imkânı vermesi etkili oldu. Birçok kimse burada müslüman oldu; Hz. Ömer de İslâm’ı burada kabul etti. DİA, Hz. Peygamber’in eve geliş tarihinin nübüvvetin 4. yılı olduğu kanaatinin doğru olmadığını belirtir.'
], [
  'In the early period the Prophet made the house of al-Arqam b. Abi al-Arqam (Dar al-Arqam) his center. There he taught the Companions religious knowledge, invited people seeking divine truth to Islam, recited the Qur’an to them and prayed with them.',
  'The house was chosen because it lay within the sanctuary of the Kaaba and let him meet Meccans and visitors, during hajj and umra, without attracting attention. Many people became Muslims there; Umar also accepted Islam there. DİA notes that the view that the Prophet came to the house in the 4th year of prophethood is not correct.'
]);
EK('habese', [
  'Hz. Peygamber, ashabının uğradığı zulüm ve işkenceleri engellemeye gücü yetmeyince bazı müslümanlara hıristiyan olan Necâşî Ashame’nin ülkesi Habeşistan’a hicret etme izni verdi. Aralarında Hz. Osman ile eşi Rukıyye’nin de bulunduğu on bir erkek ve dört kadından oluşan ilk kafile 615’te yola çıktı; bu, İslâm’da ilk hicret olarak önem taşır.',
  'Bir yıl sonra Mekke’ye dönen Hz. Osman’ın anlattıklarından müslümanların orada iyi karşılandığı anlaşıldı ve Ca‘fer b. Ebû Tâlib başkanlığında 108 kişilik ikinci bir kafile gitti. Kureyş’in iadelerini istemek için gönderdiği heyet sonuç alamadı; Habeş muhacirlerinden otuz üç kişi Ebû Tâlib mahallesindeki boykotun sona ermesinin ardından 620’de Mekke’ye döndü.'
], [
  'Unable to stop the persecution and torture his Companions suffered, the Prophet allowed some Muslims to migrate to Abyssinia, the land of the Christian king Negus Ashama. The first group, eleven men and four women including Uthman and his wife Ruqayya, set out in 615; it is important as the first migration in Islam.',
  'Uthman returned to Mecca a year later and his account showed the Muslims were well received there, so a second group of 108 went under Ja‘far b. Abi Talib. The delegation Quraysh sent to demand their return failed; thirty-three of the Abyssinian emigrants returned to Mecca in 620, after the boycott in the Abu Talib quarter ended.'
]);
EK('omer-islam', [
  'Dârülerkam, Kâbe haremine dâhil olduğu için hac ve umre vesilesiyle gelen herkesle dikkat çekmeden görüşmeye elverişliydi. DİA’ya göre Hz. Ömer İslâm’ı kabul ettiğinde Resûlullah bu evdeydi ve birçok kimse bu evde müslüman olmuştu.',
  'Kaynaklarda sahâbîlerin müslüman oluş zamanı çoğu kez “Resûlullah’ın Dârülerkam’a girmesinden önce” veya “sonra” diye belirtilir; yani bu ev ilk müslümanların tarihlendirilmesinde bir ölçü sayılmıştır.'
], [
  'Because Dar al-Arqam lay within the Kaaba sanctuary, it was suitable for meeting everyone who came for hajj and umra without attracting attention. According to DİA, when Umar accepted Islam the Prophet was in this house and many people had become Muslims there.',
  'In the sources the time a Companion became Muslim is often given as “before” or “after the Prophet entered Dar al-Arqam”; that is, the house served as a yardstick for dating the first Muslims.'
]);
