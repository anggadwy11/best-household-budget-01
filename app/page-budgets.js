// page-budgets.js — "how much is left in each pot?"
// All eight category budgets with what has been spent, what remains, and a
// plain-English pace note for each: on track, tight, or nearly gone.

import { progressBarHtml } from './charts.js';
import { money, moneyShort, percent } from './format.js';
import { categorySummaries, spentTotal, totalBudget } from './store.js';
import { HOUSEHOLD } from './data.js';

function paceNote(summary) {
  const daysLeft = HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth;
  if (summary.left <= 0) return 'Over budget — anything more here has to come from another pot.';
  if (summary.ratio >= 0.9) return `Nearly there: ${money(summary.left)} has to cover ${daysLeft} days.`;
  if (summary.ratio >= 0.75) return `Tight but fine: about ${money(summary.left / daysLeft)} a day left for the rest of the month.`;
  return `Comfortable: ${money(summary.left)} left with ${daysLeft} days to go.`;
}

export function renderBudgets(root) {
  const summaries = categorySummaries();
  const spent = spentTotal();
  const budget = totalBudget();

  const cards = summaries
    .map(
      (summary) => `
      <article class="budget-card">
        <div class="budget-head">
          <span class="dot dot-big" style="background:${summary.colour}"></span>
          <h2>${summary.name}</h2>
          <span class="budget-pct">${percent(summary.ratio)}</span>
        </div>
        <p class="budget-note">${summary.note}</p>
        ${progressBarHtml(summary.ratio, summary.colour, summary.name + ' budget used')}
        <div class="budget-figures">
          <span><strong>${money(summary.spent)}</strong> spent</span>
          <span><strong>${money(summary.left)}</strong> left</span>
          <span>of ${money(summary.budget)}</span>
        </div>
        <p class="pace-note">${paceNote(summary)}</p>
      </article>`,
    )
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>Budgets — where each pot stands</h1>
      <p class="lede">Eight pots, ${moneyShort(budget)} a month between them. So far ${money(spent)} is spent
      and ${money(budget - spent)} is still in hand. Every bar is added up from the transactions page —
      nothing here is typed in by hand.</p>
    </section>
    <section class="budget-grid">${cards}</section>`;
}
