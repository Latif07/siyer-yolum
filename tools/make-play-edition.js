// Google Play edition: no sign-in, no account, no cloud sync, no Firebase. Turns a COPY of www/ into that edition:
//   node tools/make-play-edition.js <copy of www>
// Used only by the AAB build (.github/workflows/apk.yml); the web version and the trial APK keep www/ as it is.
// Every replacement must match, so a changed source fails the build instead of shipping sign-in by mistake.
const fs = require('fs'), path = require('path');

function swap(dir, file, from, to) {
  const f = path.join(dir, file), text = fs.readFileSync(f, 'utf8'), next = text.replace(from, () => to);
  if (next === text) throw new Error(`${file}: not found: ${from}`);
  fs.writeFileSync(f, next);
}

function makePlayEdition(dir) {
  if (path.resolve(dir) === path.resolve(__dirname, '../www')) throw new Error('refusing to change the source www/; pass a copy');
  // 1. The switch app.js reads. It replaces the Firebase loader.
  swap(dir, 'index.html', /<script>(?:(?!<\/script>)[\s\S])*window\.bulutYukle = [\s\S]*?<\/script>/, "<script>window.EDITION = 'play';</script>");
  // 2. No Firebase code, config or web account page in the package (sw.js is for the web only and lists them).
  for (const f of ['js/bulut.js', 'js/firebase-config.js', 'js/firebase', 'hesap-sil.html', 'sw.js']) {
    if (!fs.existsSync(path.join(dir, f))) throw new Error('missing: ' + f);
    fs.rmSync(path.join(dir, f), { recursive: true });
  }
  // 3. The privacy text shown inside the app must not describe accounts.
  const p = (from, to) => swap(dir, 'gizlilik.html', from, to);
  p('Siyer Yolum hesap açmadan kullanılabilir.', 'Siyer Yolum’da hesap ve giriş yoktur.');
  p('<h2>Giriş yapmadan</h2>', '<h2>Bilgilerin nerede durur</h2>');
  p(/<h2>Giriş yaparsan<\/h2>[\s\S]*?(?=<h2>Çocuklar<\/h2>)/, '');
  p(/<p>Çocuk modunda giriş ve ayarlar,[\s\S]*?<\/p>/, '<p>Çocuk modunda ayarlar, basit bir işlem sorusunun arkasındadır. Çocuğun gerçek adı, yaşı, fotoğrafı veya konumu istenmez. Çocuk profili açarsan yazdığın takma ad ve o çocuğun ilerlemesi yalnız kendi telefonunda durur.</p>');
  p('Seerah Path can be used without an account.', 'Seerah Path has no accounts and no sign-in.');
  p('<h2>Without signing in</h2>', '<h2>Where your data is kept</h2>');
  p(/<h2>If you sign in<\/h2>[\s\S]*?(?=<h2>Children<\/h2>)/, '');
  p(/<p>In kids mode, sign-in and settings[\s\S]*?<\/p>/, '<p>In kids mode, settings are behind a simple sum. We do not ask for a child’s real name, age, photo or location. If you add a child profile, the nickname and that child’s progress stay only on your own phone.</p>');
}

module.exports = { makePlayEdition };
if (require.main === module) {
  if (!process.argv[2]) throw new Error('usage: node tools/make-play-edition.js <copy of www>');
  makePlayEdition(process.argv[2]);
  console.log('Play edition written to ' + process.argv[2]);
}
