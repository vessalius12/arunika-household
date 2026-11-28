// views.js — routing and all fifteen sections of Arunika Household.
// One clear job: render the current hash route and handle every form and
// button on it. State lives in store.js, sample data in data.js, charts in
// charts.js. No network, no framework, no placeholder content.
import {
  STORAGE_KEY, CURRENT_MONTH, uid, loadState, saveState, clearState,
  money, moneyShort, esc, inMonth, monthIncome, monthSpending, monthLeft,
  envelopeSpent, categorySpent, totalSaved, totalDebt, totalAssets,
  monthLabel, shiftMonth, groupByMonth,
} from './store.js';
import { CATEGORIES, buildSampleData } from './data.js';
import { cashflowChart, savingsLineChart, categoryBars } from './charts.js';

let state = loadState();
let viewMonth = state.month || CURRENT_MONTH;
let editing = { form: null, id: null };
const app = document.getElementById('app');

function save() { saveState(state); }
function hasData() {
  return state.transactions.length > 0 || state.income.length > 0 || state.envelopes.length > 0;
}
function emptyBlock() {
  return '<div class="empty"><h2>No budget data yet</h2>'
    + '<p>This household starts empty. Add your first transaction or income entry, or load the sample household to explore every section with real figures.</p>'
    + '<button type="button" data-action="load-sample" class="amber">Load sample household data</button> '
    + '<a class="btn secondary" href="#/import-export">Import a backup instead</a></div>';
}
function loadSampleButton() {
  return '<button type="button" data-action="load-sample" class="amber">Load sample household data</button>';
}
function monthNav() {
  return '<div class="monthnav"><button type="button" class="secondary small" data-action="month-prev">Earlier month</button>'
    + '<strong>' + esc(monthLabel(viewMonth)) + '</strong>'
    + '<button type="button" class="secondary small" data-action="month-next">Later month</button></div>';
}
function catOptions(selected) {
  return CATEGORIES.map((c) => '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>').join('');
}
function envOptions(selected) {
  const opts = state.envelopes.map((e) => '<option value="' + esc(e.name) + '"' + (e.name === selected ? ' selected' : '') + '>' + esc(e.name) + '</option>').join('');
  return '<option value="">No envelope</option>' + opts;
}
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function reqNum(form, name) { return num(new FormData(form).get(name)); }
function reqStr(form, name) { return String(new FormData(form).get(name) || '').trim(); }
function fillForm(form, item) {
  if (!form || !item) return;
  for (const [key, value] of Object.entries(item)) {
    const field = form.querySelector('[name="' + key + '"]');
    if (field) field.value = value;
  }
}
function startEdit(formName, id) {
  const form = app.querySelector('form[data-form="' + formName + '"]');
  if (!form) return;
  const coll = collectionFor(formName);
  const item = state[coll].find((x) => x.id === id);
  if (!item) return;
  editing = { form: formName, id };
  fillForm(form, item);
  const btn = form.querySelector('button[type="submit"]');
  if (btn) btn.textContent = 'Save changes';
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const first = form.querySelector('input, select');
  if (first) first.focus();
}
function collectionFor(formName) {
  const map = {
    transaction: 'transactions', envelope: 'envelopes', budget: 'budgets',
    bill: 'bills', goal: 'goals', debt: 'debts', asset: 'assets',
    investment: 'investments', saving: 'savings', income: 'income', recurring: 'recurring',
  };
  return map[formName] || formName;
}
function resetForm(form) {
  form.reset();
  editing = { form: null, id: null };
  const btn = form.querySelector('button[type="submit"]');
  if (btn) btn.textContent = btn.dataset.label || 'Add';
}
function upsert(formName, item) {
  const coll = collectionFor(formName);
  if (editing.form === formName && editing.id) {
    const i = state[coll].findIndex((x) => x.id === editing.id);
    if (i >= 0) state[coll][i] = Object.assign({}, state[coll][i], item, { id: editing.id });
  } else {
    state[coll].push(Object.assign({ id: uid() }, item));
  }
  save();
}
function deleteItem(coll, id) {
  state[coll] = state[coll].filter((x) => x.id !== id);
  save();
}

