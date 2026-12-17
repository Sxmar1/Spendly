import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTodayString } from './helpers';

const FRANKFURTER_URL = 'https://api.frankfurter.dev/v1';
const ZENQUOTES_URL = 'https://zenquotes.io/api';

// This is the part where we call the internet with fetch and turn the answer into JSON
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Server answered ' + response.status);
  }
  const data = await response.json();
  return data;
}

// This is the part where we get the rate to change one currency into another
export async function getExchangeRate(from, to) {
  if (from === to) {
    return { rate: 1, date: getTodayString() };
  }
  const url = FRANKFURTER_URL + '/latest?from=' + from + '&to=' + to;
  const data = await fetchJson(url);
  if (!data.rates || !data.rates[to]) {
    throw new Error('No rate for ' + to);
  }
  return { rate: data.rates[to], date: data.date };
}

// This is the part where we get today's rates for a list of currencies, or the saved ones if we are offline
export async function getLatestRates(base, symbols) {
  const others = symbols.filter((code) => code !== base);
  const cacheKey = 'spendly_rates_' + base;
  try {
    const url = FRANKFURTER_URL + '/latest?from=' + base + '&to=' + others.join(',');
    const data = await fetchJson(url);
    const result = { rates: data.rates, date: data.date, offline: false };
    await AsyncStorage.setItem(cacheKey, JSON.stringify(result));
    return result;
  } catch (error) {
    const saved = await AsyncStorage.getItem(cacheKey);
    if (saved) {
      const savedResult = JSON.parse(saved);
      savedResult.offline = true;
      return savedResult;
    }
    throw error;
  }
}

const BACKUP_QUOTES = [
  { q: 'Do not save what is left after spending, but spend what is left after saving.', a: 'Warren Buffett' },
  { q: 'Beware of little expenses. A small leak will sink a great ship.', a: 'Benjamin Franklin' },
  { q: 'A budget is telling your money where to go instead of wondering where it went.', a: 'Dave Ramsey' },
  { q: 'It is not your salary that makes you rich, it is your spending habits.', a: 'Charles A. Jaffe' },
  { q: 'The habit of saving is itself an education.', a: 'T.T. Munger' },
  { q: 'Too many people spend money they earned to buy things they do not want to impress people they do not like.', a: 'Will Rogers' },
  { q: 'Wealth consists not in having great possessions, but in having few wants.', a: 'Epictetus' },
];

const QUOTE_KEY = 'spendly_quote';

// This is the part where we pick a backup quote when there is no internet (a different one each day)
function backupQuote(offset = 0) {
  const day = Math.floor(Date.now() / 86400000);
  const index = (day + offset) % BACKUP_QUOTES.length;
  const quote = BACKUP_QUOTES[index];
  return { q: quote.q, a: quote.a, fromApi: false };
}

// This is the part where we get today's quote from the phone if we already have it, or from ZenQuotes
export async function getQuoteOfTheDay() {
  const today = getTodayString();

  try {
    const saved = await AsyncStorage.getItem(QUOTE_KEY);
    if (saved) {
      const savedQuote = JSON.parse(saved);
      if (savedQuote.date === today) {
        return savedQuote;
      }
    }
  } catch (error) {
    console.log('No saved quote yet', error);
  }

  try {
    const data = await fetchJson(ZENQUOTES_URL + '/today');
    const quote = { q: data[0].q, a: data[0].a, date: today, fromApi: true };
    await AsyncStorage.setItem(QUOTE_KEY, JSON.stringify(quote));
    return quote;
  } catch (error) {
    return backupQuote();
  }
}

let refreshCount = 0;

// This is the part where we get a new random quote when the user taps refresh
export async function getRandomQuote() {
  refreshCount = refreshCount + 1;
  try {
    const data = await fetchJson(ZENQUOTES_URL + '/random');
    if (data[0].q.includes('Too many requests')) {
      return backupQuote(refreshCount);
    }
    return { q: data[0].q, a: data[0].a, fromApi: true };
  } catch (error) {
    return backupQuote(refreshCount);
  }
}
