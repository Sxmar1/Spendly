import { Platform, ToastAndroid, Alert } from 'react-native';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// This is the part where we turn a number like 1234.5 into "$1,234.50" (and -5 into "-$5.00")
export function formatMoney(amount, currencySymbol = '$') {
  const number = Number(amount);

  let sign = '';
  if (number < 0) {
    sign = '-';
  }

  const parts = Math.abs(number).toFixed(2).split('.');
  const digits = parts[0];
  const cents = parts[1];

  let whole = '';
  let count = 0;
  for (let i = digits.length - 1; i >= 0; i--) {
    whole = digits[i] + whole;
    count = count + 1;
    if (count % 3 === 0 && i > 0) {
      whole = ',' + whole;
    }
  }

  return sign + currencySymbol + whole + '.' + cents;
}

// This is the part where we get the currency symbol the user picked on the Profile screen
export function getCurrencySymbol(state) {
  if (state.settings && state.settings.currencySymbol) {
    return state.settings.currencySymbol;
  }
  return '$';
}

// This is the part where we get today's date as text like "2026-12-15"
export function getTodayString() {
  return dateToString(new Date());
}

// This is the part where we get the current month as text like "2026-12"
export function getCurrentMonthKey() {
  return getTodayString().substring(0, 7);
}

// This is the part where we get the current month as a title like "December 2026"
export function getCurrentMonthName() {
  const today = new Date();
  return MONTH_NAMES[today.getMonth()] + ' ' + today.getFullYear();
}

// This is the part where we check the date looks like YYYY-MM-DD and is a real day on the calendar
export function isValidDate(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }
  const rebuilt = dateToString(stringToDate(dateString));
  return rebuilt === dateString;
}

// This is the part where we turn a Date into text like "2026-12-15"
export function dateToString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// This is the part where we turn text like "2026-12-15" back into a Date
export function stringToDate(dateString) {
  const parts = dateString.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return new Date(year, month, day);
}

// This is the part where we count how many days are left in this month, counting today
export function getDaysLeftInMonth() {
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return lastDay - today.getDate() + 1;
}

// This is the part where we turn a price into how long the user has to work to pay for it
export function formatWorkTime(amount, hourlyWage) {
  if (!hourlyWage || hourlyWage <= 0) {
    return '';
  }

  const hours = amount / hourlyWage;

  if (hours < 1) {
    let minutes = Math.round(hours * 60);
    if (minutes < 1) {
      minutes = 1;
    }
    return minutes + ' min of work';
  }

  const roundedHours = Math.round(hours * 10) / 10;
  return roundedHours + ' hrs of work';
}

// This is the part where we keep only the transactions from the current month
export function getThisMonthTransactions(transactions) {
  const monthKey = getCurrentMonthKey();
  return transactions.filter((item) => item.date.startsWith(monthKey));
}

// This is the part where we add up all the income, expenses and savings in a list
export function getTotals(transactions) {
  let income = 0;
  let expenses = 0;
  let savings = 0;
  transactions.forEach((item) => {
    if (item.type === 'income') {
      income = income + item.amount;
    } else if (item.type === 'savings') {
      savings = savings + item.amount;
    } else {
      expenses = expenses + item.amount;
    }
  });
  return { income: income, expenses: expenses, savings: savings };
}

// This is the part where we add up how much was spent in each expense category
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

// This is the part where we sort a copy of the transactions so the newest date is first
export function sortNewestFirst(transactions) {
  const copy = [...transactions];
  copy.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    // Same day: the one added most recently comes first
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
  return copy;
}

// This is the part where we round money to 2 decimals, for example 12.3456 becomes 12.35
export function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

// This is the part where we make a unique id from the time plus a random number
export function makeId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// This is the part where we ask "are you sure?" using the browser box on web and an Alert on phones
export function confirmAction(title, message, confirmText, onConfirm, onCancel) {
  function cancel() {
    if (onCancel) {
      onCancel();
    }
  }

  if (Platform.OS === 'web') {
    if (window.confirm(title + ': ' + message)) {
      onConfirm();
    } else {
      cancel();
    }
    return;
  }

  Alert.alert(
    title,
    message,
    [
      { text: 'Cancel', style: 'cancel', onPress: cancel },
      { text: confirmText, style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true, onDismiss: cancel }
  );
}

// This is the part where we show a quick message, a Toast on Android and an Alert on iOS
export function showMessage(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Spendly', message);
  }
}
