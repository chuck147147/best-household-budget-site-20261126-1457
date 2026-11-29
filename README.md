# Ledger & Lark — a household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/chuck147147/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/chuck147147/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A little clarity, every day. **Ledger & Lark** is a complete household budget
site for one family — the Alvarez household — that runs entirely from static
files in a browser, on a desktop or a phone, with no network request and no
build step.

## What it does

- **Overview** — the month at a glance: income, spending, what's left and the
  savings rate; a spending-by-category donut and a six-month income-vs-spending
  chart (both drawn in code on canvas); every category's budget progress;
  upcoming bills; savings goals; and the five most recent ledger entries.
- **Transactions** — the full ledger for the month with live search, category
  and type filters, per-entry delete, and a CSV export of what you're looking
  at. Add income or expenses from any page.
- **Budgets** — a monthly plan per category with spent / remaining figures, a
  safe-to-spend-per-day number, and editable limits that save on the spot.
- **Goals** — named savings goals with progress, monthly contributions and a
  projected finish month; add funds in $25 / $100 steps, or create a new goal.
- **Insights** — the biggest category, the savings-rate trend, the fastest
  relative change versus last month, a cumulative spending-pace chart against
  an evenly spread budget, a "one small shift" what-if, and the household's
  recurring subscriptions with what's been recorded this month.

Everything is editable and everything persists — state is kept in the
browser's `localStorage` on the device, and a footer button restores the demo
data. The seed ledger covers June–November 2026 with realistic family income
and spending, so every chart and figure is real from the first load.

## Layout

- `app/` — the site: `index.html`, `style.css`, and one ES module per job —
  `data.js` (categories and the seed ledger), `store.js` (persistence),
  `money.js` (the arithmetic), `charts.js` (canvas charts), `views.js`
  (each page's markup), `main.js` (routing and controls).
- `screenshots/` — renders of the site itself, desktop and phone.
- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `app/` and `screenshots/` to the output directory and writes `dossier.json`
  with the vendored library in `vendor/makefun-frontend.ts` (left unchanged).
- `serve.ts` — a small local server for previewing: `node serve.ts`, then
  open http://localhost:8080.

## Running it locally

```sh
node serve.ts            # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

Licensed under the MIT License — see `LICENSE`.
