# DealSleigh — Black Friday Deal Finder 2026

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealSleigh is a static Black Friday deal finder: **161 verified deals from 28 stores across 25 categories**, with discounts from 7.2% to 78.6%. Every price was read from a store page or a deal roundup naming the store on 27 November 2026. Prices can change — always check the store link before you buy.

## Features

- **Search** products and stores, and filter by category, store, minimum discount, and verdict.
- **"Great deals only"** toggle plus a per-verdict filter (Great / Good / OK / Mild).
- **Deal score (0–100)** and **verdict** on every card, so you can tell a real deal from a fake markdown at a glance.
- **All-time low badges** on cards and detail pages when a source reports the price as an all-time low or lowest price; the detail page shows a **"Why it's really a deal"** line with the price-history evidence.
- **"Also at other stores"**: when the same product is sold by more than one store, the detail page shows the other stores' prices side by side.
- **Sort** by deal score, biggest discount, biggest savings ($), or price.
- **Detail page per deal** via hash route (`#/deal/d001`) with the store, category, score, verdict, check date, source, and a link to the store.
- **Header statistics**: deal count, store count, and the check date (27 Nov 2026).
- **Empty state** when a search or filter matches nothing; a bad hash returns to the deal list.
- **Fully static**: no network requests at runtime, no fonts, no CDN, no images. The only links that leave the page are the per-deal store links.

## How a deal is scored

Deal score (0–100) = discount %, capped at 80, **+10** when the price is an all-time low, **+10** when you save $100 or more.

Verdict:

- **GREAT DEAL** — 50% off or more, or an all-time low at 35% off or more
- **GOOD DEAL** — 35% off or more
- **OK DEAL** — 20% off or more
- **MILD** — under 20% off

## How prices were checked

All prices were read on 27 November 2026 from store pages (Best Buy, Costco, HP, Samsung, Walmart, and others) or from deal roundups that name the store and the price (9to5Mac, 9to5Toys, DealNews, Popular Science, and others). Each deal records its `source` and `checkedAt` timestamp. Where no price-history source was found, the deal honestly says `evidence: "no history found"` instead of inventing a claim.

Deals were dropped when the price had changed and could not be re-verified, when the price was member-only, or when the product and store duplicated another deal (the most recently checked price wins).

## Run it locally

```sh
cd app
python3 -m http.server 8000
```

Then open http://localhost:8000 — no build step, no network needed.

## Build the submission output

```sh
MAKEFUN_OUTPUT_DIR=out npx tsx main.ts
```

`main.ts` (Node 22, standard library only) creates the output directory, clears only its contents, copies `app/` and `screenshots/` into it, and writes a deterministic `dossier.json` with the site name, deal/store/category counts, discount range, store and category lists, and the full deal array. Two runs produce byte-identical output.

## File layout

```
main.ts            build script (copies app/ + screenshots/, writes dossier.json)
app/
  index.html       page shell: header, filters, results, footer
  style.css        all styling (pine green + cranberry + gold)
  data.js          the 161 verified deals
  main.js          state, filtering, sorting, routing, deal score + verdict
  views.js         list and detail rendering
screenshots/      1-deals.jpg, 2-deal.jpg, 3-deal-phone.jpg, 4-filter.jpg
shots.json         screenshot manifest
vendor/            makefun-frontend.ts (from the competition kit, unmodified)
```

## License

MIT
