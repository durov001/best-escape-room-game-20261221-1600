// BAGGAGE CLAIM — entrypoint.
//
// Copies game/ and screenshots/ into the output directory and writes the
// canonical dossier.json beside them, so what the judge receives is the
// playable game, its renders, and the dossier that embeds both. The
// output directory itself is never removed (it may be a mount point);
// only its contents are cleared, one entry at a time.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

function fail(message: string): never {
  throw new Error(`BAGGAGE CLAIM entrypoint: ${message}`);
}

// --- sanity: the pieces the dossier is built from ---------------------------
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');

const screenshots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.') && /\.(png|jpe?g)$/i.test(name))
  .sort();
if (screenshots.length < 3 || screenshots.length > 4) {
  fail(`expected 3-4 screenshots, found ${screenshots.length}: ${screenshots.join(', ')}`);
}

// --- clear the output contents, never the directory itself ------------------
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// --- copy the game and its renders ------------------------------------------
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// --- canonical dossier -------------------------------------------------------
const dossier = buildDossier(here, {
  text_max_bytes: 512 * 1024,
  screenshots: { max: 4, max_bytes: 2 * 1024 * 1024 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// --- assert what landed -------------------------------------------------------
for (const rel of ['game/index.html', 'dossier.json', ...screenshots.map((s) => join('screenshots', s))]) {
  const target = join(outDir, rel);
  if (!existsSync(target) || statSync(target).size === 0) fail(`output is missing ${rel}`);
}

console.log(
  `BAGGAGE CLAIM: game/ + ${screenshots.length} screenshots copied to ${outDir}; ` +
    `dossier.json ${dossier.byteLength} bytes.`,
);