// ---------- Dashboard ----------
function viewDashboard() {
  const inc = monthIncome(state, viewMonth);
  const spend = monthSpending(state, viewMonth);
  const left = inc - spend;
  const saved = totalSaved(state);
  const debt = totalDebt(state);
  const assets = totalAssets(state);
  const history = state.history || [];
  const savedThisMonth = Math.max(0, left);
  let h = '<h1>Dashboard</h1><p class="lede">How ' + esc(state.household) + ' is doing in ' + esc(monthLabel(viewMonth)) + '. Everything below is computed from your own entries.</p>';
  h += monthNav();
  if (!hasData()) {
    h += emptyBlock();
    return h;
  }
  h += '<div class="grid grid-4">'
    + '<div class="card"><h3>Income — ' + esc(monthLabel(viewMonth)) + '</h3><p class="big">' + money(inc) + '</p><p class="sub">' + state.income.filter((i) => inMonth(i.date, viewMonth)).length + ' income entries this month</p></div>'
    + '<div class="card"><h3>Spending — ' + esc(monthLabel(viewMonth)) + '</h3><p class="big">' + money(spend) + '</p><p class="sub">' + state.transactions.filter((t) => t.type === 'expense' && inMonth(t.date, viewMonth)).length + ' expense transactions</p></div>'
    + '<div class="card"><h3>Money left this month</h3><p class="big ' + (left >= 0 ? 'pos' : 'neg') + '">' + money(left) + '</p><p class="sub">' + (left >= 0 ? 'Income minus spending, ready to save or assign.' : 'Spending is above income this month.') + '</p></div>'
    + '<div class="card"><h3>Saved in goals and savings</h3><p class="big">' + money(saved) + '</p><p class="sub">Across ' + (state.savings.length + state.goals.length) + ' savings pots and goals</p></div>'
    + '</div>';
  h += '<div class="grid grid-2"><div class="card"><h2>Cash flow — last 6 months</h2>'
    + (history.length || inc || spend ? cashflowChart(history, viewMonth, inc, spend) : '<p class="sub">No monthly history yet.</p>')
    + '<p class="sub">Income and spending per month. The last bar is ' + esc(monthLabel(viewMonth)) + '.</p></div>'
    + '<div class="card"><h2>Savings trend — last 6 months</h2>'
    + (history.length || left ? savingsLineChart(history, viewMonth, savedThisMonth) : '<p class="sub">No monthly history yet.</p>')
    + '<p class="sub">Income minus spending each month — what the household kept.</p></div></div>';
  h += '<div class="grid grid-2"><div class="card"><h2>Debt payoff</h2>';
  if (!state.debts.length) h += '<p class="sub">No debts recorded. Add one on the Debts page.</p>';
  for (const d of state.debts) {
    const total = (Number(d.balance) || 0) + (Number(d.paidThisMonth) || 0);
    const pct = total > 0 ? Math.round(((Number(d.paidThisMonth) || 0) / total) * 100) : 0;
    h += '<div class="row-between"><span><strong>' + esc(d.name) + '</strong> <span class="sub">APR ' + esc(d.apr) + '%</span></span><span>' + money(d.balance) + ' left</span></div>'
      + '<div class="bar"><span style="width:' + pct + '%"></span></div>'
      + '<p class="sub">' + money(d.paidThisMonth) + ' paid in ' + esc(monthLabel(viewMonth)) + ' &middot; minimum ' + money(d.minPayment) + ' a month</p>';
  }
  h += '<p class="sub">Total debt: <strong>' + money(debt) + '</strong> &middot; Total assets: <strong>' + money(assets) + '</strong> &middot; Net worth: <strong>' + money(assets - debt) + '</strong></p></div>';
  h += '<div class="card"><h2>Envelope spending</h2>';
  if (!state.envelopes.length) h += '<p class="sub">No envelopes yet. Add some on the Envelopes page.</p>';
  const envItems = state.envelopes.map((e) => ({ label: e.name, spent: envelopeSpent(state, e.name, viewMonth), limit: Number(e.budgeted) || 0 }));
  h += categoryBars(envItems);
  h += '<p><a href="#/envelopes">Manage envelopes</a></p></div></div>';
  const unpaid = state.bills.filter((b) => !b.paid);
  h += '<div class="card"><h2>Bills coming up</h2>';
  if (!state.bills.length) h += '<p class="sub">No bills recorded. Add them on the Bills page.</p>';
  else if (!unpaid.length) h += '<p class="sub">Every recorded bill is paid. Good work.</p>';
  else {
    h += '<table><thead><tr><th>Bill</th><th>Due day</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>';
    for (const b of unpaid) h += '<tr><td>' + esc(b.name) + '</td><td>' + esc(b.dueDay) + '</td><td class="num">' + money(b.amount) + '</td><td><span class="pill due">Unpaid</span></td></tr>';
    h += '</tbody></table><p><a href="#/bills">Go to Bills</a></p>';
  }
  h += '</div>';
  return h;
}

// ---------- Transactions ----------
function viewTransactions() {
  const groups = groupByMonth(state.transactions);
  const inc = monthIncome(state, viewMonth);
  const spend = monthSpending(state, viewMonth);
  let h = '<h1>Transactions</h1><p class="lede">Every movement of money, grouped by month. Add income as a transaction too, or record it on the Income page.</p>';
  h += monthNav();
  h += '<div class="grid grid-3"><div class="card"><h3>Income — ' + esc(monthLabel(viewMonth)) + '</h3><p class="big pos">' + money(inc) + '</p></div>'
    + '<div class="card"><h3>Spending — ' + esc(monthLabel(viewMonth)) + '</h3><p class="big neg">' + money(spend) + '</p></div>'
    + '<div class="card"><h3>Money left</h3><p class="big">' + money(monthLeft(state, viewMonth)) + '</p></div></div>';
  h += '<div class="card"><h2>Add a transaction</h2><form class="form" data-form="transaction">'
    + '<label>Date<input type="date" name="date" value="' + viewMonth + '-01" required></label>'
    + '<label>Description<input type="text" name="description" placeholder="Description" required></label>'
    + '<label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>'
    + '<label>Category<select name="category">' + catOptions('Groceries') + '</select></label>'
    + '<label>Envelope<select name="envelope">' + envOptions('') + '</select></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add transaction">Add transaction</button></form></div>';
  if (!state.transactions.length) { h += emptyBlock(); return h; }
  for (const g of groups) {
    const gSpend = g.items.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const gInc = g.items.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    h += '<div class="card"><div class="row-between"><h2>' + esc(monthLabel(g.month)) + '</h2><span><span class="pos">' + money(gInc) + ' in</span> &middot; <span class="neg">' + money(gSpend) + ' out</span></span></div>'
      + '<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Envelope</th><th class="num">Amount</th><th></th></tr></thead><tbody>';
    for (const t of g.items.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))) {
      h += '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.description) + (t.note ? '<br><span class="sub">' + esc(t.note) + '</span>' : '') + '</td>'
        + '<td>' + esc(t.category) + '</td><td>' + esc(t.envelope || '—') + '</td>'
        + '<td class="num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</td>'
        + '<td><button type="button" class="small secondary" data-action="edit" data-form="transaction" data-id="' + esc(t.id) + '">Edit</button> '
        + '<button type="button" class="small warn" data-action="delete" data-coll="transactions" data-id="' + esc(t.id) + '">Delete</button></td></tr>';
    }
    h += '</tbody></table></div>';
  }
  return h;
}

