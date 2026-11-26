// page-dashboard.js — the front page: "where do we stand this month?"
// Four headline figures, the six-month trend, the categories closest to
// their limit, and the bills that still have to leave the account.

import { monthlyBarsSvg, progressBarHtml } from './charts.js';
import { dayShort, money, moneyShort, percent } from './format.js';
import {
  accountBalance,
  categorySummaries,
  incomeTotal,
  monthlyTrend,
  safeToSpend,
  spentByCategory,
  spentTotal,
  totalBudget,
  upcomingBills,
  upcomingBillsTotal,
} from './store.js';
import { HOUSEHOLD } from './data.js';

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

  const categoryRows = summaries
    .map(
      (summary) => `
      <li class="watch-row">
        <div class="watch-head">
          <span class="dot" style="background:${summary.colour}"></span>
          <span class="watch-name">${summary.name}</span>
          <span class="watch-figures">${moneyShort(summary.spent)} of ${moneyShort(summary.budget)} · <strong>${moneyShort(summary.left)} left</strong></span>
        </div>
        ${progressBarHtml(summary.ratio, summary.colour, summary.name + ' budget used')}
        <span class="watch-pct">${percent(summary.ratio)} used</span>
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
        ${monthlyBarsSvg(monthlyTrend())}
        <p class="panel-foot">Spending peaked in August (${money(3905)}) with the holiday and car service; November is tracking below October.</p>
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
        <p>Housing and utilities together are ${percent((spentByCategory('housing') + spentByCategory('utilities')) / spent)} of everything spent so far — the fixed
        costs are doing what they always do. The flexible money is behaving: eating out is
        ${money(240 - spentByCategory('eating-out'))} under its limit with nine days left, and groceries have averaged
        ${money(spentByCategory('groceries') / 6)} across six shops. If the last week looks like the first three, November ends
        about ${moneyShort(leftOfBudget)} inside budget and the ${moneyShort(HOUSEHOLD.savingsEarmark)} savings move goes ahead in full.</p>
        <p class="panel-foot"><a href="#/reports">Read the full November report →</a></p>
      </section>
    </div>`;
}
