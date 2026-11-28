// store.js — state, persistence and month math for Arunika Household.
// One clear job: load and save the household budget in localStorage, and
// compute the totals every view needs. No network, no framework.
export const STORAGE_KEY = 'arunika-budget-v1';
export const CURRENT_MONTH = '2026-11';

export function uid() {
  return 'id-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 100000).toString(36);
}

export function emptyState() {
  return {
    household: 'Arunika Household',
    currency: 'USD',
    month: CURRENT_MONTH,
    income: [],
    transactions: [],
    envelopes: [],
    budgets: [],
    bills: [],
    goals: [],
    debts: [],
    assets: [],
    investments: [],
    savings: [],
    recurring: [],
    history: [],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    const base = emptyState();
    for (const key of Object.keys(base)) {
      if (Array.isArray(base[key])) parsed[key] = Array.isArray(parsed[key]) ? parsed[key] : [];
      else if (typeof base[key] === 'string') parsed[key] = typeof parsed[key] === 'string' ? parsed[key] : base[key];
    }
    return parsed;
  } catch (e) {
    return emptyState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
  return emptyState();
}

export function money(n) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function inMonth(dateStr, month) {
  return typeof dateStr === 'string' && dateStr.slice(0, 7) === month;
}

export function monthIncome(state, month) {
  return state.income
    .filter((i) => inMonth(i.date, month))
    .reduce((s, i) => s + (Number(i.amount) || 0), 0)
    + state.transactions
      .filter((t) => t.type === 'income' && inMonth(t.date, month))
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

export function monthSpending(state, month) {
  return state.transactions
    .filter((t) => t.type === 'expense' && inMonth(t.date, month))
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

export function monthLeft(state, month) {
  return monthIncome(state, month) - monthSpending(state, month);
}

export function envelopeSpent(state, envelopeName, month) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.envelope === envelopeName && inMonth(t.date, month))
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

export function categorySpent(state, category, month) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category === category && inMonth(t.date, month))
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

export function totalSaved(state) {
  return state.savings.reduce((s, x) => s + (Number(x.balance) || 0), 0)
    + state.goals.reduce((s, x) => s + (Number(x.saved) || 0), 0);
}

export function totalDebt(state) {
  return state.debts.reduce((s, x) => s + (Number(x.balance) || 0), 0);
}

export function totalAssets(state) {
  return state.assets.reduce((s, x) => s + (Number(x.value) || 0), 0)
    + state.investments.reduce((s, x) => s + (Number(x.value) || 0), 0);
}

export function monthLabel(month) {
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const parts = String(month).split('-');
  if (parts.length !== 2) return month;
  return names[Number(parts[1]) - 1] + ' ' + parts[0];
}

export function shortMonth(month) {
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = String(month).split('-');
  if (parts.length !== 2) return month;
  return names[Number(parts[1]) - 1] + ' ' + parts[0].slice(2);
}

export function shiftMonth(month, delta) {
  const parts = String(month).split('-');
  let y = Number(parts[0]);
  let m = Number(parts[1]) + delta;
  while (m < 1) { m += 12; y -= 1; }
  while (m > 12) { m -= 12; y += 1; }
  return y + '-' + String(m).padStart(2, '0');
}

export function groupByMonth(transactions) {
  const groups = {};
  for (const t of transactions) {
    const m = String(t.date || '').slice(0, 7);
    if (!m) continue;
    if (!groups[m]) groups[m] = [];
    groups[m].push(t);
  }
  return Object.keys(groups).sort().reverse().map((m) => ({ month: m, items: groups[m] }));
}
