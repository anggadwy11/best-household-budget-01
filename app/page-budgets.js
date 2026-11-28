// page-budgets.js — "how much is left in each pot?"
// All eight category budgets with what has been spent, what remains, and a
// plain-English pace note for each: on track, tight, or nearly gone.

import { progressBarHtml, sparklineSvg } from './charts.js';
import { money, moneyShort, percent } from './format.js';
import { categorySummaries, categoryTrend, setCategoryBudget, spentTotal, totalBudget } from './store.js';
import { HOUSEHOLD } from './data.js';

let editingBudgetId = null;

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
    .map((summary) => {
      const trendValues = categoryTrend(summary.id);
      const lastMonth = trendValues[trendValues.length - 2];
      const delta = summary.spent - lastMonth;
      const deltaText =
        delta === 0
          ? 'same as October'
          : `${money(Math.abs(delta))} ${delta < 0 ? 'less' : 'more'} than October`;
      const editRow =
        editingBudgetId === summary.id
          ? `<div class="budget-edit">
               <label>New budget ($) <input type="number" min="1" step="1" value="${summary.budget}" id="budget-input-${summary.id}"></label>
               <button class="btn btn-small btn-primary" data-save-budget="${summary.id}">Save</button>
               <button class="btn btn-small" data-cancel-budget="1">Cancel</button>
             </div>`
          : `<div class="budget-edit"><button class="btn btn-small" data-edit-budget="${summary.id}">Edit budget</button></div>`;
      return `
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
        <div class="budget-spark">${sparklineSvg(trendValues, summary.colour, summary.name + ' spending, June to November')}<span>Jun → Nov · ${deltaText}</span></div>
        <p class="pace-note">${paceNote(summary)}</p>
        ${editRow}
      </article>`;
    })
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>Budgets — where each pot stands</h1>
      <p class="lede">Eight pots, ${moneyShort(budget)} a month between them. So far ${money(spent)} is spent
      and ${money(budget - spent)} is still in hand. Every bar is added up from the transactions page —
      nothing here is typed in by hand.</p>
    </section>
    <section class="budget-grid">${cards}</section>
    <p class="import-note">Budgets you edit here are kept in this browser and flow through to the dashboard,
    the planner and the reports — the totals at the top of this page are re-added from your figures, not the seed ones.</p>`;

  root.querySelectorAll('[data-edit-budget]').forEach((button) =>
    button.addEventListener('click', () => {
      editingBudgetId = button.dataset.editBudget;
      renderBudgets(root);
    }),
  );
  root.querySelectorAll('[data-cancel-budget]').forEach((button) =>
    button.addEventListener('click', () => {
      editingBudgetId = null;
      renderBudgets(root);
    }),
  );
  root.querySelectorAll('[data-save-budget]').forEach((button) =>
    button.addEventListener('click', () => {
      const input = root.querySelector(`#budget-input-${button.dataset.saveBudget}`);
      const value = Number(input?.value);
      if (value > 0) setCategoryBudget(button.dataset.saveBudget, value);
      editingBudgetId = null;
      renderBudgets(root);
    }),
  );
}
