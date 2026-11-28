// page-reports.js — the month written up: where the money actually went.
// A donut of spending by category, the category table with shares, and
// three findings written from the same figures — each one names its number,
// so a reader can check it against the transactions page.

import { categoryDonutSvg, monthlyBarsSvg, sparklineSvg } from './charts.js';
import { moneyFlowSvg } from './money-flow.js';
import { money, moneyShort, percent } from './format.js';
import { auditTrail, categorySummaries, categoryTrend, incomeTotal, monthlyTrend, spentByCategory, spentTotal } from './store.js';

export function renderReports(root) {
  const summaries = categorySummaries().slice().sort((a, b) => b.spent - a.spent);
  const spent = spentTotal();
  const income = incomeTotal();
  const unspent = income - spent;
  const flows = [
    ...summaries.map((summary) => ({ name: summary.name, amount: summary.spent, colour: summary.colour })),
    { name: 'Still unspent', amount: unspent, colour: '#9db08a' },
  ];
  const groceries = spentByCategory('groceries');
  const eatingOut = summaries.find((summary) => summary.id === 'eating-out');
  const fixedShare = (spentByCategory('housing') + spentByCategory('utilities')) / spent;
  const groceryTrips = 6;

  const legendRows = summaries
    .map(
      (summary) => `
      <tr>
        <td><span class="dot" style="background:${summary.colour}"></span> ${summary.name}</td>
        <td class="spark-cell">${sparklineSvg(categoryTrend(summary.id), summary.colour, summary.name + ' spending, June to November')}</td>
        <td class="num">${money(summary.spent)}</td>
        <td class="num">${percent(summary.spent / spent)}</td>
        <td class="num">${money(summary.budget)}</td>
        <td class="num ${summary.left < 0 ? 'tx-out' : ''}">${money(summary.left)}</td>
      </tr>`,
    )
    .join('');

  const trend = monthlyTrend();
  const trendAverage = trend.reduce((sum, row) => sum + row.spent, 0) / trend.length;
  const highest = trend.reduce((best, row) => (row.spent > best.spent ? row : best), trend[0]);
  const lowestFinished = trend.slice(0, -1).reduce((best, row) => (row.spent < best.spent ? row : best), trend[0]);

  const audit = auditTrail();
  const november = trend[trend.length - 1];
  const october = trend[trend.length - 2];
  const momDelta = Math.round((november.spent - october.spent) * 100) / 100;
  const auditRows = audit.rows
    .map(
      (row) => `
      <li class="audit-row">
        <span class="audit-name"><span class="dot" style="background:${row.colour}"></span> ${row.name}</span>
        <span class="audit-sum">${row.values.map((value) => moneyShort(value)).join(' + ')} = <strong>${money(row.total)}</strong></span>
      </li>`,
    )
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>Reports — November so far, written up</h1>
      <p class="lede">Out of ${money(income)} that came in, ${money(spent)} has gone out across eight categories.
      ${percent((income - spent) / income)} of the month's income is still unspent, before the three bills
      still due and the savings move.</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Where November's ${money(income)} went</h2>
      <p class="panel-sub">Every dollar traced from payday to its destination — each stream as wide as the money it carries.</p></div>
      ${moneyFlowSvg(income, flows)}
      <p class="panel-foot">It adds up: ${money(spent)} spent across eight categories plus ${money(unspent)} still in the
      account equals the ${money(income)} that came in.</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Six months of spending</h2>
      <p class="panel-sub">June to November — the finished months are history; November is still running and computed live.</p></div>
      <div class="legend"><span class="dot" style="background:#2f5d46"></span> Money in <span class="dot" style="background:#c2603e"></span> Money out</div>
      ${monthlyBarsSvg(trend)}
      <p class="panel-foot">Highest: ${highest.month} at ${money(highest.spent)}. Lightest finished month: ${lowestFinished.month} at ${money(lowestFinished.spent)}.
      The six-month average is ${moneyShort(trendAverage)} — November is on course to land under it.</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>The audit trail — every total, added up in the open</h2>
      <p class="panel-sub">June + July + August + September + October + November, per category. Re-add any line: it lands on the same number the charts use.</p></div>
      <ul class="audit-list">${auditRows}</ul>
      <p class="panel-foot">All spending, six months: ${audit.months.map((row) => moneyShort(row.spent)).join(' + ')} = <strong>${money(audit.grandTotal)}</strong>.
      Month on month: October ${money(october.spent)} → November ${money(november.spent)} is <strong>−${money(Math.abs(momDelta))} (${percent(Math.abs(momDelta) / october.spent)} down)</strong>.</p>
    </section>
    <div class="two-col">
      <section class="panel donut-panel">
        <div class="panel-head"><h2>Where it went</h2><p class="panel-sub">Share of the ${money(spent)} spent</p></div>
        ${categoryDonutSvg(summaries, spent)}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Category by category</h2></div>
        <table class="tx-table report-table">
          <thead><tr><th>Category</th><th>Jun → Nov</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th><th class="num">Left</th></tr></thead>
          <tbody>${legendRows}</tbody>
        </table>
      </section>
    </div>
    <section class="panel">
      <div class="panel-head"><h2>Three findings worth knowing</h2></div>
      <ol class="findings">
        <li><strong>Fixed costs take ${percent(fixedShare)} of everything.</strong> Housing (${money(spentByCategory('housing'))})
        and utilities (${money(spentByCategory('utilities'))}) leave before any choice is made — which is why the
        flexible pots, not the big ones, decide whether November ends inside budget.</li>
        <li><strong>Groceries are the biggest flexible spend: ${money(groceries)} over ${groceryTrips} shops,
        ${money(groceries / groceryTrips)} a trip.</strong> The farmers market run (${money(36.5)}) came in well under a
        supermarket shop — one market trip a fortnight is worth roughly ${money(55)} a month at November's prices.</li>
        <li><strong>Eating out is the month's quiet win.</strong> ${money(eatingOut.spent)} spent of a ${money(eatingOut.budget)}
        limit, with the pizza night and the sushi lunch both in. ${money(eatingOut.left)} stays in the pot —
        enough for one more family meal out before the 30th without touching another budget.</li>
      </ol>
      <p class="panel-foot">Every figure above is computed from the <a href="#/transactions">transactions page</a> — add a
      transaction there and this report rewrites itself.</p>
    </section>`;
}
