// page-planner.js — next month, planned before it starts.
// December's expected income is given a job in advance: the same eight
// category budgets as November, the savings move, and whatever is left as
// a buffer. The dated commitments all come out of those budgets, and the
// optional extras are the page's working control — tick one and the
// buffer drops by its amount straight away.

import { money, moneyShort } from './format.js';
import { progressBarHtml } from './charts.js';
import { DECEMBER } from './data.js';
import { totalBudget } from './store.js';

const ticked = new Set();

export function renderPlanner(root) {
  const budgets = totalBudget();
  const buffer = DECEMBER.expectedIncome - budgets - DECEMBER.savingsMove;
  const commitmentsTotal = DECEMBER.commitments.reduce((sum, row) => sum + row.amount, 0);
  const allExtrasTotal = DECEMBER.extras.reduce((sum, extra) => sum + extra.amount, 0);
  const extraAmount = (id) => DECEMBER.extras.find((extra) => extra.id === id)?.amount ?? 0;
  const gifts = extraAmount('x2');
  const giftsAndDeposit = gifts + extraAmount('x3');
  const extrasTotal = DECEMBER.extras
    .filter((extra) => ticked.has(extra.id))
    .reduce((sum, extra) => sum + extra.amount, 0);

  const commitmentRows = DECEMBER.commitments
    .map(
      (row) => `
      <li class="bill-mini">
        <span class="bill-date">${row.day} Dec</span>
        <span class="bill-name">${row.name}<br><small>${row.note}</small></span>
        <span class="bill-amount">${money(row.amount)}</span>
      </li>`,
    )
    .join('');

  const extraRows = DECEMBER.extras
    .map(
      (extra) => `
      <label class="extra-row">
        <input type="checkbox" data-extra="${extra.id}"${ticked.has(extra.id) ? ' checked' : ''}>
        <span class="extra-name">${extra.name}</span>
        <span class="bill-amount">${money(extra.amount)}</span>
      </label>`,
    )
    .join('');

  const share = (part) => Math.min(Math.max(part / DECEMBER.expectedIncome, 0), 1);

  root.innerHTML = `
    <section class="page-head">
      <h1>Planner — December, given a job in advance</h1>
      <p class="lede">November is not finished, but December is already planned: ${money(DECEMBER.expectedIncome)} is
      expected in, and every dollar of it has somewhere to be. ${DECEMBER.incomeNote}</p>
    </section>

    <div class="two-col">
      <section class="panel">
        <div class="panel-head">
          <h2>Where December's money goes</h2>
          <p class="panel-sub">The same eight budgets as November, the savings move, and the buffer.</p>
        </div>
        <ul class="watch-list">
          <li class="watch-row">
            <div class="watch-head">
              <span class="dot" style="background:#2f5d46"></span>
              <span class="watch-name">Category budgets</span>
              <span class="watch-figures"><strong>${moneyShort(budgets)}</strong> of ${moneyShort(DECEMBER.expectedIncome)}</span>
            </div>
            ${progressBarHtml(share(budgets), '#2f5d46', 'Share of December income planned as budgets')}
          </li>
          <li class="watch-row">
            <div class="watch-head">
              <span class="dot" style="background:#c98f2d"></span>
              <span class="watch-name">Savings move</span>
              <span class="watch-figures"><strong>${moneyShort(DECEMBER.savingsMove)}</strong> to the goals</span>
            </div>
            ${progressBarHtml(share(DECEMBER.savingsMove), '#c98f2d', 'Share of December income planned as savings')}
          </li>
          <li class="watch-row">
            <div class="watch-head">
              <span class="dot" style="background:#4a7fa5"></span>
              <span class="watch-name">Buffer</span>
              <span class="watch-figures"><strong>${moneyShort(buffer - extrasTotal)}</strong> unplanned, on purpose</span>
            </div>
            ${progressBarHtml(share(buffer - extrasTotal), '#4a7fa5', 'Share of December income left as buffer')}
          </li>
        </ul>
        <p class="panel-foot">Budgets ${money(budgets)} + savings ${money(DECEMBER.savingsMove)} + buffer
        ${money(buffer - extrasTotal)} = ${money(DECEMBER.expectedIncome - extrasTotal)} of the ${money(DECEMBER.expectedIncome)} expected in.</p>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>Optional extras — try them against the buffer</h2>
          <p class="panel-sub">Tick one and the buffer drops straight away. Nothing is saved; it is a rehearsal.</p>
        </div>
        <div class="extras-list">${extraRows}</div>
        <p class="panel-foot">Extras ticked: <strong>${money(extrasTotal)}</strong> · Buffer after extras:
        <strong>${money(buffer - extrasTotal)}</strong>${extrasTotal > buffer ? ' — that is more than the buffer: something above has to give.' : ''}</p>
      </section>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h2>The buffer, before and after — no clicking needed</h2>
        <p class="panel-sub">The same rehearsal as the checkboxes, worked out in advance.</p>
      </div>
      <ul class="bill-mini-list">
        <li class="bill-mini"><span class="bill-name">Buffer before any extras</span><span class="bill-amount">${money(buffer)}</span></li>
        <li class="bill-mini"><span class="bill-name">After gifts for Leo and Wren (${money(gifts)})</span><span class="bill-amount">${money(buffer - gifts)}</span></li>
        <li class="bill-mini"><span class="bill-name">After the coast trip deposit as well (${money(giftsAndDeposit)} of extras)</span><span class="bill-amount">${money(buffer - giftsAndDeposit)}</span></li>
        <li class="bill-mini"><span class="bill-name">After all four extras (${money(allExtrasTotal)})</span><span class="bill-amount">${money(buffer - allExtrasTotal)}</span></li>
      </ul>
      <p class="panel-foot">Even with every extra ticked, December still ends ${money(buffer - allExtrasTotal)} ahead — the plan bends before the bills do.</p>
      <p class="panel-foot">Where the buffer comes from: it is the part of December's ${money(DECEMBER.expectedIncome)} pay deliberately given no job — ${money(DECEMBER.expectedIncome)} in, minus the ${money(budgets)} of budgets and the ${money(DECEMBER.savingsMove)} savings move. Its job is to be landed on: a colder month's energy bill or a car repair hits the buffer first, not a bill that must be paid — and whatever of it survives December becomes January's head start.</p>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>Dated commitments — ${money(commitmentsTotal)} already spoken for</h2>
        <p class="panel-sub">Every one of these is paid out of the budgets on the left, not on top of them.</p>
      </div>
      <ul class="bill-mini-list">${commitmentRows}</ul>
      <p class="panel-foot">The washing machine lands on 15 December — follow it on the <a href="#/goals">goals page</a>.
      When December starts, its real spending lands in the <a href="#/transactions">ledger</a> and this plan is checked against it.</p>
    </section>`;

  root.querySelectorAll('[data-extra]').forEach((box) =>
    box.addEventListener('change', () => {
      if (box.checked) ticked.add(box.dataset.extra);
      else ticked.delete(box.dataset.extra);
      renderPlanner(root);
    }),
  );
}
