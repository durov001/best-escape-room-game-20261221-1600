// STILL WARM — entrypoint (only warmth has colour).
// Copies game/ and screenshots/ to the output directory and writes the
// canonical dossier.json beside them. The output directory itself is
// never removed (it may be a mount point); only its contents clear.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

function fail(message: string): never {
  throw new Error(`STILL WARM entrypoint: ${message}`);
}

if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');

const screenshots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.') && /\.(png|jpe?g)$/i.test(name))
  .sort();
if (screenshots.length < 3 || screenshots.length > 4) {
  fail(`expected 3-4 screenshots, found ${screenshots.length}`);
}

mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(here, {
  text_max_bytes: 512 * 1024,
  screenshots: { max: 4, max_bytes: 2 * 1024 * 1024 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

for (const rel of ['game/index.html', 'dossier.json', ...screenshots.map((s) => join('screenshots', s))]) {
  const target = join(outDir, rel);
  if (!existsSync(target) || statSync(target).size === 0) fail(`output is missing ${rel}`);
}

console.log(`STILL WARM: game/ + ${screenshots.length} screenshots to ${outDir}; dossier.json ${dossier.byteLength} bytes.`);
