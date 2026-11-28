[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealSleigh — Real Black Friday deals, checked twice

A static Black Friday / Cyber Monday deal finder: **126 deals from 25
stores in 22 categories**, discounts **20.0–67.6%**, total savings
**$35,108.10**. Every deal is a real listing with a real cut — no
inflated list prices, no member-only prices, no promo-code prices.

## What you get

- **Search** by product name, plus filters for category, store, and
  minimum discount, and sorting by deal score, price, or discount.
- **Deal score + verdict on every card.** GREAT means a cut of 50% or
  more (or an all-time low at 35%+); GOOD 35%+; OK 20%+. There are no
  MILD deals in this catalog — anything under 20% off was dropped.
- **Detail page for every deal** (`#/deal/<id>`) with the "Why it's
  really a deal" evidence line: a named source and what it confirmed.
  The top 25 deals all carry named evidence.
- **"Also at other stores"** on detail pages: the same product at
  another store, when one exists, so you can see the cheaper price.
- **"All-time low" badge** on deals whose evidence says so.
- **First screen is the catalog:** title, search, one filter row, then
  deal cards — 6 full cards above the fold on desktop, no stats header,
  no verdict filter, no toggle hiding anything.

## How prices were checked

- Every price was read live from a store page or a roundup that names
  the store on **27 Nov 2026**, and checked against the store's usual
  price. Prices can move — always check the store link before buying.
- The top 6 deals were re-verified on **28 Nov 2026** against the
  stores' own pages (Macy's, Walmart, Dick's Sporting Goods, Best Buy,
  Amazon).
- **MSRP rule:** where the manufacturer's MSRP is publicly listed below
  the store's previous price, the cut is scored against the MSRP.
- **Maker-store rule (v6):** deals sold only on the maker's own store,
  where the discount rests only on the maker's own strikethrough price
  and no third-party list exists to check it against, are not listed.
  That removed the HP and Lenovo store deals: their "MSRP" / "Est
  Value" strikethroughs are documented inflated reference prices, and
  their configurations are maker-store exclusives with no third-party
  list price.
- **Dropped:** inflated list prices, maker-store-only listings with no
  third-party list, member-only or promo-code prices, sub-$10 items,
  and cuts under 20% off.

## Deal score

`score = round(discountPct + savingsBonus + (all-time low ? 3 : 0))`,
where `savingsBonus` is 0 under $60 saved, 3 under $100, 5 under
$150, 7 under $250, 9 under $400, and 10 at $400 or more. Verdicts:
GREAT 50%+ (or all-time low at 35%+), GOOD 35%+, OK 20%+, MILD
under 20%. Default sort is highest score first. This catalog: GREAT
45 / GOOD 42 / OK 39 / MILD 0.

## Run it

No build step, no network at runtime. Serve the built output:

```sh
python3 -m http.server 8123 --directory out
```

Then open http://127.0.0.1:8123/. The site is pure static files
(HTML + CSS + JS, no fonts, no CDN, no images except the screenshots).

## File layout

- `main.ts` — build script (Node 22, stdlib only): copies `app/` and
  `screenshots/` into the output directory and writes a deterministic
  `dossier.json`. Default output directory is `/output`.
- `app/data.js` — the 126 verified deals.
- `app/index.html`, `app/style.css`, `app/main.js`, `app/views.js` —
  the site itself.
- `screenshots/` — the four screenshots (list, detail, phone, filter).
- `shots.json` — screenshot manifest.
- `vendor/makefun-frontend.ts` — kit vendor file, unchanged.

## License

MIT.
