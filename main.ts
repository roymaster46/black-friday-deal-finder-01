// main.ts — hand the Black Friday deal finder in: copy app/ and screenshots/
// from this repository to $MAKEFUN_OUTPUT_DIR (default /output) and write
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Node 22, standard library only. No network, no build step.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The bounty's gate caps (competition.yaml, "The gate"): the dossier text is
// capped at 163,840 UTF-8 bytes; screenshots 3–4, each at most 256 KiB; app/
// at most 993 files and directories, 16 MiB in all, every path at most 1,000
// UTF-8 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// --- validate the source tree ------------------------------------------------
const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');
const indexHtml = join(appDir, 'index.html');
if (!existsSync(appDir) || !statSync(appDir).isDirectory()) fail(`no app/ directory at ${appDir}`);
if (!existsSync(indexHtml) || !statSync(indexHtml).isFile()) fail(`no app/index.html at ${indexHtml}`);
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail(`no screenshots/ directory at ${shotsDir}`);
const shots = readdirSync(shotsDir).filter(
  (name) => !name.startsWith('.') && statSync(join(shotsDir, name)).isFile(),
);
if (shots.length < 3 || shots.length > 4) fail(`screenshots/: ${shots.length} images, need 3 or 4`);

// --- prepare the output directory --------------------------------------------
// The grader runs as an unprivileged user with /output a mount point whose
// parent is read-only, so the directory itself must NOT be removed — only its
// contents are cleared. Removing /output itself fails with EACCES (exit 1).
mkdirSync(outDir, { recursive: true });
let cleaned = 0;
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
  cleaned += 1;
}
console.log(`Cleaned ${cleaned} ${cleaned === 1 ? 'entry' : 'entries'} from ${outDir}`);

// --- copy the site and its screenshots ---------------------------------------
cpSync(appDir, join(outDir, 'app'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// --- build and write the dossier ----------------------------------------------
const dossier = buildDossier(outDir, CAPS);
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// --- read-back verification ----------------------------------------------------
const back = readFileSync(dossierPath);
if (!back.equals(dossier)) fail('dossier.json read-back differs from what was written');
const sha = createHash('sha256').update(back).digest('hex');
console.log(`Wrote ${dossierPath} (${back.length} bytes, sha256 ${sha})`);
