// app.js — the router. Seven pages, one per question a household asks:
//   #/            where do we stand?        (dashboard)
//   #/budgets     what is left in each pot? (budgets)
//   #/transactions  what actually happened? (the ledger)
//   #/bills       what is still to pay?     (bills calendar)
//   #/goals       what are we saving for?   (goals)
//   #/planner     what does next month look like? (the December plan)
//   #/reports     where did it all go?      (the month written up)
// Hash routes keep the whole site in static files with no server tricks,
// and every page is one module with one job.

import { renderDashboard } from './page-dashboard.js';
import { renderBudgets } from './page-budgets.js';
import { renderTransactions } from './page-transactions.js';
import { renderBills } from './page-bills.js';
import { renderGoals } from './page-goals.js';
import { renderPlanner } from './page-planner.js';
import { renderReports } from './page-reports.js';
import { resetState } from './store.js';

const ROUTES = {
  '/': { title: 'Dashboard', render: renderDashboard },
  '/budgets': { title: 'Budgets', render: renderBudgets },
  '/transactions': { title: 'Transactions', render: renderTransactions },
  '/bills': { title: 'Bills', render: renderBills },
  '/goals': { title: 'Goals', render: renderGoals },
  '/planner': { title: 'Planner', render: renderPlanner },
  '/reports': { title: 'Reports', render: renderReports },
};

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function paint() {
  const path = currentPath();
  const main = document.querySelector('#page');
  ROUTES[path].render(main);
  document.title = `Hearthbook — ${ROUTES[path].title}`;
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('nav-link-active', link.getAttribute('href') === '#' + path);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', paint);

document.querySelector('#reset-data').addEventListener('click', () => {
  resetState();
  paint();
});

paint();
