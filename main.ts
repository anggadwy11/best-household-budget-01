// Hearthbook — hand-in program (Node 22, standard library only).
//
// The site itself is the plain static files under app/: a browser opens
// app/index.html and everything runs from there, with no build step and no
// network. This program's only job is the hand-in: copy app/ and
// screenshots/ into the output directory and write dossier.json with the
// vendored make.fun library, exactly as the kit's starter does. The scorer
// rebuilds the dossier with its own copy of that library and compares the
// two byte for byte, so vendor/makefun-frontend.ts is left untouched.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR names the output directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(outputDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

// The caps below are the gate's own (see the competition's RULES.txt): at
// most 4 screenshots of at most 256 KiB each, at most 993 files and 16 MiB
// under app/, and the dossier text capped at 160 KiB. Passing them here
// means buildDossier refuses anything the scorer would refuse anyway.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
