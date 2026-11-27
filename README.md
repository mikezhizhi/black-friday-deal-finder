# Deal Scout — Real Black Friday 2026 Deals

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/mikezhizhi/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/mikezhizhi/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

**Deal Scout** is a static deal finder for Black Friday 2026: 40 real deals,
each price-checked on 27 November 2026 at its store, with a verdict on
whether it is really a deal (new low, strong price, or routine sale).

## What it does

- **40 verified deals** across TVs, audio, laptops, gaming, toys, kitchen,
  home, beauty and smart home — every card shows the product, store, sale
  price, usual price, discount, the source that reported the price, and the
  date it was checked.
- **Search and filters** by keyword, category, store and minimum discount,
  with sorting by biggest % off, most money saved, price, or name.
- **Biggest drops leaderboard**: the top 10 deals by discount percentage.
- **Deal detail pages** with the full price facts and the evidence behind the
  verdict, plus related deals in the same category.
- **Works on desktop and phone**, from plain static files — no build step,
  no network request, no tracking.

## How deals were checked

Every price was read on 27 November 2026 from the store named on the card,
or from a deals roundup that names that store (each card cites its source).
“Was” is the store’s list price; where a roundup measured against a price
history instead, the card says so. Store links go to the store’s own search
page for that exact product.

## Run it locally

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Or open `app/index.html` through any static file server. The entry program
is `main.ts` (Node 22, standard library only); it copies `app/` and
`screenshots/` to `/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

Built for the [Black Friday deal finder competition](https://make.fun/c/black-friday-deal-finder-01)
on make.fun. License: MIT.
