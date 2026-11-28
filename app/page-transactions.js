// page-transactions.js — the ledger itself, and the one place money is
// edited. Add, edit and delete really work: the store saves every change
// and the dashboard, budgets, charts and reports all recompute from it.
// Filter by category, search by name, and the running totals follow.

import { dayLabel, escapeHtml, money, moneySigned } from './format.js';
import { sparklineSvg } from './charts.js';
import {
  addTransaction,
  categoryById,
  deleteTransaction,
  exportState,
  getCategories,
  getTransactions,
  importState,
  monthlyTrend,
  updateTransaction,
} from './store.js';

let filterCategory = 'all';
let searchText = '';
let editingId = null;
let importNote = '';

// Downloads are built as Blobs in the browser — the site still makes no
// network requests; the file never leaves the machine until you save it.
function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function transactionsCsv(rows) {
  const cell = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const lines = rows.map((row) => [row.date, cell(row.name), row.category, row.amount.toFixed(2)].join(','));
  return ['date,what,category,amount', ...lines].join('\n');
}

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

  const trend = monthlyTrend();
  const trendValues = trend.map((row) => row.spent);
  const lastMonth = trend[trend.length - 2];

  root.innerHTML = `
    <section class="page-head">
      <h1>Transactions — November's ledger</h1>
      <p class="lede">${all.length} movements so far, every one of them counted in the dashboard and the budgets.
      This is the only place figures are entered; everything else is arithmetic.</p>
      <div class="trend-strip">${sparklineSvg(trendValues, '#c2603e', 'Total spending, June to November')}<span>Spending by month, June → November: November so far ${money(trendValues[trendValues.length - 1])}, ${money(lastMonth.spent - trendValues[trendValues.length - 1])} below October's ${money(lastMonth.spent)}.</span></div>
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
      <aside class="panel ledger-side">${formHtml(editingRow)}
        <div class="data-tools">
          <button class="btn btn-small" id="tx-export-csv" type="button">Export CSV</button>
          <button class="btn btn-small" id="tx-export-json" type="button">Export JSON</button>
          <label class="btn btn-small" for="tx-import-file">Import JSON</label>
          <input type="file" id="tx-import-file" accept="application/json,.json" hidden>
        </div>
        <p class="import-note">${importNote || 'Exports are made in your browser (no network). Import replaces the ledger with a Hearthbook JSON export — check it first; Reset in the footer brings the example back.'}</p>
      </aside>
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
  root.querySelector('#tx-export-csv').addEventListener('click', () => {
    download('hearthbook-november-2026.csv', transactionsCsv(all), 'text/csv');
  });
  root.querySelector('#tx-export-json').addEventListener('click', () => {
    download('hearthbook-export.json', exportState(), 'application/json');
  });
  root.querySelector('#tx-import-file').addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      importNote = importState(text)
        ? 'Import done — the ledger, budgets and every total now come from that file.'
        : 'That file was not a Hearthbook export (or was damaged), so nothing was changed.';
      editingId = null;
      renderTransactions(root);
    });
  });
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
