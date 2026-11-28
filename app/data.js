// data.js — categories and the optional sample household for Arunika Household.
// One clear job: describe the sample data a household can load with one click.
// The app starts empty; nothing here is shown until the user asks for it.
import { CURRENT_MONTH } from './store.js';

export const CATEGORIES = [
  'Housing', 'Groceries', 'Utilities', 'Transport', 'Dining',
  'Household', 'Health', 'Clothing', 'Fun', 'Debt', 'Income', 'Other',
];

export const ENVELOPE_COLORS = ['#0f4c4c', '#e8a33d', '#2e7d6b', '#8a5a2b', '#4a6fa5', '#7a4a6e', '#5b7a2e', '#a34d3d'];

// A realistic November 2026 household: two adults, one child, one car.
// Monthly income is $7,400. Every figure below is the sample household's own
// record, loaded only when the user clicks "Load sample household data".
export function buildSampleData() {
  const tx = (id, date, description, category, envelope, amount, type) => ({
    id, date, description, category, envelope, amount, type, note: '',
  });
  return {
    household: 'Arunika Household',
    currency: 'USD',
    month: CURRENT_MONTH,
    income: [
      { id: 's-inc-1', source: 'Salary — Maya', amount: 5800, date: '2026-11-03', note: 'Monthly salary, paid by bank transfer' },
      { id: 's-inc-2', source: 'Freelance design — Dimas', amount: 1100, date: '2026-11-12', note: 'Two logo projects for local shops' },
      { id: 's-inc-3', source: 'Bank interest', amount: 120, date: '2026-11-15', note: 'Interest on the savings account' },
      { id: 's-inc-4', source: 'Tax refund', amount: 180, date: '2026-11-19', note: 'Overpaid local tax, refunded' },
      { id: 's-inc-5', source: 'Weekend market stall', amount: 200, date: '2026-11-22', note: 'Sold home-baked goods at the Sunday market' },
    ],
    transactions: [
      tx('s-tx-01', '2026-11-01', 'Monthly rent', 'Housing', 'Housing', 1850, 'expense'),
      tx('s-tx-02', '2026-11-02', 'Monthly bus pass', 'Transport', 'Transport', 72, 'expense'),
      tx('s-tx-03', '2026-11-03', 'Weekly groceries — market', 'Groceries', 'Groceries', 142.60, 'expense'),
      tx('s-tx-04', '2026-11-04', 'Fuel', 'Transport', 'Transport', 48.20, 'expense'),
      tx('s-tx-05', '2026-11-05', 'Internet bill', 'Utilities', 'Utilities', 85, 'expense'),
      tx('s-tx-06', '2026-11-06', 'Dinner with family', 'Dining', 'Dining', 38.50, 'expense'),
      tx('s-tx-07', '2026-11-07', 'Weekly groceries — supermarket', 'Groceries', 'Groceries', 96.40, 'expense'),
      tx('s-tx-08', '2026-11-07', 'Credit card payment', 'Debt', 'Debt', 600, 'expense'),
      tx('s-tx-09', '2026-11-08', 'Phone bill', 'Utilities', 'Utilities', 118, 'expense'),
      tx('s-tx-10', '2026-11-09', 'Cleaning supplies', 'Household', 'Household', 86.40, 'expense'),
      tx('s-tx-11', '2026-11-10', 'Electricity bill', 'Utilities', 'Utilities', 142.80, 'expense'),
      tx('s-tx-12', '2026-11-11', 'Fuel', 'Transport', 'Transport', 52.60, 'expense'),
      tx('s-tx-13', '2026-11-12', 'Weekly groceries — market', 'Groceries', 'Groceries', 128.90, 'expense'),
      tx('s-tx-14', '2026-11-13', 'Lunch out', 'Dining', 'Dining', 52, 'expense'),
      tx('s-tx-15', '2026-11-14', 'Water bill', 'Utilities', 'Utilities', 64.50, 'expense'),
      tx('s-tx-16', '2026-11-15', 'Pharmacy', 'Health', 'Health', 42.90, 'expense'),
      tx('s-tx-17', '2026-11-16', 'Winter jacket — Dimas', 'Clothing', 'Clothing', 89.99, 'expense'),
      tx('s-tx-18', '2026-11-17', 'Dental checkup — Maya', 'Health', 'Health', 120, 'expense'),
      tx('s-tx-19', '2026-11-18', 'Weekly groceries — supermarket', 'Groceries', 'Groceries', 87.30, 'expense'),
      tx('s-tx-20', '2026-11-19', 'Fuel', 'Transport', 'Transport', 46.80, 'expense'),
      tx('s-tx-21', '2026-11-20', 'Dinner with friends', 'Dining', 'Dining', 44.75, 'expense'),
      tx('s-tx-22', '2026-11-21', 'Light bulbs and tools', 'Household', 'Household', 54.20, 'expense'),
      tx('s-tx-23', '2026-11-22', 'Movie night', 'Fun', 'Fun', 32, 'expense'),
      tx('s-tx-24', '2026-11-23', 'Weekly groceries — market', 'Groceries', 'Groceries', 154.20, 'expense'),
      tx('s-tx-25', '2026-11-24', 'Books for school', 'Fun', 'Fun', 27.50, 'expense'),
      tx('s-tx-26', '2026-11-25', 'Home insurance', 'Housing', 'Housing', 210, 'expense'),
      tx('s-tx-27', '2026-11-25', 'Dinner out', 'Dining', 'Dining', 61.20, 'expense'),
      tx('s-tx-28', '2026-11-26', 'Fuel', 'Transport', 'Transport', 44.10, 'expense'),
      tx('s-tx-29', '2026-11-27', 'Weekly groceries — supermarket', 'Groceries', 'Groceries', 74.10, 'expense'),
      tx('s-tx-30', '2026-11-28', 'Car loan payment', 'Debt', 'Debt', 310, 'expense'),
    ],
    envelopes: [
      { id: 's-env-1', name: 'Groceries', budgeted: 750, color: '#0f4c4c', note: 'Food for the whole household' },
      { id: 's-env-2', name: 'Dining', budgeted: 280, color: '#e8a33d', note: 'Eating out and takeaway' },
      { id: 's-env-3', name: 'Transport', budgeted: 320, color: '#2e7d6b', note: 'Fuel and bus passes' },
      { id: 's-env-4', name: 'Utilities', budgeted: 450, color: '#4a6fa5', note: 'Electricity, water, internet, phone' },
      { id: 's-env-5', name: 'Household', budgeted: 200, color: '#8a5a2b', note: 'Cleaning and small repairs' },
      { id: 's-env-6', name: 'Fun', budgeted: 150, color: '#7a4a6e', note: 'Movies, books and outings' },
      { id: 's-env-7', name: 'Clothing', budgeted: 150, color: '#5b7a2e', note: 'Clothes and shoes' },
      { id: 's-env-8', name: 'Health', budgeted: 250, color: '#a34d3d', note: 'Pharmacy and checkups' },
    ],
    budgets: [
      { id: 's-bud-1', category: 'Housing', limit: 2060, month: CURRENT_MONTH, note: 'Rent plus home insurance' },
      { id: 's-bud-2', category: 'Groceries', limit: 750, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-3', category: 'Utilities', limit: 450, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-4', category: 'Transport', limit: 320, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-5', category: 'Dining', limit: 280, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-6', category: 'Household', limit: 200, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-7', category: 'Health', limit: 250, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-8', category: 'Fun', limit: 150, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-9', category: 'Clothing', limit: 150, month: CURRENT_MONTH, note: '' },
      { id: 's-bud-10', category: 'Debt', limit: 910, month: CURRENT_MONTH, note: 'Credit card and car loan payments' },
    ],
    bills: [
      { id: 's-bill-1', name: 'Rent', amount: 1850, dueDay: 1, paid: true, category: 'Housing', note: 'Paid by bank transfer' },
      { id: 's-bill-2', name: 'Internet', amount: 85, dueDay: 5, paid: true, category: 'Utilities', note: '' },
      { id: 's-bill-3', name: 'Phone', amount: 118, dueDay: 8, paid: true, category: 'Utilities', note: '' },
      { id: 's-bill-4', name: 'Electricity', amount: 142.80, dueDay: 10, paid: true, category: 'Utilities', note: '' },
      { id: 's-bill-5', name: 'Water', amount: 64.50, dueDay: 14, paid: true, category: 'Utilities', note: '' },
      { id: 's-bill-6', name: 'Home insurance', amount: 210, dueDay: 25, paid: true, category: 'Housing', note: 'Monthly premium' },
      { id: 's-bill-7', name: 'Car loan', amount: 310, dueDay: 28, paid: true, category: 'Debt', note: 'Monthly instalment' },
    ],
    goals: [
      { id: 's-goal-1', name: 'Emergency fund', target: 10000, saved: 2410, deadline: '2027-12-31', note: 'Six months of essential spending' },
      { id: 's-goal-2', name: 'Family vacation', target: 3000, saved: 817, deadline: '2027-06-30', note: 'A week by the sea next summer' },
      { id: 's-goal-3', name: 'New laptop', target: 1800, saved: 650, deadline: '2027-03-31', note: 'For freelance design work' },
    ],
    debts: [
      { id: 's-debt-1', name: 'Credit card', balance: 1240, apr: 19.9, minPayment: 45, paidThisMonth: 600, note: 'Pay in full next month if possible' },
      { id: 's-debt-2', name: 'Car loan', balance: 8450, apr: 5.4, minPayment: 310, paidThisMonth: 310, note: '28 months left at this pace' },
    ],
    assets: [
      { id: 's-asset-1', name: 'Family home', value: 285000, type: 'Property', note: 'Estimated market value' },
      { id: 's-asset-2', name: 'Car', value: 14800, type: 'Vehicle', note: '2019 family car' },
      { id: 's-asset-3', name: 'Checking account', value: 6420, type: 'Cash', note: 'Day-to-day account' },
      { id: 's-asset-4', name: 'Emergency cash', value: 500, type: 'Cash', note: 'Cash kept at home' },
    ],
    investments: [
      { id: 's-inv-1', name: 'Broad index fund', value: 12400, type: 'Index fund', note: 'Monthly contribution of $300' },
      { id: 's-inv-2', name: 'Retirement account', value: 31200, type: 'Retirement', note: 'Employer plan, 8% of salary' },
    ],
    savings: [
      { id: 's-sav-1', name: 'Emergency savings', balance: 2410, goal: 10000, note: 'Same pot as the emergency fund goal' },
      { id: 's-sav-2', name: 'Vacation fund', balance: 817, goal: 3000, note: 'Same pot as the vacation goal' },
      { id: 's-sav-3', name: 'House repairs', balance: 5200, goal: 8000, note: 'Roof and plumbing reserve' },
    ],
    recurring: [
      { id: 's-rec-1', name: 'Rent', amount: 1850, frequency: 'Monthly', nextDate: '2026-12-01', category: 'Housing', type: 'expense' },
      { id: 's-rec-2', name: 'Internet', amount: 85, frequency: 'Monthly', nextDate: '2026-12-05', category: 'Utilities', type: 'expense' },
      { id: 's-rec-3', name: 'Phone', amount: 118, frequency: 'Monthly', nextDate: '2026-12-08', category: 'Utilities', type: 'expense' },
      { id: 's-rec-4', name: 'Streaming', amount: 16, frequency: 'Monthly', nextDate: '2026-12-10', category: 'Fun', type: 'expense' },
      { id: 's-rec-5', name: 'Gym', amount: 38, frequency: 'Monthly', nextDate: '2026-12-15', category: 'Health', type: 'expense' },
      { id: 's-rec-6', name: 'Home insurance', amount: 210, frequency: 'Monthly', nextDate: '2026-12-25', category: 'Housing', type: 'expense' },
    ],
    history: [
      { month: '2026-05', income: 7150, spending: 4780 },
      { month: '2026-06', income: 7280, spending: 4920 },
      { month: '2026-07', income: 7050, spending: 4650 },
      { month: '2026-08', income: 7400, spending: 5100 },
      { month: '2026-09', income: 7190, spending: 4810 },
      { month: '2026-10', income: 7320, spending: 4950 },
    ],
  };
}
