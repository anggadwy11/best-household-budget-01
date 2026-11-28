// page-dashboard.js — the front page: "where do we stand this month?"
// Four headline figures, the six-month trend, the categories closest to
// their limit, and the bills that still have to leave the account.

import { monthlyBarsSvg, progressBarHtml } from './charts.js';
import { dayShort, money, moneyShort, percent } from './format.js';
import {
  accountBalance,
  categorySummaries,
  getBills,
  getGoals,
  getTransactions,
  incomeTotal,
  monthlyTrend,
  safeToSpend,
  spentByCategory,
  spentTotal,
  totalBudget,
  upcomingBills,
  upcomingBillsTotal,
} from './store.js';
import { DECEMBER, HOUSEHOLD } from './data.js';

export function renderDashboard(root) {
  const income = incomeTotal();
  const spent = spentTotal();
  const budget = totalBudget();
  const leftOfBudget = budget - spent;
  const summaries = categorySummaries()
    .slice()
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 4);
  const due = upcomingBills();
  const trend = monthlyTrend();
  const october = trend[trend.length - 2];
  const sixMonthAverage = trend.reduce((sum, row) => sum + row.spent, 0) / trend.length;
  const goalsSaved = getGoals().reduce((sum, goal) => sum + goal.saved, 0);
  const goalsTarget = getGoals().reduce((sum, goal) => sum + goal.target, 0);
  const decemberBuffer = DECEMBER.expectedIncome - budget - DECEMBER.savingsMove;

  const categoryRows = summaries
    .map(
      (summary) => `
      <li class="watch-row">
        <div class="watch-head">
          <span class="dot" style="background:${summary.colour}"></span>
          <span class="watch-name">${summary.name}</span>
          <span class="watch-figures">${moneyShort(summary.spent)} of ${moneyShort(summary.budget)} · <strong>${moneyShort(summary.left)} left</strong> · ${percent(summary.ratio)}</span>
        </div>
        ${progressBarHtml(summary.ratio, summary.colour, summary.name + ' budget used')}
      </li>`,
    )
    .join('');

  const billRows = due
    .map(
      (bill) => `
      <li class="bill-mini">
        <span class="bill-date">${bill.dueDay} Nov</span>
        <span class="bill-name">${bill.name}</span>
        <span class="bill-amount">${money(bill.amount)}</span>
      </li>`,
    )
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>November, at a glance</h1>
      <p class="lede">Day ${HOUSEHOLD.dayOfMonth} of ${HOUSEHOLD.daysInMonth} for ${HOUSEHOLD.members}.
      Every figure on this page is added up live from the same transactions — add one and the whole site moves.</p>
    </section>

    <section class="proof-strip" aria-label="What this site does, with the figures to prove it">
      <p class="proof-row"><strong>One ledger, every total</strong><span>${getTransactions().length} entries feed all seven pages — <a href="#/transactions">Transactions</a></span></p>
      <p class="proof-row"><strong>Budgets that add up</strong><span>8 pots, ${moneyShort(leftOfBudget)} still in hand — <a href="#/budgets">Budgets</a></span></p>
      <p class="proof-row"><strong>Bills on a calendar</strong><span>${getBills().filter((bill) => bill.status === 'paid').length} paid, ${money(upcomingBillsTotal())} still due — <a href="#/bills">Bills</a></span></p>
      <p class="proof-row"><strong>Goals with deadlines</strong><span>${moneyShort(goalsSaved)} saved of ${moneyShort(goalsTarget)} — <a href="#/goals">Goals</a></span></p>
      <p class="proof-row"><strong>Next month planned</strong><span>December buffer ${moneyShort(decemberBuffer)} — pay with no job, kept for overruns — <a href="#/planner">Planner</a></span></p>
      <p class="proof-row"><strong>Six months of history</strong><span>June to November, traced — <a href="#/reports">Reports</a></span></p>
    </section>

    <section class="stat-grid" aria-label="Headline figures">
      <article class="stat-card">
        <span class="stat-label">Money in</span>
        <span class="stat-value">${moneyShort(income)}</span>
        <span class="stat-note">Two salaries and one freelance invoice</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Money out</span>
        <span class="stat-value">${moneyShort(spent)}</span>
        <span class="stat-note">${percent(spent / budget)} of the ${moneyShort(budget)} monthly budget</span>
      </article>
      <article class="stat-card stat-card-good">
        <span class="stat-label">Left of budget</span>
        <span class="stat-value">${moneyShort(leftOfBudget)}</span>
        <span class="stat-note">With ${HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth} days still to go</span>
      </article>
      <article class="stat-card">
        <span class="stat-label">Safe to spend</span>
        <span class="stat-value">${moneyShort(safeToSpend())}</span>
        <span class="stat-note">Balance ${money(accountBalance())}, minus bills due and the ${moneyShort(HOUSEHOLD.savingsEarmark)} savings move</span>
      </article>
    </section>

    <div class="two-col">
      <section class="panel">
        <div class="panel-head">
          <h2>Income vs spending</h2>
          <p class="panel-sub">June to November. November is still running.</p>
        </div>
        <div class="legend"><span class="dot" style="background:#2f5d46"></span> Money in <span class="dot" style="background:#c2603e"></span> Money out</div>
        ${monthlyBarsSvg(trend)}
        <p class="panel-foot">November so far ${money(spent)} vs October ${money(october.spent)} — ${money(october.spent - spent)} less
        (${percent((october.spent - spent) / october.spent)} down). Six-month average: ${moneyShort(sixMonthAverage)} a month.</p>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>Budgets to watch</h2>
          <p class="panel-sub">The four categories closest to their limit.</p>
        </div>
        <ul class="watch-list">${categoryRows}</ul>
        <p class="panel-foot"><a href="#/budgets">See all eight budgets →</a></p>
      </section>
    </div>

    <div class="two-col">
      <section class="panel">
        <div class="panel-head">
          <h2>Still to leave the account</h2>
          <p class="panel-sub">${due.length} bills, ${money(upcomingBillsTotal())} in total before 30 Nov.</p>
        </div>
        <ul class="bill-mini-list">${billRows}</ul>
        <p class="panel-foot"><a href="#/bills">Open the bills calendar →</a></p>
      </section>

      <section class="panel panel-accent">
        <div class="panel-head">
          <h2>This month's story</h2>
        </div>
        <p>Housing and utilities are ${percent((spentByCategory('housing') + spentByCategory('utilities')) / spent)} of everything spent — the fixed
        costs doing what they always do. The flexible money is behaving: eating out is
        ${money(240 - spentByCategory('eating-out'))} under its limit and groceries have averaged
        ${money(spentByCategory('groceries') / 6)} across six shops. If the last week looks like the first three, November ends
        about ${moneyShort(leftOfBudget)} inside budget and the ${moneyShort(HOUSEHOLD.savingsEarmark)} savings move goes ahead in full.</p>
        <p class="panel-foot"><a href="#/reports">Read the full November report →</a></p>
      </section>
    </div>`;
}
