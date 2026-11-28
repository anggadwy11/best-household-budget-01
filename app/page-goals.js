// page-goals.js — "what are we saving towards, and how close are we?"
// Three goals with real progress. The +$25 / +$50 buttons really add to a
// goal (and save), so the bars and the "left to go" figures move.

import { progressBarHtml, progressRingSvg } from './charts.js';
import { money, moneyShort, percent } from './format.js';
import { contributeToGoal, getGoals } from './store.js';

const GOAL_COLOURS = { g01: '#2f5d46', g02: '#4a7fa5', g03: '#c98f2d' };

export function renderGoals(root) {
  const goals = getGoals();
  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const monthlyTotal = goals.reduce((sum, goal) => sum + goal.monthly, 0);

  const cards = goals
    .map((goal) => {
      const ratio = goal.saved / goal.target;
      const left = goal.target - goal.saved;
      const monthsLeft = Math.max(Math.ceil(left / goal.monthly), 0);
      return `
      <article class="goal-card">
        <div class="budget-head">
          <h2>${goal.name}</h2>
          <span class="budget-pct">${percent(ratio)}</span>
        </div>
        <div class="goal-top">
          ${progressRingSvg(ratio, GOAL_COLOURS[goal.id] ?? '#2f5d46', goal.name + ' progress ring')}
          <div class="budget-figures">
            <span><strong>${money(goal.saved)}</strong> saved</span>
            <span><strong>${money(left)}</strong> to go</span>
            <span>of ${money(goal.target)}</span>
            <span>Deadline: <strong>${goal.deadline}</strong></span>
          </div>
        </div>
        ${progressBarHtml(ratio, GOAL_COLOURS[goal.id] ?? '#2f5d46', goal.name + ' progress')}
        <p class="pace-note">${goal.note}</p>
        <p class="goal-plan">Plan: ${money(goal.monthly)} a month · ${monthsLeft} payment${monthsLeft === 1 ? '' : 's'} left at that pace · lands ${goal.deadline}</p>
        <div class="goal-actions">
          <button class="btn btn-small" data-add="${goal.id}" data-amount="25">Add $25</button>
          <button class="btn btn-small" data-add="${goal.id}" data-amount="50">Add $50</button>
        </div>
      </article>`;
    })
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>Savings goals</h1>
      <p class="lede">${money(totalSaved)} saved towards ${moneyShort(totalTarget)} of plans, growing by ${money(monthlyTotal)} a month.
      November's ${moneyShort(450)} move is already counted in the dashboard's "safe to spend" — try the Add buttons:
      they really move the bars, and the change is kept when you come back.</p>
    </section>
    <section class="budget-grid">${cards}</section>
    <section class="panel">
      <div class="panel-head"><h2>How the goals get paid</h2></div>
      <p>On the last day of each month, what's left of the eight budgets after the bills are covered is split:
      the emergency fund first until it reaches ${money(10000)}, then the trip, then the washing machine.
      In October that sweep added ${money(512)} across the three goals. If a month runs over budget,
      the goals wait — the plan bends before the bills do.</p>
    </section>`;

  root.querySelectorAll('[data-add]').forEach((button) =>
    button.addEventListener('click', () => {
      contributeToGoal(button.dataset.add, Number(button.dataset.amount));
      renderGoals(root);
    }),
  );
}
