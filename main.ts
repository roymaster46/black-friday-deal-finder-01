// DealSleigh — make.fun entry builder (black-friday-deal-finder-01, v3).
// Copies the static site (app/, screenshots/, vendor/) into
// $MAKEFUN_OUTPUT_DIR and writes a deterministic dossier.json.
// Node 22, standard library only.
//
// SAFETY RULE (learned from the v1 grading failure): the grader runs as
// user 65534 and /output is a mount point that cannot be deleted, so NEVER
// delete the output directory itself. Create it, then delete only the
// entries INSIDE it.
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

// sha256 of vendor/makefun-frontend.ts from the fresh kit — the vendored
// file must match it byte for byte; a mismatch fails the build loudly.
const VENDOR_SHA256 =
  "4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240";
const SITE_NAME = "DealSleigh";
const COMPETITION = "black-friday-deal-finder-01";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, "out"));

// --- Load and validate the dataset -----------------------------------------
// data.js declares `const DEALS = [...]` with unquoted keys, so evaluate it
// in a fresh VM context instead of JSON-parsing it.
const dataPath = join(repoRoot, "app", "data.js");
const deals = runInNewContext(`${readFileSync(dataPath, "utf8")}\nDEALS;`, {});
if (!Array.isArray(deals) || deals.length === 0) {
  throw new Error("data.js must declare a non-empty DEALS array");
}
for (const deal of deals) {
  const label = typeof deal.id === "string" && deal.id ? deal.id : "?";
  if (typeof deal.product !== "string" || !deal.product) {
    throw new Error(`${label}: missing product`);
  }
  if (typeof deal.store !== "string" || !deal.store) {
    throw new Error(`${label}: missing store`);
  }
  if (typeof deal.category !== "string" || !deal.category) {
    throw new Error(`${label}: missing category`);
  }
  if (typeof deal.salePrice !== "number" || typeof deal.usualPrice !== "number") {
    throw new Error(`${label}: salePrice and usualPrice must be numbers`);
  }
  if (deal.salePrice >= deal.usualPrice) {
    throw new Error(
      `${label}: salePrice (${deal.salePrice}) must be < usualPrice (${deal.usualPrice})`,
    );
  }
  if (typeof deal.url !== "string" || !deal.url) {
    throw new Error(`${label}: missing url`);
  }
  if (typeof deal.source !== "string" || !deal.source) {
    throw new Error(`${label}: missing source`);
  }
  if (typeof deal.checkedAt !== "string" || !deal.checkedAt) {
    throw new Error(`${label}: missing checkedAt`);
  }
  if (typeof deal.evidence !== "string" || !deal.evidence) {
    throw new Error(`${label}: missing evidence`);
  }
}

// --- Build the deterministic dossier ---------------------------------------
// No Date.now() / run timestamps anywhere: the only time value is the
// latest checkedAt already present in the data, so two runs are
// byte-identical.
const stores = [...new Set(deals.map((d) => d.store))].sort();
const categories = [...new Set(deals.map((d) => d.category))].sort();
const discounts = deals.map(
  (d) => ((d.usualPrice - d.salePrice) / d.usualPrice) * 100,
);
const round2 = (n) => Math.round(n * 100) / 100;
const latestCheckedAt = deals.map((d) => d.checkedAt).sort().at(-1);
const totalSavingsUsd = round2(
  deals.reduce((sum, d) => sum + (d.usualPrice - d.salePrice), 0),
);
const dossier = {
  site: SITE_NAME,
  competition: COMPETITION,
  latestCheckedAt,
  dealCount: deals.length,
  storeCount: stores.length,
  categoryCount: categories.length,
  totalSavingsUsd,
  stores,
  categories,
  discountRange: {
    minPercent: round2(Math.min(...discounts)),
    maxPercent: round2(Math.max(...discounts)),
  },
  deals,
};

// --- Prepare the output directory ------------------------------------------
// Create it if missing, then remove ONLY its contents — never the
// directory itself (it may be a mount point).
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// --- Copy the site ----------------------------------------------------------
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});
cpSync(join(repoRoot, "vendor"), join(outDir, "vendor"), { recursive: true });

// Verify the vendored frontend matches the fresh kit byte for byte.
const vendorPath = join(outDir, "vendor", "makefun-frontend.ts");
if (!existsSync(vendorPath)) {
  throw new Error("vendor/makefun-frontend.ts missing from output");
}
const vendorHash = createHash("sha256")
  .update(readFileSync(vendorPath))
  .digest("hex");
if (vendorHash !== VENDOR_SHA256) {
  throw new Error(
    `vendor/makefun-frontend.ts sha256 mismatch: got ${vendorHash}, expected ${VENDOR_SHA256}`,
  );
}

// --- Write the dossier ------------------------------------------------------
writeFileSync(
  join(outDir, "dossier.json"),
  `${JSON.stringify(dossier, null, 2)}\n`,
  "utf8",
);

console.log(
  `${SITE_NAME}: ${dossier.dealCount} deals, ${dossier.storeCount} stores, ` +
    `${dossier.categoryCount} categories -> ${outDir}`,
);
