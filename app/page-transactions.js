// page-transactions.js — the ledger itself, and the one place money is
// edited. Add, edit and delete really work: the store saves every change
// and the dashboard, budgets, charts and reports all recompute from it.
// Filter by category, search by name, and the running totals follow.

import { dayLabel, escapeHtml, money, moneySigned } from './format.js';
import {
  addTransaction,
  categoryById,
  deleteTransaction,
  getCategories,
  getTransactions,
  updateTransaction,
} from './store.js';

let filterCategory = 'all';
let searchText = '';
let editingId = null;

function categoryOptions(selected) {
  const options = getCategories()
    .map((category) => `<option value="${category.id}"${category.id === selected ? ' selected' : ''}>${category.name}</option>`)
    .join('');
  return `<option value="income"${selected === 'income' ? ' selected' : ''}>Income</option>` + options;
}

function categoryName(id) {
  if (id === 'income') return 'Income';
  return categoryById(id)?.name ?? id;
}

function formHtml(row) {
  const isEdit = Boolean(row);
  const values = row ?? { date: '2026-11-23', name: '', category: 'groceries', amount: '' };
  const amountValue = row ? Math.abs(row.amount) : '';
  const kind = row && row.amount > 0 ? 'income' : 'expense';
  return `
    <form class="tx-form" id="tx-form">
      <h2>${isEdit ? 'Edit transaction' : 'Add a transaction'}</h2>
      <label>Date <input type="date" name="date" required min="2026-11-01" max="2026-11-30" value="${values.date}"></label>
      <label>What was it? <input type="text" name="name" required maxlength="80" placeholder="e.g. Weekly shop — Harvest Market" value="${escapeHtml(values.name)}"></label>
      <label>Kind
        <select name="kind">
          <option value="expense"${kind === 'expense' ? ' selected' : ''}>Money out</option>
          <option value="income"${kind === 'income' ? ' selected' : ''}>Money in</option>
        </select>
      </label>
      <label>Category <select name="category">${categoryOptions(values.category)}</select></label>
      <label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00" value="${amountValue}"></label>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add transaction'}</button>
        ${isEdit ? '<button type="button" class="btn" id="tx-cancel">Cancel</button>' : ''}
      </div>
      <p class="form-hint">Saving updates the dashboard, budgets and reports straight away — try it, then look at the bars move.</p>
    </form>`;
}

export function renderTransactions(root) {
  const all = getTransactions();
  const rows = all.filter((row) => {
    if (filterCategory !== 'all' && row.category !== filterCategory) return false;
    if (searchText && !row.name.toLowerCase().includes(searchText)) return false;
    return true;
  });

  const shownIn = rows.filter((row) => row.amount > 0).reduce((sum, row) => sum + row.amount, 0);
  const shownOut = rows.filter((row) => row.amount < 0).reduce((sum, row) => sum - row.amount, 0);

  const filterOptions =
    `<option value="all"${filterCategory === 'all' ? ' selected' : ''}>All categories</option>` + categoryOptions(filterCategory);

  const tableRows = rows
    .map(
      (row) => `
      <tr>
        <td class="tx-date">${dayLabel(row.date)}</td>
        <td class="tx-name">${escapeHtml(row.name)}</td>
        <td><span class="chip">${categoryName(row.category)}</span></td>
        <td class="tx-amount ${row.amount < 0 ? 'tx-out' : 'tx-in'}">${moneySigned(row.amount)}</td>
        <td class="tx-actions">
          <button class="btn btn-small" data-edit="${row.id}">Edit</button>
          <button class="btn btn-small btn-danger" data-delete="${row.id}">Delete</button>
        </td>
      </tr>`,
    )
    .join('');

  const editingRow = editingId ? all.find((row) => row.id === editingId) : null;

  root.innerHTML = `
    <section class="page-head">
      <h1>Transactions — November's ledger</h1>
      <p class="lede">${all.length} movements so far, every one of them counted in the dashboard and the budgets.
      This is the only place figures are entered; everything else is arithmetic.</p>
    </section>
    <div class="ledger-layout">
      <section class="panel ledger-main">
        <div class="ledger-tools">
          <label>Show <select id="tx-filter">${filterOptions}</select></label>
          <label>Search <input type="search" id="tx-search" placeholder="market, fuel, salary…" value="${escapeHtml(searchText)}"></label>
          <span class="ledger-totals">In <strong>${money(shownIn)}</strong> · Out <strong>${money(shownOut)}</strong> · ${rows.length} shown</span>
        </div>
        <table class="tx-table">
          <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
          <tbody>${tableRows || '<tr><td colspan="5" class="tx-empty">Nothing matches that filter yet — try another category or clear the search.</td></tr>'}</tbody>
        </table>
      </section>
      <aside class="panel ledger-side">${formHtml(editingRow)}</aside>
    </div>`;

  root.querySelector('#tx-filter').addEventListener('change', (event) => {
    filterCategory = event.target.value;
    renderTransactions(root);
  });
  root.querySelector('#tx-search').addEventListener('input', (event) => {
    searchText = event.target.value.toLowerCase();
    renderTransactions(root);
    const search = root.querySelector('#tx-search');
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  });
  root.querySelectorAll('[data-edit]').forEach((button) =>
    button.addEventListener('click', () => {
      editingId = button.dataset.edit;
      renderTransactions(root);
    }),
  );
  root.querySelectorAll('[data-delete]').forEach((button) =>
    button.addEventListener('click', () => {
      deleteTransaction(button.dataset.delete);
      if (editingId === button.dataset.delete) editingId = null;
      renderTransactions(root);
    }),
  );
  const cancel = root.querySelector('#tx-cancel');
  if (cancel) {
    cancel.addEventListener('click', () => {
      editingId = null;
      renderTransactions(root);
    });
  }
  root.querySelector('#tx-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const magnitude = Math.abs(Number(form.get('amount')));
    if (!magnitude) return;
    const amount = form.get('kind') === 'income' ? magnitude : -magnitude;
    const category = form.get('kind') === 'income' ? 'income' : form.get('category');
    const payload = { date: form.get('date'), name: form.get('name').trim(), category, amount };
    if (editingId) {
      updateTransaction(editingId, payload);
      editingId = null;
    } else {
      addTransaction(payload);
    }
    renderTransactions(root);
  });
}
