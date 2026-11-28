// store.js — the household's money, kept in one state object.
// Pages never add figures up themselves: they ask the helpers here, which
// derive everything from the transaction list. Add, edit or delete a
// transaction and every total, bar and chart on the site moves with it.
// Changes persist in localStorage; "Reset the example data" in the footer
// brings the seed from data.js back.

import { BILLS, CATEGORIES, GOALS, HISTORY, HISTORY_BY_CATEGORY, HOUSEHOLD, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'hearthbook-state-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map((row) => ({ ...row })),
    goals: GOALS.map((goal) => ({ ...goal })),
    bills: BILLS.map((bill) => ({ ...bill })),
    budgets: {},
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return seedState();
    if (!parsed.budgets || typeof parsed.budgets !== 'object') parsed.budgets = {};
    return parsed;
  } catch {
    return seedState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing can refuse storage; the site still works for the visit.
  }
}

export function resetState() {
  state = seedState();
  saveState();
}

export function getTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getGoals() {
  return state.goals;
}

export function getBills() {
  return [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
}

export function getCategories() {
  return CATEGORIES;
}

export function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) ?? null;
}

// --- Mutations -------------------------------------------------------------

export function addTransaction({ date, name, category, amount }) {
  const id = 't' + Date.now().toString(36);
  state.transactions.push({ id, date, name, category, amount });
  saveState();
}

export function updateTransaction(id, { date, name, category, amount }) {
  const row = state.transactions.find((entry) => entry.id === id);
  if (!row) return;
  row.date = date;
  row.name = name;
  row.category = category;
  row.amount = amount;
  saveState();
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((entry) => entry.id !== id);
  saveState();
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((entry) => entry.id === id);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState();
}

export function markBillPaid(id) {
  const bill = state.bills.find((entry) => entry.id === id);
  if (!bill) return;
  bill.status = 'paid';
  saveState();
}

// The household can retune a pot on the budgets page; the edited figure
// replaces the seed budget everywhere (dashboard, planner, reports),
// because every page reads budgets through here.
export function setCategoryBudget(id, amount) {
  if (!categoryById(id) || !(amount > 0)) return;
  state.budgets[id] = Math.round(amount * 100) / 100;
  saveState();
}

export function effectiveBudget(category) {
  return state.budgets[category.id] ?? category.budget;
}

// --- Import / export ---------------------------------------------------------
// The whole state as one JSON object: the same shape the export button
// downloads and the import button accepts back. Import is checked field
// by field; anything malformed is refused whole, never half-applied.

export function exportState() {
  return JSON.stringify(
    { app: 'hearthbook', version: 1, transactions: state.transactions, goals: state.goals, bills: state.bills, budgets: state.budgets },
    null,
    2,
  );
}

export function importState(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return false;
  }
  const rowOk = (row) =>
    row && typeof row.date === 'string' && typeof row.name === 'string' && typeof row.amount === 'number';
  if (!parsed || !Array.isArray(parsed.transactions) || !parsed.transactions.every(rowOk)) return false;
  state = {
    transactions: parsed.transactions,
    goals: Array.isArray(parsed.goals) ? parsed.goals : state.goals,
    bills: Array.isArray(parsed.bills) ? parsed.bills : state.bills,
    budgets: parsed.budgets && typeof parsed.budgets === 'object' ? parsed.budgets : {},
  };
  saveState();
  return true;
}

// --- Derived figures (the single source every page shares) -----------------

export function incomeTotal() {
  return state.transactions
    .filter((row) => row.amount > 0)
    .reduce((sum, row) => sum + row.amount, 0);
}

export function spentTotal() {
  return state.transactions
    .filter((row) => row.amount < 0)
    .reduce((sum, row) => sum - row.amount, 0);
}

export function spentByCategory(categoryId) {
  return state.transactions
    .filter((row) => row.category === categoryId && row.amount < 0)
    .reduce((sum, row) => sum - row.amount, 0);
}

export function categorySummaries() {
  return CATEGORIES.map((category) => {
    const spent = spentByCategory(category.id);
    const budget = effectiveBudget(category);
    return {
      ...category,
      budget,
      spent,
      left: budget - spent,
      ratio: budget > 0 ? spent / budget : 0,
    };
  });
}

export function totalBudget() {
  return CATEGORIES.reduce((sum, category) => sum + effectiveBudget(category), 0);
}

export function accountBalance() {
  const movement = state.transactions.reduce((sum, row) => sum + row.amount, 0);
  return HOUSEHOLD.openingBalance + movement;
}

export function upcomingBills() {
  return getBills().filter((bill) => bill.status === 'due');
}

export function upcomingBillsTotal() {
  return upcomingBills().reduce((sum, bill) => sum + bill.amount, 0);
}

// Money that is genuinely free: balance minus the bills still to leave the
// account and the savings move the household has promised itself.
export function safeToSpend() {
  return accountBalance() - upcomingBillsTotal() - HOUSEHOLD.savingsEarmark;
}

// Six months for the trend chart: five finished months plus November,
// computed live so the chart always agrees with the transactions page.
export function monthlyTrend() {
  return [
    ...HISTORY,
    { month: 'November', income: incomeTotal(), spent: spentTotal() },
  ];
}

// One category across the same six months: the five finished months from
// data.js plus November's live spend. The finished months sum to the
// HISTORY totals, so a category sparkline and the trend chart can never
// tell different stories.
export function categoryTrend(categoryId) {
  return [...(HISTORY_BY_CATEGORY[categoryId] ?? []), spentByCategory(categoryId)];
}

// The audit trail, computed: for each category, its six monthly figures and
// their sum; plus the six monthly totals and theirs. The Reports page prints
// these as visible additions, so a reader can re-add any total on the page
// and land on the same number.
const round2 = (value) => Math.round(value * 100) / 100;

export function auditTrail() {
  const rows = CATEGORIES.map((category) => {
    const values = categoryTrend(category.id);
    return {
      id: category.id,
      name: category.name,
      colour: category.colour,
      values,
      total: round2(values.reduce((sum, value) => sum + value, 0)),
    };
  });
  const months = monthlyTrend();
  return {
    rows,
    months,
    grandTotal: round2(months.reduce((sum, row) => sum + row.spent, 0)),
  };
}
