import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Deal {
  id: string;
  product: string;
  store: string;
  category: string;
  salePrice: number;
  usualPrice: number;
  url: string;
  source: string;
  checkedAt: string;
  evidence: string;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

// Create the output directory first. It may be a mount point (the grader
// runs as user 65534 and /output cannot be removed), so never delete the
// directory itself — only its contents.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

function copyDir(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir).sort()) {
    const srcPath = join(srcDir, entry);
    const destPath = join(destDir, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

copyDir("app", join(outDir, "app"));
copyDir("screenshots", join(outDir, "screenshots"));

// app/data.js declares `const DEALS = [...]` with unquoted keys, so evaluate
// it in a fresh function scope instead of JSON-parsing it.
const dataSrc = readFileSync(join("app", "data.js"), "utf8");
const deals = new Function(dataSrc + "\nreturn DEALS;")() as Deal[];

// Refuse to ship a broken dataset: every deal must be a real discount.
if (!deals.length) throw new Error("data.js contains no deals");
for (const deal of deals) {
  if (!(deal.salePrice < deal.usualPrice)) {
    throw new Error("deal " + deal.id + " is not a discount: sale " + deal.salePrice + " vs usual " + deal.usualPrice);
  }
  if (!deal.url || !deal.source || !deal.checkedAt) {
    throw new Error("deal " + deal.id + " is missing url, source, or checkedAt");
  }
}

const stores = Array.from(new Set(deals.map((d) => d.store))).sort();
const categories = Array.from(new Set(deals.map((d) => d.category))).sort();
const discounts = deals.map((d) => ((d.usualPrice - d.salePrice) / d.usualPrice) * 100);
const checkedAts = deals.map((d) => d.checkedAt).sort();

const dossier = {
  site: "DealSleigh",
  description: "Black Friday deal finder: verified sale prices from 28 stores, checked 27 Nov 2026.",
  dealCount: deals.length,
  storeCount: stores.length,
  categoryCount: categories.length,
  discountRange: {
    minPercent: Math.round(Math.min(...discounts) * 10) / 10,
    maxPercent: Math.round(Math.max(...discounts) * 10) / 10,
  },
  latestCheckedAt: checkedAts[checkedAts.length - 1],
  stores,
  categories,
  deals,
};

writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log("DealSleigh build done: " + deals.length + " deals, " + stores.length + " stores, " + categories.length + " categories -> " + outDir);