// ---------- Envelopes ----------
function viewEnvelopes() {
  let h = '<h1>Envelopes</h1><p class="lede">Give every dollar a job before the month starts. An envelope holds the money set aside for one kind of spending, and its bar shows how much of it is already used.</p>';
  h += '<div class="card"><h2>Add an envelope</h2><form class="form" data-form="envelope">'
    + '<label>Name<input type="text" name="name" placeholder="Groceries" required></label>'
    + '<label>Budgeted (USD)<input type="number" name="budgeted" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Colour<select name="color"><option value="#0f4c4c">Deep teal</option><option value="#e8a33d">Warm amber</option><option value="#2e7d6b">Green</option><option value="#4a6fa5">Blue</option><option value="#8a5a2b">Brown</option><option value="#7a4a6e">Plum</option><option value="#5b7a2e">Olive</option><option value="#a34d3d">Rust</option></select></label>'
    + '<label>Note<input type="text" name="note" placeholder="What this envelope is for"></label>'
    + '<button type="submit" data-label="Add envelope">Add envelope</button></form></div>';
  if (!state.envelopes.length) { h += emptyBlock(); return h; }
  h += '<div class="grid grid-2">';
  for (const e of state.envelopes) {
    const spent = envelopeSpent(state, e.name, viewMonth);
    const limit = Number(e.budgeted) || 0;
    const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    const left = limit - spent;
    h += '<div class="card"><div class="row-between"><h2>' + esc(e.name) + '</h2><span class="pill" style="background:' + esc(e.color || '#0f4c4c') + ';color:#fff">' + money(left) + ' left</span></div>'
      + '<div class="bar"><span class="' + (spent > limit ? 'over' : '') + '" style="width:' + pct + '%;background:' + esc(e.color || '#0f4c4c') + '"></span></div>'
      + '<p class="sub">' + money(spent) + ' spent of ' + money(limit) + ' budgeted &middot; ' + pct + '% used</p>'
      + (e.note ? '<p>' + esc(e.note) + '</p>' : '')
      + '<div class="row"><button type="button" class="small secondary" data-action="edit" data-form="envelope" data-id="' + esc(e.id) + '">Edit</button>'
      + '<button type="button" class="small warn" data-action="delete" data-coll="envelopes" data-id="' + esc(e.id) + '">Delete</button></div></div>';
  }
  h += '</div>';
  return h;
}

// ---------- Budgets ----------
function viewBudgets() {
  let h = '<h1>Budgets</h1><p class="lede">A monthly limit for each category. Spending is counted from your transactions, so the bars move as you record what you spend.</p>';
  h += monthNav();
  h += '<div class="card"><h2>Add a budget</h2><form class="form" data-form="budget">'
    + '<label>Category<select name="category">' + catOptions('Groceries') + '</select></label>'
    + '<label>Monthly limit (USD)<input type="number" name="limit" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Month<input type="month" name="month" value="' + viewMonth + '" required></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add budget">Add budget</button></form></div>';
  if (!state.budgets.length) { h += emptyBlock(); return h; }
  const rows = state.budgets.filter((b) => b.month === viewMonth);
  h += '<div class="card"><h2>' + esc(monthLabel(viewMonth)) + ' budgets</h2>';
  if (!rows.length) h += '<p class="sub">No budgets for this month yet. Add one above, or pick another month.</p>';
  else {
    h += categoryBars(rows.map((b) => ({ label: b.category, spent: categorySpent(state, b.category, viewMonth), limit: Number(b.limit) || 0 })));
    h += '<table><thead><tr><th>Category</th><th class="num">Limit</th><th class="num">Spent</th><th class="num">Left</th><th></th></tr></thead><tbody>';
    for (const b of rows) {
      const spent = categorySpent(state, b.category, viewMonth);
      h += '<tr><td>' + esc(b.category) + (b.note ? '<br><span class="sub">' + esc(b.note) + '</span>' : '') + '</td><td class="num">' + money(b.limit) + '</td><td class="num">' + money(spent) + '</td><td class="num ' + (Number(b.limit) - spent >= 0 ? 'pos' : 'neg') + '">' + money(Number(b.limit) - spent) + '</td>'
        + '<td><button type="button" class="small secondary" data-action="edit" data-form="budget" data-id="' + esc(b.id) + '">Edit</button> '
        + '<button type="button" class="small warn" data-action="delete" data-coll="budgets" data-id="' + esc(b.id) + '">Delete</button></td></tr>';
    }
    h += '</tbody></table>';
  }
  h += '</div>';
  return h;
}

