// Ledger & Lark — the controller. Loads the household's state, routes between
// the five views on the hash, wires every control the views render, and keeps
// the charts drawn. All state lives in localStorage on this device only.

import { CATEGORIES } from './data.js';
import {
  monthKey, shiftMonth, transactionsInMonth, spentByCategory, sixMonthCashflow,
  cumulativeDailySpend, daysInMonth, elapsedDay,
} from './money.js';
import { loadState, saveState, resetDemoData, generateId } from './store.js';
import { drawDonutChart, drawCashflowBars, drawPaceChart } from './charts.js';
import {
  renderOverview, renderTransactions, renderBudgets, renderGoals, renderInsights,
  transactionRows, transactionForm, goalForm,
} from './views.js';

const app = document.getElementById('app');
const dialog = document.getElementById('editor');
const editorContent = document.getElementById('editor-content');
const toastBox = document.getElementById('toast');

let state = loadState();
let month = '2026-11'; // the demo ledger's current month
let toastTimer = 0;

const routes = {
  '/': renderOverview,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/goals': renderGoals,
  '/insights': renderInsights,
};

function currentRoute() {
  const path = location.hash.replace(/^#/, '') || '/';
  return routes[path] ? path : '/';
}

function toast(message) {
  toastBox.textContent = message;
  toastBox.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove('show'), 2600);
}

function totalBudget() {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

function drawCharts() {
  const donut = document.getElementById('donut');
  if (donut) {
    const cats = spentByCategory(transactionsInMonth(state.transactions, month));
    drawDonutChart(donut, CATEGORIES.map(c => ({ value: cats[c.name] || 0, colour: c.colour })));
  }
  const cashflow = document.getElementById('cashflow');
  if (cashflow) drawCashflowBars(cashflow, sixMonthCashflow(state.transactions, month));
  const pace = document.getElementById('pace');
  if (pace) {
    const days = daysInMonth(month);
    const budget = totalBudget();
    const paceLine = Array.from({ length: days }, (_, i) => (budget * (i + 1)) / days);
    const actual = cumulativeDailySpend(state.transactions, month).slice(0, elapsedDay(month));
    drawPaceChart(pace, actual, paceLine);
  }
}

function filteredTransactions() {
  const search = (document.getElementById('search')?.value || '').trim().toLowerCase();
  const category = document.getElementById('category-filter')?.value || '';
  const type = document.getElementById('type-filter')?.value || '';
  return transactionsInMonth(state.transactions, month)
    .filter(t => !search || t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search))
    .filter(t => !category || (category === 'Income' ? t.type === 'income' : t.category === category))
    .filter(t => !type || t.type === type)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function paintTransactionTable() {
  const body = document.getElementById('transaction-body');
  if (!body) return;
  const rows = filteredTransactions();
  body.innerHTML = transactionRows(rows);
  const count = document.getElementById('result-count');
  if (count) count.textContent = `${rows.length} ${rows.length === 1 ? 'entry' : 'entries'} in ${monthLabel(month)} — newest first.`;
}

function monthLabel(key) {
  return new Date(`${key}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function render() {
  const route = currentRoute();
  app.innerHTML = routes[route](state, month);
  document.querySelectorAll('.site-header nav a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${route}`);
  });
  paintTransactionTable();
  drawCharts();
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}

function openEditor(html) {
  editorContent.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}

function closeEditor() {
  if (dialog.open) dialog.close();
}

function exportCsv() {
  const rows = filteredTransactions();
  const cell = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [
    'date,description,category,account,type,amount',
    ...rows.map(t => [t.date, t.description, t.category, t.account, t.type, t.amount.toFixed(2)].map(cell).join(',')),
  ].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `ledger-and-lark-${month}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(`Exported ${rows.length} entries as CSV.`);
}

document.addEventListener('click', event => {
  const monthButton = event.target.closest('[data-month]');
  if (monthButton) {
    month = shiftMonth(month, Number(monthButton.dataset.month));
    render();
    return;
  }
  const opener = event.target.closest('[data-open]');
  if (opener) {
    openEditor(opener.dataset.open === 'goal' ? goalForm() : transactionForm(month));
    return;
  }
  if (event.target.closest('[data-close]')) { closeEditor(); return; }
  const deleter = event.target.closest('[data-delete]');
  if (deleter) {
    const gone = state.transactions.find(t => t.id === deleter.dataset.delete);
    state.transactions = state.transactions.filter(t => t.id !== deleter.dataset.delete);
    saveState(state);
    paintTransactionTable();
    toast(gone ? `Removed “${gone.description}”.` : 'Entry removed.');
    return;
  }
  const funder = event.target.closest('[data-fund]');
  if (funder) {
    const goal = state.goals.find(g => g.id === funder.dataset.fund);
    if (goal) {
      goal.saved = Math.min(goal.target, goal.saved + Number(funder.dataset.value));
      saveState(state);
      render();
      toast(`Added ${funder.dataset.value === '25' ? '$25' : '$100'} to ${goal.label || goal.name}.`);
    }
    return;
  }
  if (event.target.id === 'export') exportCsv();
  if (event.target.id === 'reset-demo') {
    state = resetDemoData();
    month = '2026-11';
    render();
    toast('Demo data restored — a fresh ledger.');
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (form.id === 'transaction-form') {
    event.preventDefault();
    const data = new FormData(form);
    const entry = {
      id: generateId(),
      date: data.get('date'),
      description: String(data.get('description')).trim(),
      category: data.get('type') === 'income' ? 'Income' : data.get('category'),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      type: data.get('type'),
      account: 'Joint checking',
    };
    if (!entry.description || !(entry.amount > 0) || !entry.date) { toast('Give the entry a date, a name and an amount.'); return; }
    state.transactions.push(entry);
    month = monthKey(entry.date);
    saveState(state);
    closeEditor();
    render();
    toast('Added to your ledger.');
  }
  if (form.id === 'goal-form') {
    event.preventDefault();
    const data = new FormData(form);
    const goal = {
      id: generateId(),
      name: String(data.get('name')).trim(),
      label: 'Your next chapter',
      target: Number(data.get('target')),
      saved: Number(data.get('saved')),
      monthly: Number(data.get('monthly')),
      icon: '✦',
    };
    if (!goal.name || !(goal.target > 0)) { toast('A goal needs a name and a target.'); return; }
    state.goals.push(goal);
    saveState(state);
    closeEditor();
    render();
    toast('A new goal joins the list.');
  }
  if (form.dataset.budget) {
    event.preventDefault();
    const limit = Number(new FormData(form).get('limit'));
    if (!(limit >= 0)) { toast('Budgets can be zero, never negative.'); return; }
    state.budgets[form.dataset.budget] = Math.round(limit * 100) / 100;
    saveState(state);
    render();
    toast(`${form.dataset.budget} budget updated.`);
  }
});

document.addEventListener('input', event => {
  if (['search', 'category-filter', 'type-filter'].includes(event.target.id)) paintTransactionTable();
});
document.addEventListener('change', event => {
  if (['category-filter', 'type-filter'].includes(event.target.id)) paintTransactionTable();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) closeEditor();
});

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawCharts, 150);
});
window.addEventListener('hashchange', render);

render();
