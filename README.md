[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Black Friday](https://img.shields.io/badge/Black_Friday-2026-000000)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Deals](https://img.shields.io/badge/deals-137-blue)](https://github.com/roymaster46/black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

# DealSleigh

**[DealSleigh](https://make.fun/bounty/black-friday-deal-finder-01)** is a fast, no-network static Black Friday deal finder: 137 real deals from 27 stores in 22 categories, discounts 20.0%–67.6%, total savings $40,705.10. Every price was read live from a store page or a named roundup on 27 November 2026 and checked against the store's usual price — then the top deals were re-verified against the stores' own pages on 28 November 2026. Search by name, filter by store, category, or discount, sort by deal score, savings, discount, or price, and open any deal to see why it is really a deal.

## How the prices were checked

- Every price was read live from a store page or a roundup that names the store on Nov 27, 2026, and checked against the store's usual price.
- The top 6 deals were re-checked on the stores' own pages on Nov 28, 2026: Lenox Butterfly Meadow (Macy's $209.99, was $648.00), Beats Studio Pro (Walmart $99, was $299), Beats Solo4 (Walmart $69, was $199.99), Goaliath 60" hoop (Dick's $774.98, was $1,999.99), Fire TV Stick 4K (Amazon $19.99, was $59.99), Insignia 18 cu ft fridge (Best Buy $299.99, comp. value $749.99).
- Where the manufacturer's MSRP is publicly listed below the store's previous price, the cut is scored against the MSRP: KitchenAid 6-Qt Dutch Oven (Macy's showed $333.99, KitchenAid's MSRP is $199.99 — scored as 50% off) and JBL Tune 770NC (BJ's ad showed $220, JBL's list is $129.95 — scored as 23% off).
- Deals were dropped for inflated list prices, member-only or promo-code prices, sub-$10 items, and cuts under 20% off. Every one of the top 25 deals carries a named evidence line on its detail page.
- Each deal lists its store, category, sale price, usual price, a source, and the time it was checked.

## Deal score

Each deal gets a score out of roughly 100 and a verdict:

- score = discount % + savings bonus ($0–$10: 0, $60–$99: 3, $100–$149: 5, $150–$249: 7, $250–$399: 9, $400+: 10) + 3 if the deal is flagged "All-time low" by a price-history check
- GREAT: 50% off or more (49 deals) — GOOD: 35% off or more (48) — OK: 20% off or more (40)
- Sort the list by deal score, savings, discount, or price, or filter to GREAT deals only.

## Features

- Search by name, store, or category; filter by store, category, minimum discount, and GREAT deals only.
- Detail view for every deal: why it's really a deal, the price pair, the evidence, the source, and the same item at other stores when it appears twice.
- Works fully offline: the site runs from static files with no network request at all.
- Deterministic: running the generator twice produces a byte-identical dossier.

## How to run

```bash
node main.ts /output
```

This reads the deal data, validates it, and writes the static site plus `dossier.json` to the output directory. The generator validates every deal (prices, evidence, duplicates) and exits non-zero if anything is invalid. Serve the output directory with any static file server, for example:

```bash
npx serve /output
```

Then open the site in a browser.

## Files

- `main.ts` — the generator: reads the deal data, validates it, writes the static site and `dossier.json`.
- `app/data.js` — the deal data (137 deals).
- `app/main.js`, `app/views.js` — the site logic and rendering.
- `app/index.html`, `app/style.css` — the page and its styles.
- `screenshots/` — screenshots of the site.
- `dossier.json` — the generated machine-readable summary (written to the output directory).

## License

MIT
