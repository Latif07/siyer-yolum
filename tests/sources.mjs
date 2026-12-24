// The app's own code that is measured. Lesson content (data*.js, content-en*.js, detay-ek.js, ayet.js,
// kisi.js, sozluk.js, surum.js, siyer-tv.js) is data; js/firebase/ is Google's SDK. Inline scripts of the pages count too.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createInstrumenter } from 'istanbul-lib-instrument';

export const WWW = fileURLToPath(new URL('../www/', import.meta.url));
export const FILES = ['js/app.js', 'js/bulut.js', 'js/cizim.js', 'js/cizim-cocuk.js', 'js/firebase-config.js', 'sw.js'];
const PAGES = ['index.html', 'hesap-sil.html'];
const SCRIPT = /(<script(?: type="module")?>)([\s\S]*?)(<\/script>)/g;
const isModule = (name, code) => /^(import|export|await) /m.test(code) || name.endsWith('bulut.js');

export function instrument(code, name) {
  const ins = createInstrumenter({ esModules: isModule(name, code), coverageGlobalScope: 'globalThis', coverageGlobalScopeFunc: false });
  return { code: ins.instrumentSync(code, WWW + name), coverage: ins.lastFileCoverage() };
}
/** A file of www/ as the test server sends it. */
export function served(name) {
  const text = readFileSync(WWW + name, 'utf8');
  if (FILES.includes(name)) return instrument(text, name).code;
  if (!PAGES.includes(name)) return null;
  let n = 0;
  return text.replace(SCRIPT, (all, open, code, close) => open + instrument(code, `${name}.inline${++n}.js`).code + close);
}
/** Every measured script with nothing executed, so that code no test loads counts as uncovered. */
export function baseline() {
  const all = FILES.map((f) => instrument(readFileSync(WWW + f, 'utf8'), f).coverage);
  for (const page of PAGES) {
    let n = 0;
    for (const [, , code] of readFileSync(WWW + page, 'utf8').matchAll(SCRIPT)) all.push(instrument(code, `${page}.inline${++n}.js`).coverage);
  }
  return all;
}
