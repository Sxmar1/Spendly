// Home / Dashboard screen
// shows this month's spending, income, remaining budget and the latest transactions
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import TransactionItem from '../components/TransactionItem';
import { COLORS } from '../constants/colors';
import {
  formatMoney,
  getCurrencySymbol,
  getCurrentMonthName,
  getThisMonthTransactions,
  getTotals,
  sortNewestFirst,
} from '../utils/helpers';

function HomeScreen({ navigation, transactions, monthlyLimit, currency }) {
  // this fades the top card in when the screen opens (Week 8 - Animations)
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  // this is where we work out the totals for this month only
  const thisMonth = getThisMonthTransactions(transactions);
  const totals = getTotals(thisMonth);

  // this is where we calculate the remaining monthly budget
  const remaining = monthlyLimit - totals.expenses;
  const isOverBudget = remaining < 0;

  // this picks the bar colour: green normally, yellow at 80%+, red when over
  let barColor = COLORS.primary;
  if (totals.expenses >= monthlyLimit * 0.8) {
    barColor = COLORS.warning;
  }
  if (isOverBudget) {
    barColor = COLORS.expense;
  }

  // this grabs the 5 newest transactions for the "Recent" list
  const recent = sortNewestFirst(transactions).slice(0, 5);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ---------- top summary card ---------- */}
      <Animated.View style={[styles.summaryCard, { opacity: fade }]}>
        <View style={styles.headerRow}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          <View>
            <Text style={styles.hello}>Welcome to Spendly 👋</Text>
            <Text style={styles.month}>{getCurrentMonthName()}</Text>
          </View>
        </View>

        <Text style={styles.label}>Spent this month</Text>
        <Text style={styles.bigNumber}>{formatMoney(totals.expenses, currency)}</Text>

        <ProgressBar
          progress={totals.expenses}
          min={0}
          max={monthlyLimit}
          barColor={barColor}
          backColor={COLORS.primaryDark}
          borderColor={COLORS.primaryDark}
        />
        <Text style={styles.limitText}>
          of {formatMoney(monthlyLimit, currency)} monthly budget
        </Text>
      </Animated.View>

      {/* ---------- three small boxes: income / remaining / net ---------- */}
      <View style={styles.boxRow}>
        <View style={styles.box}>
          <Text style={styles.boxLabel}>Income</Text>
          <Text style={[styles.boxValue, { color: COLORS.income }]}>
            {formatMoney(totals.income, currency)}
          </Text>
        </View>
        <View style={styles.box}>
          <Text style={styles.boxLabel}>{isOverBudget ? 'Over budget' : 'Remaining'}</Text>
          <Text
            style={[
              styles.boxValue,
              { color: isOverBudget ? COLORS.expense : COLORS.text },
            ]}
          >
            {formatMoney(Math.abs(remaining), currency)}
          </Text>
        </View>
        <View style={styles.box}>
          <Text style={styles.boxLabel}>Net</Text>
          <Text style={styles.boxValue}>
            {formatMoney(totals.income - totals.expenses, currency)}
          </Text>
        </View>
      </View>

      {/* ---------- add button ---------- */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('Add Transaction')}
      >
        <Text style={styles.addButtonText}>+ Add Transaction</Text>
      </TouchableOpacity>

      {/* ----- Kris: put the "Outstanding group balances" card here ----- */}
      {/* example: <GroupBalanceCard navigation={navigation} /> */}

      {/* ---------- recent transactions ---------- */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>

      {recent.length === 0 ? (
        <Text style={styles.empty}>No transactions yet. Tap "Add Transaction" to start!</Text>
      ) : (
        recent.map((item) => (
          <TransactionItem
            key={item.id}
            item={item}
            currency={currency}
            onPress={() => navigation.navigate('Add Transaction', { transaction: item })}
          />
        ))
      )}
    </ScrollView>
  );
}

// this connects the screen to the Redux store (Week 6)
// whatever we return here shows up as props on the screen
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  monthlyLimit: state.budget.monthlyLimit,
  currency: getCurrencySymbol(state),
});

export default connect(mapStateToProps)(HomeScreen);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  summaryCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    elevation: 4,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  logo: { width: 48, height: 48, borderRadius: 12, marginRight: 12 },
  hello: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  month: { color: COLORS.primaryLight, fontSize: 14 },
  label: { color: COLORS.primaryLight, fontSize: 14 },
  bigNumber: {
    color: 'white',
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  limitText: { color: COLORS.primaryLight, fontSize: 13, marginTop: 6 },
  boxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  box: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 10,
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  boxLabel: { fontSize: 12, color: COLORS.subText },
  boxValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.text, marginTop: 4 },
  addButton: {
    backgroundColor: COLORS.primaryDark,
    padding: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 16,
  },
  addButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 6,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  seeAll: { color: COLORS.primary, fontWeight: 'bold' },
  empty: { color: COLORS.subText, textAlign: 'center', marginTop: 20 },
});
