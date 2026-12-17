import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import { useThemedStyles } from '../hooks/useTheme';
import { RADIUS, FONT, SPACING } from '../constants/theme';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import { Button, ErrorText, Field, ModalSheet, PickerField } from './ui';
import {
  formatMoney,
  formatWorkTime,
  getCurrencySymbol,
  getThisMonthTransactions,
  getTotals,
  getSpendingByCategory,
} from '../utils/helpers';
import { checkAffordability } from '../utils/insights';
import { getExchangeRate } from '../utils/api';

const PRICE_CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP', 'INR'];

// This is the part where the user checks if they can afford something before buying it
function AffordCheckModal({
  visible,
  onClose,
  onLogPurchase,
  transactions,
  budget,
  goals,
  currency,
  hourlyWage,
  myCurrency,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);
  const [priceText, setPriceText] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [priceCurrency, setPriceCurrency] = useState(null);
  const [checking, setChecking] = useState(false);

  let shownCurrency = myCurrency;
  if (priceCurrency) {
    shownCurrency = priceCurrency;
  }

  // This is the part where we close the pop-up and clear the form for next time
  const close = () => {
    setPriceText('');
    setError('');
    setResult(null);
    setPriceCurrency(null);
    onClose();
  };

  // This is the part where we turn a price in another currency into the user's own currency
  const convertPrice = async (typedPrice) => {
    const answer = await getExchangeRate(shownCurrency, myCurrency);
    const rate = answer.rate;
    const price = Math.round(typedPrice * rate * 100) / 100;
    const text =
      shownCurrency + ' ' + typedPrice.toFixed(2) + ' is about ' +
      formatMoney(price, currency) + ' ' + myCurrency + " at today's rate (1 " +
      shownCurrency + ' = ' + rate.toFixed(4) + ' ' + myCurrency + ').';
    return { price: price, reason: { icon: '💱', text: text } };
  };

  // This is the part where we check the price against the budget and goals
  const handleCheck = async () => {
    const typedPrice = Number(priceText.trim().replace(',', '.'));
    if (priceText.trim() === '' || !Number.isFinite(typedPrice) || typedPrice <= 0) {
      setError('Please enter a price bigger than 0.');
      setResult(null);
      return;
    }
    setError('');

    let price = typedPrice;
    let conversionReason = null;
    if (shownCurrency !== myCurrency) {
      setChecking(true);
      try {
        const converted = await convertPrice(typedPrice);
        price = converted.price;
        conversionReason = converted.reason;
      } catch (e) {
        setChecking(false);
        setError("Couldn't get today's exchange rate. Check your internet, or switch the price to " + myCurrency + '.');
        return;
      }
      setChecking(false);
    }

    const thisMonth = getThisMonthTransactions(transactions);
    const spentByCategory = getSpendingByCategory(thisMonth);

    let categoryLimit = 0;
    if (budget.categoryLimits[category]) {
      categoryLimit = budget.categoryLimits[category];
    }
    let categorySpent = 0;
    if (spentByCategory[category]) {
      categorySpent = spentByCategory[category];
    }

    const answer = checkAffordability({
      price: price,
      category: category,
      monthlyLimit: budget.monthlyLimit,
      spentThisMonth: getTotals(thisMonth).expenses,
      categoryLimit: categoryLimit,
      categorySpent: categorySpent,
      goals: goals,
      transactions: transactions,
      currency: currency,
    });

    if (conversionReason) {
      answer.reasons.unshift(conversionReason);
    }

    const workTime = formatWorkTime(price, hourlyWage);
    if (workTime) {
      answer.reasons.push({ icon: '⏱', text: 'It costs you ' + workTime + '.' });
    }

    setResult({ ...answer, price: price });
  };

  // This is the part where we pick the title and colours for the answer
  let verdictTitle = '';
  let verdictColor = colors.text;
  let verdictBack = colors.card;
  if (result) {
    if (result.verdict === 'good') {
      verdictTitle = '✅ You can afford this';
      verdictColor = colors.income;
      verdictBack = colors.primarySoft;
    } else if (result.verdict === 'careful') {
      verdictTitle = '🤔 You can, but be careful';
      verdictColor = colors.warning;
      verdictBack = colors.warningSoft;
    } else {
      verdictTitle = "🚫 You can't really afford this";
      verdictColor = colors.expense;
      verdictBack = colors.expenseSoft;
    }
  }

  // This is the part where we log the purchase and close the pop-up
  const logPurchase = () => {
    const price = result.price;
    close();
    onLogPurchase(price, category);
  };

  const currencyItems = PRICE_CURRENCIES.map((code) => {
    return { label: code, value: code };
  });
  const categoryItems = EXPENSE_CATEGORIES.map((item) => {
    return { label: item, value: item };
  });

  return (
    <ModalSheet visible={visible} onClose={close} title="🤔 Can I afford it?">
      <Text style={styles.hint}>Check before you buy. Nothing is saved unless you log it.</Text>

      {/* This is the part where the user types the price and picks its currency */}
      <View style={styles.priceRow}>
        <Field
          label="Price"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={priceText}
          onChangeText={(value) => {
            setPriceText(value);
            setResult(null);
          }}
          inputStyle={styles.priceInput}
          style={{ flex: 1.3 }}
        />
        <PickerField
          label="Price is in"
          selectedValue={shownCurrency}
          onValueChange={(value) => {
            setPriceCurrency(value);
            setResult(null);
          }}
          items={currencyItems}
          style={{ flex: 1, marginLeft: SPACING.sm }}
        />
      </View>

      <PickerField
        label="Category"
        selectedValue={category}
        onValueChange={(value) => {
          setCategory(value);
          setResult(null);
        }}
        items={categoryItems}
      />

      <ErrorText text={error} />

      {/* This is the part where we show the answer and all the reasons */}
      {result ? (
        <View style={[styles.result, { backgroundColor: verdictBack }]}>
          <Text style={[styles.verdict, { color: verdictColor }]}>{verdictTitle}</Text>
          {result.reasons.map((reason, index) => (
            <View key={index} style={styles.reasonRow}>
              <Text style={styles.reasonIcon}>{reason.icon}</Text>
              <Text style={styles.reason}>{reason.text}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* This is the part where the buttons change after the check is done */}
      {result ? (
        <View>
          <Button
            title={'I bought it · log ' + formatMoney(result.price, currency)}
            icon="add-circle-outline"
            onPress={logPurchase}
          />
          <Button title="Check something else" variant="ghost" onPress={() => setResult(null)} />
        </View>
      ) : (
        <Button title="Check" icon="search" onPress={handleCheck} loading={checking} />
      )}
    </ModalSheet>
  );
}

// This is the part where we read the money data from the Redux store
const mapStateToProps = (state) => {
  return {
    transactions: state.transactions.list,
    budget: state.budget,
    goals: state.goals.list,
    currency: getCurrencySymbol(state),
    hourlyWage: state.settings.hourlyWage,
    myCurrency: state.settings.currency,
  };
};

export default connect(mapStateToProps)(AffordCheckModal);

// This is the part where we set up the styles for the pop-up
const makeStyles = (colors) =>
  StyleSheet.create({
    hint: { fontSize: FONT.small, color: colors.subText },
    priceInput: { fontSize: 22, fontWeight: '700' },
    priceRow: { flexDirection: 'row' },
    result: { borderRadius: RADIUS.md, padding: SPACING.md + 2, marginTop: SPACING.lg },
    verdict: { fontSize: FONT.h3, fontWeight: '800', marginBottom: 8 },
    reasonRow: { flexDirection: 'row', marginVertical: 4 },
    reasonIcon: { width: 24, fontSize: 14 },
    reason: { flex: 1, fontSize: FONT.small + 1, color: colors.text, lineHeight: 20 },
  });
