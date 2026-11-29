// Ledger & Lark — the hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file: plain HTML, CSS
// and ES modules a browser opens at app/index.html, with nothing loaded over
// the network. This program hands it in: it copies app/ and screenshots/ to
// the output directory and writes dossier.json there with buildDossier from
// the vendored make.fun library, exactly as the kit prescribes. The vendored
// library stays untouched — the scorer rebuilds the dossier with its own copy
// and compares the two byte for byte, so the caps below mirror the gate's.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, as the kit states them: at most 4 screenshots of 256 KiB
// each, at most 993 files and directories in app/ and 16 MiB of app files,
// and the dossier text capped at 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  app_max_files: 993,
  app_max_bytes: 16_777_216,
};

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier names the file and the cap it breaks; surface that wording
    // and fail the run so a local check catches it before submission.
    console.error(`main.ts: the dossier was refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
