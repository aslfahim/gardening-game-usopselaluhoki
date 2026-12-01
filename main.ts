// main.ts — Wildwood Allotment entry program (Node 22, standard library only).
// Hands the game in: copies this repo's game/ and screenshots/ into the output
// directory and writes /output/dossier.json with the kit's buildDossier.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never removed (the grader mounts it); only the
// entries inside game/, screenshots/ and dossier.json are refreshed, so two
// runs over the same directory still write identical bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear only the entries inside a directory, never the directory itself.
// (Deleting the mounted output directory itself broke grading in past runs.)
function clearInside(dir: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

mkdirSync(out, { recursive: true });
const gameOut = join(out, 'game');
const shotsOut = join(out, 'screenshots');
mkdirSync(gameOut, { recursive: true });
mkdirSync(shotsOut, { recursive: true });
clearInside(gameOut);
clearInside(shotsOut);
cpSync(join(here, 'game'), gameOut, { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), shotsOut, { recursive: true });
}

// The scorer's caps: text capped at 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
