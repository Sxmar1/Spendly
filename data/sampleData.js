// this file gives the app some starting transactions
// so the screens are not empty the first time you open the app
import { getCurrentMonthKey } from '../utils/helpers';

// this makes a date inside the current month (for example day 3 -> "2026-12-03")
// if the day is in the future we use today instead
function dayThisMonth(day) {
  const today = new Date().getDate();
  const safeDay = Math.min(day, today);
  return getCurrentMonthKey() + '-' + String(safeDay).padStart(2, '0');
}

export const SAMPLE_TRANSACTIONS = [
  { id: '1', type: 'income', amount: 2400, category: 'Salary', date: dayThisMonth(1), note: 'Part-time job pay' },
  { id: '2', type: 'expense', amount: 850, category: 'Bills', date: dayThisMonth(1), note: 'Rent share' },
  { id: '3', type: 'expense', amount: 92.45, category: 'Groceries', date: dayThisMonth(3), note: 'No Frills' },
  { id: '4', type: 'expense', amount: 156, category: 'Transportation', date: dayThisMonth(4), note: 'Presto monthly pass' },
  { id: '5', type: 'expense', amount: 64.99, category: 'Shopping', date: dayThisMonth(6), note: 'New hoodie' },
  { id: '6', type: 'expense', amount: 18.5, category: 'Entertainment', date: dayThisMonth(7), note: 'Movie night' },
  { id: '7', type: 'income', amount: 150, category: 'Freelance', date: dayThisMonth(8), note: 'Logo design' },
  { id: '8', type: 'expense', amount: 55.2, category: 'Groceries', date: dayThisMonth(10), note: 'Walmart' },
  { id: '9', type: 'expense', amount: 75, category: 'Bills', date: dayThisMonth(12), note: 'Phone bill' },
];
