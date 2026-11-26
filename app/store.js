// store.js — the household's money, kept in one state object.
// Pages never add figures up themselves: they ask the helpers here, which
// derive everything from the transaction list. Add, edit or delete a
// transaction and every total, bar and chart on the site moves with it.
// Changes persist in localStorage; "Reset the example data" in the footer
// brings the seed from data.js back.

import { BILLS, CATEGORIES, GOALS, HISTORY, HOUSEHOLD, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'hearthbook-state-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map((row) => ({ ...row })),
    goals: GOALS.map((goal) => ({ ...goal })),
    bills: BILLS.map((bill) => ({ ...bill })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return seedState();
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
    return {
      ...category,
      spent,
      left: category.budget - spent,
      ratio: category.budget > 0 ? spent / category.budget : 0,
    };
  });
}

export function totalBudget() {
  return CATEGORIES.reduce((sum, category) => sum + category.budget, 0);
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
