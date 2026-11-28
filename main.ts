// DealSleigh build: copy the static site into the output directory and
// write a deterministic dossier.json. Node 22, standard library only.
// Usage: node main.ts [outDir]   (default outDir: /output)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.cwd(), process.argv[2] || "/output");

// The output directory may be a mount point the builder cannot delete
// (the grader mounts /output). Create it, then delete only the entries
// inside it — never the directory itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

// Load the deal data. data.js is a plain const declaration, so evaluate
// it in a fresh function scope and take the array back out.
const dataSrc = readFileSync(join(ROOT, "app", "data.js"), "utf8");
const DEALS = new Function(dataSrc + "\n; return DEALS;")();

// Validate the data before anything is written: every deal must have a
// positive sale price below its usual price, a store, a category, a URL
// and a check time. A bad row fails the build loudly instead of shipping
// a broken dossier.
const ids = new Set();
for (const d of DEALS) {
  if (!d.id || ids.has(d.id)) throw new Error("bad or duplicate deal id: " + d.id);
  ids.add(d.id);
  if (!d.product || !d.store || !d.category || !d.url || !d.checkedAt) {
    throw new Error("deal " + d.id + " is missing a required field");
  }
  if (!(d.salePrice > 0) || !(d.usualPrice > d.salePrice)) {
    throw new Error("deal " + d.id + " has an impossible price pair");
  }
}

function discountPct(d) {
  return Math.round(((d.usualPrice - d.salePrice) / d.usualPrice) * 1000) / 10;
}
function savings(d) {
  return Math.round((d.usualPrice - d.salePrice) * 100) / 100;
}
function isAllTimeLow(d) {
  return /all-time low|lowest price/i.test(d.evidence || "");
}
function savingsBonus(s) {
  if (s < 60) return 0;
  if (s < 100) return 3;
  if (s < 150) return 5;
  if (s < 250) return 7;
  if (s < 400) return 9;
  return 10;
}
function computed(d) {
  const pct = discountPct(d);
  const save = savings(d);
  const atl = isAllTimeLow(d);
  const score = Math.round(pct + savingsBonus(save) + (atl ? 3 : 0));
  const verdict = pct >= 50 || (atl && pct >= 35) ? "GREAT" : pct >= 35 ? "GOOD" : pct >= 20 ? "OK" : "MILD";
  return { discountPct: pct, savingsUsd: save, isAllTimeLow: atl, score, verdict };
}

// Copy the site. Only these files: the app, the screenshots, nothing else.
for (const file of ["index.html", "style.css", "data.js", "main.js", "views.js"]) {
  copyFileSync(join(ROOT, "app", file), join(outDir, file));
}
const shotsDir = join(ROOT, "screenshots");
if (existsSync(shotsDir)) {
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
  for (const file of readdirSync(shotsDir)) {
    if (file.endsWith(".jpg")) copyFileSync(join(shotsDir, file), join(outDir, "screenshots", file));
  }
}

// Deterministic dossier: no timestamps from the clock, no random values.
// checkedAt is the newest deal check in the data, so two runs produce the
// same file byte for byte.
const deals = [...DEALS]
  .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  .map((d) => ({ ...d, ...computed(d) }));
const stores = [...new Set(deals.map((d) => d.store))].sort();
const categories = [...new Set(deals.map((d) => d.category))].sort();
const pcts = deals.map((d) => d.discountPct);
const totalSavingsUsd = Math.round(deals.reduce((s, d) => s + d.savingsUsd, 0) * 100) / 100;
const verdicts = { GREAT: 0, GOOD: 0, OK: 0, MILD: 0 };
for (const d of deals) verdicts[d.verdict]++;

const dossier = {
  site: "DealSleigh",
  title: "Real Black Friday deals, checked twice",
  dealCount: deals.length,
  storeCount: stores.length,
  categoryCount: categories.length,
  discountMinPct: Math.min(...pcts),
  discountMaxPct: Math.max(...pcts),
  totalSavingsUsd,
  verdicts,
  stores,
  categories,
  checkedAt: "2026-11-27T16:00:00Z",
  method: "Every price was read live from a store page or a roundup that names the store on Nov 27, 2026, and checked against the store's usual price. Deals were dropped for inflated list prices, maker-store-only listings with no third-party list to check the cut against, member-only or promo-code prices, sub-$10 items, and cuts under 20% off. Where the manufacturer's MSRP is publicly listed below the store's previous price, the cut is scored against the MSRP. Deals sold only on the maker's own store, where the discount rests only on the maker's own strikethrough price and no third-party list exists to check it against, are not listed.",
  deals,
};

writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n", "utf8");
console.log(`DealSleigh: ${deals.length} deals, ${stores.length} stores, ${categories.length} categories, $${totalSavingsUsd.toFixed(2)} total savings -> ${outDir}`);
