// this file holds small helper functions that many screens share
// keeping them here means we only write the maths once
import { Platform, ToastAndroid, Alert } from 'react-native';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// this turns a number like 12.5 into "$12.50" (and -5 into "-$5.00")
export function formatMoney(amount, currencySymbol = '$') {
  const number = Number(amount);
  const sign = number < 0 ? '-' : '';
  return sign + currencySymbol + Math.abs(number).toFixed(2);
}

// this gets the currency symbol from the store
// Kris's Settings screen will save it in state.settings.currencySymbol
// until that exists we just use "$"
export function getCurrencySymbol(state) {
  if (state.settings && state.settings.currencySymbol) {
    return state.settings.currencySymbol;
  }
  return '$';
}

// this returns today's date as text like "2026-12-15"
export function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// this returns the current month as text like "2026-12"
export function getCurrentMonthKey() {
  return getTodayString().substring(0, 7);
}

// this returns the current month as a nice title like "December 2026"
export function getCurrentMonthName() {
  const today = new Date();
  return MONTH_NAMES[today.getMonth()] + ' ' + today.getFullYear();
}

// this checks that a date was typed in the YYYY-MM-DD format
export function isValidDate(dateString) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
}

// this keeps only the transactions from the current month
export function getThisMonthTransactions(transactions) {
  const monthKey = getCurrentMonthKey();
  return transactions.filter((item) => item.date.startsWith(monthKey));
}

// this adds up all income and all expenses in a list
export function getTotals(transactions) {
  let income = 0;
  let expenses = 0;
  transactions.forEach((item) => {
    if (item.type === 'income') {
      income = income + item.amount;
    } else {
      expenses = expenses + item.amount;
    }
  });
  return { income: income, expenses: expenses };
}

// this adds up how much was spent in each expense category
// example result: { Groceries: 120, Bills: 300 }
// Kris can reuse this for the Insights charts
export function getSpendingByCategory(transactions) {
  const totals = {};
  transactions.forEach((item) => {
    if (item.type === 'expense') {
      if (!totals[item.category]) {
        totals[item.category] = 0;
      }
      totals[item.category] = totals[item.category] + item.amount;
    }
  });
  return totals;
}

// this sorts transactions so the newest date is first
export function sortNewestFirst(transactions) {
  return [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}

// this makes a unique id for each new transaction
export function makeId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// this shows a quick message to the user (Week 11)
// Android gets a Toast at the bottom, iOS gets a small Alert
export function showMessage(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Spendly', message);
  }
}
