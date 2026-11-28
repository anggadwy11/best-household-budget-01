# Hearthbook — a household budget site that actually adds up

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/anggadwy11/best-household-budget-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/anggadwy11/best-household-budget-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearthbook keeps one household's money — the Hartleys, November 2026 — in
one place, and every figure on every page is computed live from the same
list of transactions. Add a transaction and the dashboard totals, the
budget bars, the charts and the written report all move together; the
numbers can never disagree with each other, because there is only one
set of numbers.

## The pages

- **Dashboard** — money in, money out, what's left of the budget and what
  is genuinely safe to spend (balance minus the bills still due and the
  planned savings move), a six-month income-vs-spending chart, the four
  budgets closest to their limit, and the bills still to leave the account.
- **Budgets** — eight category pots (housing, groceries, utilities,
  transport, eating out, health, kids & school, fun) with spent / left /
  limit and a pace note for each: how much per day is left in the pot.
- **Transactions** — the full November ledger: 30 real movements with
  dates, categories and amounts. Filter by category, search by name, and
  **add, edit and delete really work** — changes are saved in the browser
  and every other page recomputes from them.
- **Bills** — a November 2026 calendar with every bill on its day, plus
  the ordered list with paid / due status. Marking a bill paid updates
  the dashboard's safe-to-spend figure.
- **Goals** — three savings goals (emergency fund, a family trip, a new
  washing machine) with progress, the monthly plan and working
  "add $25 / $50" buttons.
- **Planner** — December planned in advance: the two expected salaries
  allocated to the same eight budgets, the savings move and a buffer,
  with dated commitments and optional extras you can tick to watch the
  buffer shrink.
- **Reports** — the month written up: a Sankey money-flow that traces
  every dollar of income to its category (or to "still unspent"), a
  spending donut, the category table with shares, and three findings
  that each name their number so they can be checked against the ledger.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The site is plain static files under `app/` — no build step, no network
requests, no framework. It works at a desktop width and at a phone's.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`,
unchanged from the kit. Screenshots are real renders of the site's own
pages (`shots.json` lists which view each one shows).

Source is split one job per file under `app/`: `data.js` (the household's
November, held once), `store.js` (state and every derived figure),
`format.js`, `charts.js` (hand-drawn SVG), one `page-*.js` per page, and
`app.js` (the hash router).

---

<sub>Entered on [make.fun](https://make.fun/?ref=qb61njnt&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
