# DealSleigh — Black Friday Deal Finder

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/roymaster46/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A fast, honest Black Friday deal finder. Every deal is a real product at a
named store, with its sale price, its usual price, its discount, a link to
the store, and the time its price was checked — plus a plain verdict on
whether it is really a deal or just a routine sale.

Built for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01)
"Build the best real Black Friday deal finder".

## What it does

- **Search + filters that work** — search by product or store, filter by
  category, store, and minimum discount.
- **Sorts that surface the best first** — by deal score, biggest discount,
  lowest price, or biggest dollar savings.
- **An honest verdict on every deal** — GREAT DEAL, GOOD DEAL, OK DEAL, or
  MILD, from how deep the discount really is, so a 10%-off "sale" never
  passes as a bargain.
- **Same product, compared across stores** — when a product is on sale at
  more than one store, the detail page shows the other prices side by side.
- **A detail page per deal** — hash routes (`#/deal/d01`), with the check
  time, the source that confirmed the price, and the store link.
- **Checked prices, shown as checked** — each deal carries `checkedAt`
  (when the price was read) and `verifiedAt` (where it was read: the store
  page or a deals source that names the store).

## How the prices were checked

All prices were read on 27 November 2026 from the named store's own Black
Friday pages or from deals sources that name the store (Best Buy, Amazon,
Walmart, Costco, Target, Home Depot, Kohl's, Macy's, Newegg). Sale prices
can change — tap the store link to confirm before you buy.

## Run it

No build step, no network requests at runtime, no framework. Static files
only:

```sh
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

## Layout

```
app/
  index.html   page shell: header, filter bar, results, footer
  style.css    all of the site's own styling (no external fonts or images)
  data.js      the deals: const DEALS = [...] (price, store, check time, source)
  main.js      state, filtering, sorting, routing, deal score + verdict
  views.js     renders the list and the detail page as HTML strings
main.ts        hand-in program: copies app/ + screenshots/ to $MAKEFUN_OUTPUT_DIR
               and writes /output/dossier.json (see vendor/makefun-frontend.ts)
screenshots/  renders of this site, taken with Playwright
```

## License

MIT — see [LICENSE](LICENSE).