// ---------- Bills ----------
function viewBills() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + (Number(b.amount) || 0), 0);
  let h = '<h1>Bills</h1><p class="lede">The fixed bills of the household. Mark each one paid when the money leaves, and the dashboard will stop listing it as coming up.</p>';
  h += '<div class="grid grid-3"><div class="card"><h3>Total bills</h3><p class="big">' + state.bills.length + '</p></div>'
    + '<div class="card"><h3>Unpaid</h3><p class="big neg">' + unpaid.length + ' &middot; ' + money(unpaid.reduce((s, b) => s + (Number(b.amount) || 0), 0)) + '</p></div>'
    + '<div class="card"><h3>Paid</h3><p class="big pos">' + money(paidTotal) + '</p></div></div>';
  h += '<div class="card"><h2>Add a bill</h2><form class="form" data-form="bill">'
    + '<label>Name<input type="text" name="name" placeholder="Electricity" required></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Due day of month<input type="number" name="dueDay" min="1" max="31" value="1" required></label>'
    + '<label>Category<select name="category">' + catOptions('Utilities') + '</select></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add bill">Add bill</button></form></div>';
  if (!state.bills.length) { h += emptyBlock(); return h; }
  h += '<div class="card"><table><thead><tr><th>Bill</th><th>Category</th><th>Due day</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>';
  for (const b of state.bills.slice().sort((a, b) => Number(a.dueDay) - Number(b.dueDay))) {
    h += '<tr><td>' + esc(b.name) + (b.note ? '<br><span class="sub">' + esc(b.note) + '</span>' : '') + '</td><td>' + esc(b.category) + '</td><td>' + esc(b.dueDay) + '</td>'
      + '<td class="num">' + money(b.amount) + '</td><td>' + (b.paid ? '<span class="pill paid">Paid</span>' : '<span class="pill due">Unpaid</span>') + '</td>'
      + '<td><button type="button" class="small" data-action="toggle-paid" data-id="' + esc(b.id) + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button> '
      + '<button type="button" class="small secondary" data-action="edit" data-form="bill" data-id="' + esc(b.id) + '">Edit</button> '
      + '<button type="button" class="small warn" data-action="delete" data-coll="bills" data-id="' + esc(b.id) + '">Delete</button></td></tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

// ---------- Goals ----------
function viewGoals() {
  let h = '<h1>Goals</h1><p class="lede">What the household is saving towards. Add money to a goal as you set it aside, and the bar shows how close you are.</p>';
  h += '<div class="card"><h2>Add a goal</h2><form class="form" data-form="goal">'
    + '<label>Name<input type="text" name="name" placeholder="Emergency fund" required></label>'
    + '<label>Target (USD)<input type="number" name="target" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Already saved (USD)<input type="number" name="saved" min="0" step="0.01" value="0"></label>'
    + '<label>Deadline<input type="date" name="deadline"></label>'
    + '<label>Note<input type="text" name="note" placeholder="Why this goal matters"></label>'
    + '<button type="submit" data-label="Add goal">Add goal</button></form></div>';
  if (!state.goals.length) { h += emptyBlock(); return h; }
  h += '<div class="grid grid-2">';
  for (const g of state.goals) {
    const pct = Number(g.target) > 0 ? Math.min(100, Math.round((Number(g.saved) / Number(g.target)) * 100)) : 0;
    h += '<div class="card"><div class="row-between"><h2>' + esc(g.name) + '</h2><span>' + money(g.saved) + ' of ' + money(g.target) + '</span></div>'
      + '<div class="bar"><span class="amber" style="width:' + pct + '%"></span></div>'
      + '<p class="sub">' + pct + '% saved &middot; ' + money(Math.max(0, Number(g.target) - Number(g.saved))) + ' to go' + (g.deadline ? ' &middot; by ' + esc(g.deadline) : '') + '</p>'
      + (g.note ? '<p>' + esc(g.note) + '</p>' : '')
      + '<form class="form" data-form="goal-add"><input type="hidden" name="id" value="' + esc(g.id) + '">'
      + '<label>Add funds (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
      + '<button type="submit">Add funds</button></form>'
      + '<div class="row" style="margin-top:10px"><button type="button" class="small secondary" data-action="edit" data-form="goal" data-id="' + esc(g.id) + '">Edit</button>'
      + '<button type="button" class="small warn" data-action="delete" data-coll="goals" data-id="' + esc(g.id) + '">Delete</button></div></div>';
  }
  h += '</div>';
  return h;
}

// ---------- Debts ----------
function viewDebts() {
  const total = totalDebt(state);
  let h = '<h1>Debts</h1><p class="lede">What the household owes, and how fast it is being paid off. Record a payment and the balance falls by the same amount.</p>';
  h += '<div class="card"><h3>Total debt</h3><p class="big neg">' + money(total) + '</p></div>';
  h += '<div class="card"><h2>Add a debt</h2><form class="form" data-form="debt">'
    + '<label>Name<input type="text" name="name" placeholder="Credit card" required></label>'
    + '<label>Balance (USD)<input type="number" name="balance" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>APR (%)<input type="number" name="apr" min="0" step="0.1" placeholder="0.0"></label>'
    + '<label>Minimum payment (USD)<input type="number" name="minPayment" min="0" step="0.01" placeholder="0.00"></label>'
    + '<label>Paid this month (USD)<input type="number" name="paidThisMonth" min="0" step="0.01" value="0"></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add debt">Add debt</button></form></div>';
  if (!state.debts.length) { h += emptyBlock(); return h; }
  h += '<div class="grid grid-2">';
  for (const d of state.debts) {
    const totalD = (Number(d.balance) || 0) + (Number(d.paidThisMonth) || 0);
    const pct = totalD > 0 ? Math.round(((Number(d.paidThisMonth) || 0) / totalD) * 100) : 0;
    h += '<div class="card"><div class="row-between"><h2>' + esc(d.name) + '</h2><span>' + money(d.balance) + ' left</span></div>'
      + '<div class="bar"><span class="over" style="width:' + pct + '%"></span></div>'
      + '<p class="sub">APR ' + esc(d.apr) + '% &middot; minimum ' + money(d.minPayment) + ' a month &middot; ' + money(d.paidThisMonth) + ' paid in ' + esc(monthLabel(viewMonth)) + '</p>'
      + (d.note ? '<p>' + esc(d.note) + '</p>' : '')
      + '<form class="form" data-form="debt-pay"><input type="hidden" name="id" value="' + esc(d.id) + '">'
      + '<label>Record a payment (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
      + '<button type="submit">Record payment</button></form>'
      + '<div class="row" style="margin-top:10px"><button type="button" class="small secondary" data-action="edit" data-form="debt" data-id="' + esc(d.id) + '">Edit</button>'
      + '<button type="button" class="small warn" data-action="delete" data-coll="debts" data-id="' + esc(d.id) + '">Delete</button></div></div>';
  }
  h += '</div>';
  return h;
}

// ---------- Assets ----------
function viewAssets() {
  const total = totalAssets(state);
  let h = '<h1>Assets</h1><p class="lede">What the household owns, from the family home to the cash in the checking account. Values are estimates you keep up to date.</p>';
  h += '<div class="card"><h3>Total assets (with investments)</h3><p class="big">' + money(total) + '</p><p class="sub">Net worth: ' + money(total - totalDebt(state)) + ' after debts.</p></div>';
  h += '<div class="card"><h2>Add an asset</h2><form class="form" data-form="asset">'
    + '<label>Name<input type="text" name="name" placeholder="Family home" required></label>'
    + '<label>Value (USD)<input type="number" name="value" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Type<input type="text" name="type" placeholder="Property"></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add asset">Add asset</button></form></div>';
  if (!state.assets.length) { h += emptyBlock(); return h; }
  h += '<div class="card"><table><thead><tr><th>Asset</th><th>Type</th><th class="num">Value</th><th></th></tr></thead><tbody>';
  for (const a of state.assets) {
    h += '<tr><td>' + esc(a.name) + (a.note ? '<br><span class="sub">' + esc(a.note) + '</span>' : '') + '</td><td>' + esc(a.type || '—') + '</td><td class="num">' + money(a.value) + '</td>'
      + '<td><button type="button" class="small secondary" data-action="edit" data-form="asset" data-id="' + esc(a.id) + '">Edit</button> '
      + '<button type="button" class="small warn" data-action="delete" data-coll="assets" data-id="' + esc(a.id) + '">Delete</button></td></tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

// ---------- Investments ----------
function viewInvestments() {
  const total = state.investments.reduce((s, x) => s + (Number(x.value) || 0), 0);
  let h = '<h1>Investments</h1><p class="lede">Money put to work for the future. Update the value when a statement arrives, and keep the note about what it is for.</p>';
  h += '<div class="card"><h3>Total invested</h3><p class="big">' + money(total) + '</p></div>';
  h += '<div class="card"><h2>Add an investment</h2><form class="form" data-form="investment">'
    + '<label>Name<input type="text" name="name" placeholder="Broad index fund" required></label>'
    + '<label>Current value (USD)<input type="number" name="value" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Type<input type="text" name="type" placeholder="Index fund"></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add investment">Add investment</button></form></div>';
  if (!state.investments.length) { h += emptyBlock(); return h; }
  h += '<div class="card"><table><thead><tr><th>Investment</th><th>Type</th><th class="num">Value</th><th></th></tr></thead><tbody>';
  for (const x of state.investments) {
    h += '<tr><td>' + esc(x.name) + (x.note ? '<br><span class="sub">' + esc(x.note) + '</span>' : '') + '</td><td>' + esc(x.type || '—') + '</td><td class="num">' + money(x.value) + '</td>'
      + '<td><button type="button" class="small secondary" data-action="edit" data-form="investment" data-id="' + esc(x.id) + '">Edit</button> '
      + '<button type="button" class="small warn" data-action="delete" data-coll="investments" data-id="' + esc(x.id) + '">Delete</button></td></tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

// ---------- Savings ----------
function viewSavings() {
  const total = state.savings.reduce((s, x) => s + (Number(x.balance) || 0), 0);
  let h = '<h1>Savings</h1><p class="lede">Named pots of saved money. A savings pot and a goal can describe the same money — the goal says where it is heading, the pot says where it sits.</p>';
  h += '<div class="card"><h3>Total in savings pots</h3><p class="big">' + money(total) + '</p></div>';
  h += '<div class="card"><h2>Add a savings pot</h2><form class="form" data-form="saving">'
    + '<label>Name<input type="text" name="name" placeholder="Emergency savings" required></label>'
    + '<label>Balance (USD)<input type="number" name="balance" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Goal (USD)<input type="number" name="goal" min="0" step="0.01" placeholder="0.00"></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add savings pot">Add savings pot</button></form></div>';
  if (!state.savings.length) { h += emptyBlock(); return h; }
  h += '<div class="grid grid-2">';
  for (const s of state.savings) {
    const pct = Number(s.goal) > 0 ? Math.min(100, Math.round((Number(s.balance) / Number(s.goal)) * 100)) : 0;
    h += '<div class="card"><div class="row-between"><h2>' + esc(s.name) + '</h2><span>' + money(s.balance) + (Number(s.goal) > 0 ? ' of ' + money(s.goal) : '') + '</span></div>'
      + (Number(s.goal) > 0 ? '<div class="bar"><span style="width:' + pct + '%"></span></div><p class="sub">' + pct + '% of goal</p>' : '')
      + (s.note ? '<p>' + esc(s.note) + '</p>' : '')
      + '<form class="form" data-form="saving-add"><input type="hidden" name="id" value="' + esc(s.id) + '">'
      + '<label>Add funds (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
      + '<button type="submit">Add funds</button></form>'
      + '<div class="row" style="margin-top:10px"><button type="button" class="small secondary" data-action="edit" data-form="saving" data-id="' + esc(s.id) + '">Edit</button>'
      + '<button type="button" class="small warn" data-action="delete" data-coll="savings" data-id="' + esc(s.id) + '">Delete</button></div></div>';
  }
  h += '</div>';
  return h;
}

// ---------- Income ----------
function viewIncome() {
  const total = monthIncome(state, viewMonth);
  let h = '<h1>Income</h1><p class="lede">Money coming into the household. Record each source with its date, and the dashboard totals update at once.</p>';
  h += monthNav();
  h += '<div class="card"><h3>Income — ' + esc(monthLabel(viewMonth)) + '</h3><p class="big pos">' + money(total) + '</p></div>';
  h += '<div class="card"><h2>Add income</h2><form class="form" data-form="income">'
    + '<label>Source<input type="text" name="source" placeholder="Source of income" required></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Date<input type="date" name="date" value="' + viewMonth + '-01" required></label>'
    + '<label>Note<input type="text" name="note" placeholder="Optional note"></label>'
    + '<button type="submit" data-label="Add income">Add income</button></form></div>';
  if (!state.income.length) { h += emptyBlock(); return h; }
  h += '<div class="card"><table><thead><tr><th>Date</th><th>Source</th><th class="num">Amount</th><th></th></tr></thead><tbody>';
  for (const i of state.income.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))) {
    h += '<tr><td>' + esc(i.date) + '</td><td>' + esc(i.source) + (i.note ? '<br><span class="sub">' + esc(i.note) + '</span>' : '') + '</td><td class="num pos">' + money(i.amount) + '</td>'
      + '<td><button type="button" class="small secondary" data-action="edit" data-form="income" data-id="' + esc(i.id) + '">Edit</button> '
      + '<button type="button" class="small warn" data-action="delete" data-coll="income" data-id="' + esc(i.id) + '">Delete</button></td></tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

// ---------- Reports ----------
function viewReports() {
  const inc = monthIncome(state, viewMonth);
  const spend = monthSpending(state, viewMonth);
  const history = state.history || [];
  let h = '<h1>Reports</h1><p class="lede">The month in numbers: where the money came from, where it went, and how this month compares with the months before it.</p>';
  h += monthNav();
  if (!hasData()) { h += emptyBlock(); return h; }
  h += '<div class="grid grid-3"><div class="card"><h3>Income</h3><p class="big pos">' + money(inc) + '</p></div>'
    + '<div class="card"><h3>Spending</h3><p class="big neg">' + money(spend) + '</p></div>'
    + '<div class="card"><h3>Saved (income minus spending)</h3><p class="big">' + money(inc - spend) + '</p></div></div>';
  h += '<div class="grid grid-2"><div class="card"><h2>Cash flow — last 6 months</h2>'
    + cashflowChart(history, viewMonth, inc, spend) + '</div>'
    + '<div class="card"><h2>Savings trend — last 6 months</h2>'
    + savingsLineChart(history, viewMonth, Math.max(0, inc - spend)) + '</div></div>';
  const cats = CATEGORIES.filter((c) => c !== 'Income' && c !== 'Other');
  const items = cats.map((c) => ({ label: c, spent: categorySpent(state, c, viewMonth), limit: 0 }));
  const spentCats = items.filter((i) => i.spent > 0).sort((a, b) => b.spent - a.spent);
  h += '<div class="card"><h2>Spending by category — ' + esc(monthLabel(viewMonth)) + '</h2>';
  if (!spentCats.length) h += '<p class="sub">No spending recorded this month.</p>';
  else {
    h += '<table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead><tbody>';
    for (const it of spentCats) {
      h += '<tr><td>' + esc(it.label) + '</td><td class="num">' + money(it.spent) + '</td><td class="num">' + (spend > 0 ? Math.round((it.spent / spend) * 100) : 0) + '%</td></tr>';
    }
    h += '</tbody></table>';
  }
  h += '</div>';
  h += '<div class="card"><h2>Monthly history</h2><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th></tr></thead><tbody>';
  const histRows = history.slice().sort((a, b) => String(b.month).localeCompare(String(a.month)));
  for (const r of histRows) {
    h += '<tr><td>' + esc(monthLabel(r.month)) + '</td><td class="num">' + money(r.income) + '</td><td class="num">' + money(r.spending) + '</td><td class="num pos">' + money(r.income - r.spending) + '</td></tr>';
  }
  h += '<tr><td><strong>' + esc(monthLabel(viewMonth)) + ' (current)</strong></td><td class="num"><strong>' + money(inc) + '</strong></td><td class="num"><strong>' + money(spend) + '</strong></td><td class="num pos"><strong>' + money(inc - spend) + '</strong></td></tr>';
  h += '</tbody></table><p class="sub">History months come from the household record. Loading the sample household fills May to October 2026.</p></div>';
  return h;
}

// ---------- Recurring ----------
function viewRecurring() {
  let h = '<h1>Recurring</h1><p class="lede">The payments and income that repeat every month. Post one when it happens, and its next date moves forward a month.</p>';
  h += '<div class="card"><h2>Add a recurring rule</h2><form class="form" data-form="recurring">'
    + '<label>Name<input type="text" name="name" placeholder="Rent" required></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<label>Frequency<select name="frequency"><option>Monthly</option><option>Weekly</option><option>Yearly</option></select></label>'
    + '<label>Next date<input type="date" name="nextDate" value="' + viewMonth + '-01" required></label>'
    + '<label>Category<select name="category">' + catOptions('Housing') + '</select></label>'
    + '<label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>'
    + '<button type="submit" data-label="Add recurring rule">Add recurring rule</button></form></div>';
  if (!state.recurring.length) { h += emptyBlock(); return h; }
  h += '<div class="card"><table><thead><tr><th>Name</th><th>Category</th><th>Frequency</th><th>Next date</th><th class="num">Amount</th><th></th></tr></thead><tbody>';
  for (const r of state.recurring) {
    h += '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.category) + '</td><td>' + esc(r.frequency) + '</td><td>' + esc(r.nextDate) + '</td>'
      + '<td class="num ' + (r.type === 'income' ? 'pos' : 'neg') + '">' + money(r.amount) + '</td>'
      + '<td><button type="button" class="small" data-action="post-recurring" data-id="' + esc(r.id) + '">Post now</button> '
      + '<button type="button" class="small secondary" data-action="edit" data-form="recurring" data-id="' + esc(r.id) + '">Edit</button> '
      + '<button type="button" class="small warn" data-action="delete" data-coll="recurring" data-id="' + esc(r.id) + '">Delete</button></td></tr>';
  }
  h += '</tbody></table><p class="sub">Posting a rule records a transaction for its next date and moves the next date one month ahead (weekly rules move one week ahead).</p></div>';
  return h;
}

// ---------- Settings ----------
function viewSettings() {
  let h = '<h1>Settings</h1><p class="lede">Household details and the dangerous buttons, kept in one place so they are easy to find and hard to press by accident.</p>';
  h += '<div class="card"><h2>Household</h2><form class="form" data-form="settings">'
    + '<label>Household name<input type="text" name="household" value="' + esc(state.household) + '" required></label>'
    + '<label>Currency<select name="currency"><option value="USD">USD — US dollars</option></select></label>'
    + '<label>Current month<input type="month" name="month" value="' + esc(state.month || CURRENT_MONTH) + '" required></label>'
    + '<button type="submit">Save settings</button></form>'
    + '<p class="sub">The current month is the month the Dashboard, Transactions, Budgets, Income and Reports open on.</p></div>';
  h += '<div class="card"><h2>Sample data</h2><p>Load a realistic November 2026 household — $7,400 of income, rent, groceries, bills, goals, debts and savings — so you can explore every section. This replaces the data currently stored in this browser.</p>'
    + loadSampleButton() + '</div>';
  h += '<div class="card"><h2>Backup</h2><p>Export a JSON backup of everything, or go to Import / Export to bring a backup back.</p>'
    + '<p><a class="btn" href="#/import-export">Go to Import / Export</a></p></div>';
  h += '<div class="card"><h2>Delete all data</h2><p>This erases every transaction, envelope, budget, bill, goal, debt, asset, investment, saving and recurring rule stored in this browser. It cannot be undone — export a backup first if you want to keep a copy.</p>'
    + '<button type="button" class="warn" data-action="clear-all">Delete all data</button></div>';
  h += '<div class="card"><h2>About this site</h2><p>Arunika Household stores everything in this browser only, under the key <code>' + esc(STORAGE_KEY) + '</code>. It makes no network request, sets no cookie, runs no service worker and shows no ads. It works offline from its own files, on a desktop and on a phone.</p></div>';
  return h;
}

// ---------- Import / Export ----------
function viewImportExport() {
  let h = '<h1>Import / Export</h1><p class="lede">Your data is a file you own. Export it to move to another browser, or import a backup you exported earlier.</p>';
  h += '<div class="grid grid-2">';
  h += '<div class="card"><h2>Export</h2><p>Download everything — income, transactions, envelopes, budgets, bills, goals, debts, assets, investments, savings, recurring rules and monthly history — as one JSON file.</p>'
    + '<button type="button" data-action="export">Download JSON backup</button>'
    + '<p class="sub">The file is named arunika-household-backup.json. Keep it somewhere safe; it is the only copy outside this browser.</p></div>';
  h += '<div class="card"><h2>Import</h2><p>Choose a JSON backup exported from this site. Importing replaces everything currently stored in this browser.</p>'
    + '<form data-form="import"><label>Backup file<input type="file" name="file" accept=".json,application/json" required></label>'
    + '<p><button type="submit">Import backup</button></p></form>'
    + '<p class="sub">Only files exported from Arunika Household are accepted. Anything else is refused with a message.</p></div>';
  h += '</div>';
  h += '<div class="card"><h2>Sample data</h2><p>Load the realistic November 2026 sample household instead. This replaces the data currently stored in this browser.</p>'
    + loadSampleButton() + '</div>';
  h += '<div class="card"><h2>Delete all data</h2><p>Erase everything stored in this browser. Export a backup first if you want to keep a copy.</p>'
    + '<button type="button" class="warn" data-action="clear-all">Delete all data</button></div>';
  return h;
}

// ---------- Router ----------
const ROUTES = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  envelopes: viewEnvelopes,
  budgets: viewBudgets,
  bills: viewBills,
  goals: viewGoals,
  debts: viewDebts,
  assets: viewAssets,
  investments: viewInvestments,
  savings: viewSavings,
  income: viewIncome,
  reports: viewReports,
  recurring: viewRecurring,
  settings: viewSettings,
  'import-export': viewImportExport,
};

function route() {
  const hash = location.hash || '#/dashboard';
  const name = hash.replace(/^#\//, '').split('/')[0] || 'dashboard';
  return ROUTES[name] ? name : 'dashboard';
}

function render() {
  const name = route();
  editing = { form: null, id: null };
  document.querySelectorAll('.sidenav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
  app.innerHTML = ROUTES[name]();
}

// ---------- Events ----------
function downloadBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'arunika-household-backup.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function loadSample() {
  if (hasData() && !window.confirm('This replaces the data currently stored in this browser with the sample household. Continue?')) return;
  state = buildSampleData();
  viewMonth = state.month;
  save();
  render();
  window.scrollTo(0, 0);
}

function postRecurring(id) {
  const r = state.recurring.find((x) => x.id === id);
  if (!r) return;
  state.transactions.push({
    id: uid(), date: r.nextDate, description: r.name + ' (recurring)',
    category: r.category, envelope: '', amount: Number(r.amount) || 0, type: r.type, note: '',
  });
  const parts = String(r.nextDate).split('-');
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (r.frequency === 'Weekly') d.setDate(d.getDate() + 7);
  else if (r.frequency === 'Yearly') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  r.nextDate = d.toISOString().slice(0, 10);
  save();
  render();
}

app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'load-sample') loadSample();
  else if (action === 'clear-all') {
    if (window.confirm('Delete all data stored in this browser? This cannot be undone.')) {
      state = clearState();
      viewMonth = state.month;
      render();
    }
  } else if (action === 'export') downloadBackup();
  else if (action === 'month-prev') { viewMonth = shiftMonth(viewMonth, -1); render(); }
  else if (action === 'month-next') { viewMonth = shiftMonth(viewMonth, 1); render(); }
  else if (action === 'delete') {
    if (window.confirm('Delete this item?')) { deleteItem(btn.dataset.coll, btn.dataset.id); render(); }
  } else if (action === 'edit') startEdit(btn.dataset.form, btn.dataset.id);
  else if (action === 'toggle-paid') {
    const b = state.bills.find((x) => x.id === btn.dataset.id);
    if (b) { b.paid = !b.paid; save(); render(); }
  } else if (action === 'post-recurring') postRecurring(btn.dataset.id);
});

app.addEventListener('submit', (ev) => {
  const form = ev.target;
  if (!form.dataset || !form.dataset.form) return;
  ev.preventDefault();
  const kind = form.dataset.form;
  const fd = new FormData(form);
  if (kind === 'settings') {
    state.household = reqStr(form, 'household') || state.household;
    state.month = reqStr(form, 'month') || state.month;
    viewMonth = state.month;
    save(); render();
    return;
  }
  if (kind === 'goal-add') {
    const g = state.goals.find((x) => x.id === reqStr(form, 'id'));
    if (g) { g.saved = (Number(g.saved) || 0) + reqNum(form, 'amount'); save(); render(); }
    return;
  }
  if (kind === 'saving-add') {
    const s = state.savings.find((x) => x.id === reqStr(form, 'id'));
    if (s) { s.balance = (Number(s.balance) || 0) + reqNum(form, 'amount'); save(); render(); }
    return;
  }
  if (kind === 'debt-pay') {
    const d = state.debts.find((x) => x.id === reqStr(form, 'id'));
    if (d) {
      const amt = reqNum(form, 'amount');
      d.balance = Math.max(0, (Number(d.balance) || 0) - amt);
      d.paidThisMonth = (Number(d.paidThisMonth) || 0) + amt;
      save(); render();
    }
    return;
  }
  if (kind === 'import') {
    const file = fd.get('file');
    if (file && file.text) {
      file.text().then((text) => {
        try {
          const parsed = JSON.parse(text);
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.income)) {
            window.alert('That file is not an Arunika Household backup.');
            return;
          }
          const base = buildSampleData();
          state = Object.assign(base, parsed);
          viewMonth = state.month || CURRENT_MONTH;
          save(); render();
          window.alert('Backup imported.');
        } catch (e) {
          window.alert('That file could not be read as JSON.');
        }
      });
    }
    return;
  }
  const builders = {
    transaction: () => ({ date: reqStr(form, 'date'), description: reqStr(form, 'description'), type: reqStr(form, 'type'), category: reqStr(form, 'category'), envelope: reqStr(form, 'envelope'), amount: reqNum(form, 'amount'), note: reqStr(form, 'note') }),
    envelope: () => ({ name: reqStr(form, 'name'), budgeted: reqNum(form, 'budgeted'), color: reqStr(form, 'color'), note: reqStr(form, 'note') }),
    budget: () => ({ category: reqStr(form, 'category'), limit: reqNum(form, 'limit'), month: reqStr(form, 'month'), note: reqStr(form, 'note') }),
    bill: () => ({ name: reqStr(form, 'name'), amount: reqNum(form, 'amount'), dueDay: reqNum(form, 'dueDay'), category: reqStr(form, 'category'), note: reqStr(form, 'note'), paid: false }),
    goal: () => ({ name: reqStr(form, 'name'), target: reqNum(form, 'target'), saved: reqNum(form, 'saved'), deadline: reqStr(form, 'deadline'), note: reqStr(form, 'note') }),
    debt: () => ({ name: reqStr(form, 'name'), balance: reqNum(form, 'balance'), apr: reqNum(form, 'apr'), minPayment: reqNum(form, 'minPayment'), paidThisMonth: reqNum(form, 'paidThisMonth'), note: reqStr(form, 'note') }),
    asset: () => ({ name: reqStr(form, 'name'), value: reqNum(form, 'value'), type: reqStr(form, 'type'), note: reqStr(form, 'note') }),
    investment: () => ({ name: reqStr(form, 'name'), value: reqNum(form, 'value'), type: reqStr(form, 'type'), note: reqStr(form, 'note') }),
    saving: () => ({ name: reqStr(form, 'name'), balance: reqNum(form, 'balance'), goal: reqNum(form, 'goal'), note: reqStr(form, 'note') }),
    income: () => ({ source: reqStr(form, 'source'), amount: reqNum(form, 'amount'), date: reqStr(form, 'date'), note: reqStr(form, 'note') }),
    recurring: () => ({ name: reqStr(form, 'name'), amount: reqNum(form, 'amount'), frequency: reqStr(form, 'frequency'), nextDate: reqStr(form, 'nextDate'), category: reqStr(form, 'category'), type: reqStr(form, 'type') }),
  };
  const build = builders[kind];
  if (!build) return;
  upsert(kind, build());
  resetForm(form);
  render();
});

window.addEventListener('hashchange', render);
render();
