// DealSleigh — main.ts
// Hand-in program: copies app/ and screenshots/ from this repository into
// the output directory and writes /output/dossier.json with buildDossier
// from vendor/makefun-frontend.ts. Node 22 standard library only.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

function fail(message: string): never {
  throw new Error("main.ts: " + message);
}

// Refuse to hand in a half-built entry: both inputs must exist first.
for (const name of ["app", "screenshots"]) {
  const dir = join(repoRoot, name);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) fail("missing directory: " + dir);
}
if (!existsSync(join(repoRoot, "app", "index.html"))) fail("missing app/index.html");
const shots = readdirSync(join(repoRoot, "screenshots")).filter((f) => !f.startsWith("."));
if (shots.length < 3 || shots.length > 4) fail("expected 3 or 4 screenshots, found " + shots.length);

// Start from a clean output directory so stale files can never leak in.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// Copy the site and its screenshots, then build the dossier from the copy.
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

// Read the dossier back and check it is exactly what buildDossier wrote:
// the hand-in is only valid if the file on disk matches byte for byte.
const written = readFileSync(join(outDir, "dossier.json"));
if (!written.equals(dossier)) fail("dossier.json read-back mismatch");
if (!existsSync(join(outDir, "app", "index.html"))) fail("app/index.html missing after copy");
if (!existsSync(join(outDir, "screenshots", shots[0]))) fail("screenshot missing after copy: " + shots[0]);

console.log("Wrote " + join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
