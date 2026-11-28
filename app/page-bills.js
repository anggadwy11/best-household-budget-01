// page-bills.js — "what leaves the account, and when?"
// A November 2026 calendar with every bill on its day, plus the list with
// paid / still-due status. Marking a bill paid here moves the dashboard's
// "safe to spend" figure, because both read the same store.

import { money, moneyShort } from './format.js';
import { getBills, markBillPaid, upcomingBillsTotal } from './store.js';
import { HOUSEHOLD } from './data.js';

// November 2026 starts on a Sunday and has 30 days; the grid is Monday-first.
const FIRST_DAY_OFFSET = 6; // blank cells before Sunday 1 November

function calendarHtml(bills) {
  const byDay = new Map(bills.map((bill) => [bill.dueDay, bill]));
  let cells = '';
  for (let blank = 0; blank < FIRST_DAY_OFFSET; blank++) cells += '<div class="cal-cell cal-blank"></div>';
  for (let day = 1; day <= HOUSEHOLD.daysInMonth; day++) {
    const bill = byDay.get(day);
    const isToday = day === HOUSEHOLD.dayOfMonth;
    const overdue = bill && bill.status === 'due' && day < HOUSEHOLD.dayOfMonth;
    cells += `<div class="cal-cell${isToday ? ' cal-today' : ''}">
      <span class="cal-day">${day}${isToday ? ' · today' : ''}</span>
      ${bill ? `<span class="cal-bill cal-bill-${bill.status}">${bill.name.split(' — ')[0]}<br><strong>${moneyShort(bill.amount)}</strong></span><span class="cal-status cal-status-${overdue ? 'due' : bill.status}">${bill.status === 'paid' ? '✓ paid' : overdue ? 'overdue' : 'due'}</span>` : ''}
    </div>`;
  }
  const weekdayHeads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    .map((day) => `<div class="cal-head">${day}</div>`)
    .join('');
  return `<div class="calendar">${weekdayHeads}${cells}</div>`;
}

export function renderBills(root) {
  const bills = getBills();
  const paid = bills.filter((bill) => bill.status === 'paid');
  const due = bills.filter((bill) => bill.status === 'due');
  const paidTotal = paid.reduce((sum, bill) => sum + bill.amount, 0);

  const listRows = bills
    .map((bill) => {
      const overdue = bill.status === 'due' && bill.dueDay < HOUSEHOLD.dayOfMonth;
      return `
      <li class="bill-row">
        <span class="bill-date">${bill.dueDay} Nov</span>
        <span class="bill-main"><strong>${bill.name}</strong><small>from ${bill.account}</small></span>
        <span class="bill-amount">${money(bill.amount)}</span>
        ${
          bill.status === 'paid'
            ? '<span class="badge badge-paid">Paid</span>'
            : overdue
              ? `<span class="badge badge-overdue">Overdue</span> <button class="btn btn-small" data-pay="${bill.id}">Mark paid</button>`
              : `<span class="badge badge-due">Due ${bill.dueDay} Nov</span> <button class="btn btn-small" data-pay="${bill.id}">Mark paid</button>`
        }
      </li>`;
    })
    .join('');

  root.innerHTML = `
    <section class="page-head">
      <h1>Bills — November's calendar</h1>
      <p class="lede">Nine regular bills, ${money(paidTotal + upcomingBillsTotal())} across the month.
      ${paid.length} are paid (${money(paidTotal)}); ${due.length} are still to come (${money(upcomingBillsTotal())}) —
      that money is already set aside in the dashboard's "safe to spend".</p>
    </section>
    <section class="panel">
      ${calendarHtml(bills)}
      <p class="panel-foot">Today is Monday 23 November. The next bill out is car insurance, ${money(112)} on Wednesday 25 November.</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Every bill, in order</h2></div>
      <ul class="bill-list">${listRows}</ul>
    </section>`;

  root.querySelectorAll('[data-pay]').forEach((button) =>
    button.addEventListener('click', () => {
      markBillPaid(button.dataset.pay);
      renderBills(root);
    }),
  );
}
