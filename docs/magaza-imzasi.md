# Play Store imzası

Şu anki APK deneme anahtarıyla (`android-res/debug.keystore`) imzalanır. Bu anahtar depoda herkese açıktır; telefona elle kurmak için yeterlidir, mağaza için kullanılamaz. Mağaza anahtarını **yalnız sen** oluşturup saklamalısın; depoya ekleme, sohbette paylaşma.

1. Bilgisayarında (Java kurulu olmalı) çalıştır ve bir şifre belirle:
   `keytool -genkeypair -v -keystore magaza.jks -alias siyer -keyalg RSA -keysize 4096 -validity 10000`
2. `magaza.jks` dosyasını ve şifreyi iki ayrı güvenli yerde yedekle.
3. Dosyayı metne çevir: `base64 -w0 magaza.jks` (Mac: `base64 -i magaza.jks`).
4. GitHub'da depo → Settings → Secrets and variables → Actions → New repository secret:
   - `MAGAZA_KEYSTORE_BASE64`: 3. adımın çıktısı
   - `MAGAZA_KEYSTORE_SIFRE`: şifre
   - `MAGAZA_ANAHTAR_ADI`: `siyer`
5. "APK derle" iş akışını elle başlat. `play-store-aab` adlı çıktı, Play Console'a yüklenecek imzalı pakettir.

Notlar
- AAB, girişsiz «Play sürümü»dür (`tools/make-play-edition.js`): hesap, eşitleme ve Firebase yoktur. Web ve deneme APK'sı değişmez.
- Deneme APK'sı ile mağaza sürümünün imzası farklıdır: mağaza sürümünü kurmadan önce deneme sürümünü kaldırmak gerekir; Play sürümünde giriş olmadığı için telefondaki ilerleme taşınmaz.
- Mağaza gizlilik adresi ister: https://latif07.github.io/siyer-yolum/gizlilik.html
- Android'de Google ile giriş yalnız deneme APK'sını ilgilendirir (orada yalnız e-posta ile giriş vardır).
