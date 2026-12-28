// All tests in one go: the scripts in tools/test (smoke, sync, offline), then the tests here, then line coverage
// of the app's own code (see sources.mjs). Fails when anything fails or under MIN percent.
// tools/test/hesap-sil.js needs a Firebase emulator and Kur'an Yolum's rules, so it is not part of this run.
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { delimiter, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import libCoverage from 'istanbul-lib-coverage';
import libReport from 'istanbul-lib-report';
import reports from 'istanbul-reports';
import { baseline, WWW } from './sources.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = join(HERE, '..'), OUT = join(HERE, 'coverage');
const MIN = 90;
rmSync(OUT, { recursive: true, force: true });
const env = { ...process.env, NODE_PATH: [join(HERE, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(delimiter) };
const node = (args) => { if (spawnSync(process.execPath, args, { stdio: 'inherit', cwd: ROOT, env }).status !== 0) process.exit(1); };
for (const script of ['smoke', 'esitleme', 'cevrimdisi', 'play']) node([`tools/test/${script}.js`]);
node(['--test', '--test-reporter=spec', ...readdirSync(HERE).filter((f) => f.endsWith('.test.mjs')).map((f) => join(HERE, f))]);

const map = libCoverage.createCoverageMap({}), empty = {};
for (const file of baseline()) { empty[file.path] = file; map.addFileCoverage(structuredClone(empty[file.path])); }
for (const f of readdirSync(join(OUT, 'raw'))) {
  const data = JSON.parse(readFileSync(join(OUT, 'raw', f), 'utf8'));
  // pages that were left sent counters only; put them back on the source maps
  for (const [file, c] of Object.entries(data)) if (!c.path) data[file] = { ...structuredClone(empty[file]), ...c };
  map.merge(data);
}
const context = libReport.createContext({ dir: join(OUT, 'report'), coverageMap: map });
reports.create('text').execute(context);
reports.create('html').execute(context);
const { pct } = map.getCoverageSummary().lines;
console.log(`\nLine coverage: ${pct}% (minimum ${MIN}%)`);
if (process.env.UNCOVERED) for (const f of map.files()) console.log(relative(WWW, f), map.fileCoverageFor(f).getUncoveredLines().join(','));
if (!(pct >= MIN)) process.exit(1);
