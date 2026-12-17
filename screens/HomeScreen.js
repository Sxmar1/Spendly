import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import TransactionItem from '../components/TransactionItem';
import AffordCheckModal from '../components/AffordCheckModal';
import QuoteCard from '../components/QuoteCard';
import SpinningLogo from '../components/SpinningLogo';
import { Button, Card, EmptyState, IconCircle, SectionHeader } from '../components/ui';
import { rateTransaction } from '../redux/actions';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT, cardStyle } from '../constants/theme';
import { CATEGORY_ICONS } from '../constants/categories';
import {
  formatMoney,
  getCurrencySymbol,
  getCurrentMonthName,
  getThisMonthTransactions,
  getTotals,
  sortNewestFirst,
} from '../utils/helpers';
import {
  getGroupBalances,
  getMoodHeadline,
  getMoodStats,
  getSafeToSpend,
  getUnratedExpenses,
  getWorthStats,
} from '../utils/insights';

// This is the part where we build the home screen
function HomeScreen({
  navigation,
  transactions,
  monthlyLimit,
  currency,
  hourlyWage,
  groups,
  name,
  onRate,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [showAfford, setShowAfford] = useState(false);

  // This is the part where we make one animated value for each of the 7 sections
  const section0 = useRef(new Animated.Value(0)).current;
  const section1 = useRef(new Animated.Value(0)).current;
  const section2 = useRef(new Animated.Value(0)).current;
  const section3 = useRef(new Animated.Value(0)).current;
  const section4 = useRef(new Animated.Value(0)).current;
  const section5 = useRef(new Animated.Value(0)).current;
  const section6 = useRef(new Animated.Value(0)).current;

  // This is the part where we start the animations one after another when the screen opens
  useEffect(() => {
    const fadeIn = (value) => {
      return Animated.timing(value, { toValue: 1, duration: 450, useNativeDriver: true });
    };

    Animated.stagger(90, [
      fadeIn(section0),
      fadeIn(section1),
      fadeIn(section2),
      fadeIn(section3),
      fadeIn(section4),
      fadeIn(section5),
      fadeIn(section6),
    ]).start();
  }, []);

  // This is the part where we turn an animated value into a fade and slide up style
  const slideUpStyle = (value) => {
    const moveY = value.interpolate({ inputRange: [0, 1], outputRange: [28, 0] });
    return {
      opacity: value,
      transform: [{ translateY: moveY }],
    };
  };

  // This is the part where we work out the totals for this month
  const thisMonth = getThisMonthTransactions(transactions);
  const totals = getTotals(thisMonth);

  // This is the part where we work out how much budget is left
  const safe = getSafeToSpend(monthlyLimit, totals.expenses);
  const hasBudget = safe.hasBudget;
  const remaining = safe.remaining;

  let isOverBudget = false;
  if (hasBudget && remaining < 0) {
    isOverBudget = true;
  }

  let percentUsed = 0;
  if (hasBudget) {
    percentUsed = Math.round((totals.expenses / monthlyLimit) * 100);
  }

  const net = totals.income - totals.expenses - totals.savings;

  // This is the part where we pick the colour of the budget bar
  let barColor = colors.heroText;
  if (hasBudget && totals.expenses >= monthlyLimit * 0.8) {
    barColor = colors.warning;
  }
  if (isOverBudget) {
    barColor = colors.expense;
  }

  // This is the part where we decide what the greeting says
  let greeting = 'Welcome 👋';
  if (name) {
    greeting = 'Hi, ' + name + ' 👋';
  }

  // This is the part where we decide what the safe to spend box shows
  let budgetUsedUp = false;
  if (isOverBudget || safe.perDay === 0) {
    budgetUsedUp = true;
  }

  let safeIcon = 'bulb-outline';
  if (budgetUsedUp) {
    safeIcon = 'hand-left-outline';
  }

  let dayWord = 'days';
  if (safe.daysLeft === 1) {
    dayWord = 'day';
  }

  // This is the part where we set up the remaining money box
  let remainingLabel = 'Remaining';
  let remainingColor = colors.text;
  let remainingBackground = colors.cardAlt;
  if (isOverBudget) {
    remainingLabel = 'Over budget';
    remainingColor = colors.expense;
    remainingBackground = colors.expenseSoft;
  }

  let remainingText = 'Not set';
  if (hasBudget) {
    remainingText = formatMoney(Math.abs(remaining), currency);
  }

  // This is the part where we get the 5 newest transactions and the expenses to rate
  const sorted = sortNewestFirst(transactions);
  const recent = sorted.slice(0, 5);
  const unrated = sortNewestFirst(getUnratedExpenses(transactions)).slice(0, 3);

  // This is the part where we write the short message for the why you spend card
  const moodStats = getMoodStats(transactions);
  const headline = getMoodHeadline(moodStats);
  const worth = getWorthStats(transactions);

  let teaser = 'Tag moods and answer "was it worth it?" to see what really drives your spending.';
  if (headline) {
    teaser = headline.text;
  } else if (worth.rated >= 3) {
    const worthItPercent = 100 - worth.regretPercent;
    teaser = 'You said ' + worthItPercent + '% of your rated purchases were worth it.';
  }

  // This is the part where we work out the group balances
  const balances = getGroupBalances(groups);

  let allSettled = false;
  if (balances.youOwe === 0 && balances.owedToYou === 0 && balances.otherUnpaid === 0) {
    allSettled = true;
  }

  let debtWord = 'debts';
  if (balances.otherUnpaid === 1) {
    debtWord = 'debt';
  }

  // This is the part where we open a transaction when it is tapped
  const openTransaction = (item) => {
    if (item.type === 'savings') {
      navigation.navigate('Goals');
    } else {
      navigation.navigate('Add Transaction', { transaction: item });
    }
  };

  // This is the part where we open the add screen with the amount from the afford check
  const logPurchase = (amount, category) => {
    navigation.navigate('Add Transaction', { prefill: { amount: amount, category: category } });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + SPACING.md }]}
    >
      {/* This is the part where we show the greeting and the spinning logo */}
      <Animated.View style={[styles.headerRow, slideUpStyle(section0)]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.month}>{getCurrentMonthName()}</Text>
          <Text style={styles.hello}>{greeting}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <SpinningLogo size={42} />
        </TouchableOpacity>
      </Animated.View>

      {/* This is the part where we show the big card with what we spent this month */}
      <Animated.View style={[styles.hero, slideUpStyle(section1)]}>
        <Text style={styles.heroLabel}>Spent this month</Text>
        <Text style={styles.heroNumber}>{formatMoney(totals.expenses, currency)}</Text>

        <ProgressBar
          progress={totals.expenses}
          min={0}
          max={monthlyLimit}
          barColor={barColor}
          backColor={colors.heroTrack}
          height={8}
        />

        {hasBudget && (
          <View style={styles.heroRow}>
            <Text style={styles.heroSmall}>of {formatMoney(monthlyLimit, currency)} budget</Text>
            <Text style={styles.heroSmall}>{percentUsed}% used</Text>
          </View>
        )}
        {!hasBudget && (
          <TouchableOpacity onPress={() => navigation.navigate('Activity', { tab: 'budget' })}>
            <Text style={styles.heroSmall}>No monthly budget yet · tap to set one →</Text>
          </TouchableOpacity>
        )}

        {/* This is the part where we show how much is safe to spend today */}
        {hasBudget && (
          <View style={styles.safeBox}>
            <Ionicons name={safeIcon} size={18} color={colors.heroText} />
            {budgetUsedUp && (
              <Text style={styles.safeText}>Budget used up. Try a no-spend day!</Text>
            )}
            {!budgetUsedUp && (
              <Text style={styles.safeText}>
                Safe to spend today{' '}
                <Text style={styles.safeAmount}>{formatMoney(safe.perDay, currency)}</Text>
                <Text style={styles.heroSmall}>
                  {'  '}· {safe.daysLeft} {dayWord} left
                </Text>
              </Text>
            )}
          </View>
        )}
      </Animated.View>

      {/* This is the part where we show the three money boxes */}
      <Animated.View style={[styles.boxRow, slideUpStyle(section2)]}>
        <View style={styles.box}>
          <IconCircle icon="arrow-down" color={colors.income} background={colors.primarySoft} size={30} />
          <Text style={styles.boxLabel}>Income</Text>
          <Text style={[styles.boxValue, { color: colors.income }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatMoney(totals.income, currency)}
          </Text>
        </View>
        <View style={styles.box}>
          <IconCircle
            icon="wallet-outline"
            color={remainingColor}
            background={remainingBackground}
            size={30}
          />
          <Text style={styles.boxLabel}>{remainingLabel}</Text>
          <Text
            style={[styles.boxValue, { color: remainingColor }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {remainingText}
          </Text>
        </View>
        <View style={styles.box}>
          <IconCircle icon="swap-vertical" color={colors.savings} background={colors.savingsSoft} size={30} />
          <Text style={styles.boxLabel}>Net</Text>
          <Text style={styles.boxValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatMoney(net, currency)}
          </Text>
          {totals.savings > 0 && (
            <Text style={styles.boxSmall}>after {formatMoney(totals.savings, currency)} saved</Text>
          )}
        </View>
      </Animated.View>

      {/* This is the part where we show the add and can i afford it buttons */}
      <Animated.View style={[styles.buttonRow, slideUpStyle(section3)]}>
        <Button
          title="Add"
          icon="add"
          onPress={() => navigation.navigate('Add Transaction')}
          style={{ flex: 1, marginRight: SPACING.sm }}
        />
        <Button
          title="Can I afford it?"
          icon="help-circle-outline"
          variant="secondary"
          onPress={() => setShowAfford(true)}
          style={{ flex: 1.5 }}
        />
      </Animated.View>

      {/* This is the part where we show the quote of the day */}
      <Animated.View style={slideUpStyle(section4)}>
        <QuoteCard />
      </Animated.View>

      <Animated.View style={slideUpStyle(section5)}>
        {/* This is the part where we ask if old purchases were worth it */}
        {unrated.length > 0 && (
          <Card>
            <Text style={styles.cardTitle}>Was it worth it?</Text>
            <Text style={styles.cardHint}>Looking back, how do you feel about these?</Text>
            {unrated.map((item) => (
              <View key={item.id} style={styles.worthRow}>
                <Text style={styles.worthIcon}>{CATEGORY_ICONS[item.category]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.worthName} numberOfLines={1}>
                    {formatMoney(item.amount, currency)} · {item.note || item.category}
                  </Text>
                  <Text style={styles.cardHint}>{item.date}</Text>
                </View>
                <TouchableOpacity style={styles.worthButton} onPress={() => onRate(item.id, 'no')}>
                  <Text style={styles.worthEmoji}>👎</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.worthButton} onPress={() => onRate(item.id, 'yes')}>
                  <Text style={styles.worthEmoji}>👍</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onRate(item.id, 'skip')} hitSlop={8}>
                  <Ionicons name="close" size={18} color={colors.subText} style={{ marginLeft: 8 }} />
                </TouchableOpacity>
              </View>
            ))}
          </Card>
        )}

        {/* This is the part where we show the why you spend card */}
        <Card onPress={() => navigation.navigate('Why You Spend')} style={styles.teaserCard}>
          <IconCircle emoji="🧠" size={46} />
          <View style={styles.teaserText}>
            <Text style={styles.cardTitle}>Why You Spend</Text>
            <Text style={styles.teaser}>{teaser}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.subText} />
        </Card>

        {/* This is the part where we show what you owe and what you are owed in groups */}
        <Card onPress={() => navigation.navigate('Groups')}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Group balances</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.subText} />
          </View>
          {allSettled && <Text style={styles.cardHint}>All settled up 🎉</Text>}
          {!allSettled && (
            <View style={styles.balanceRow}>
              <View style={[styles.balanceBox, { backgroundColor: colors.expenseSoft }]}>
                <Text style={styles.balanceLabel}>You owe</Text>
                <Text style={[styles.balanceAmount, { color: colors.expense }]}>
                  {formatMoney(balances.youOwe, currency)}
                </Text>
              </View>
              <View style={[styles.balanceBox, { backgroundColor: colors.primarySoft, marginRight: 0 }]}>
                <Text style={styles.balanceLabel}>You're owed</Text>
                <Text style={[styles.balanceAmount, { color: colors.income }]}>
                  {formatMoney(balances.owedToYou, currency)}
                </Text>
              </View>
            </View>
          )}
          {balances.otherUnpaid > 0 && (
            <Text style={styles.cardHint}>
              + {balances.otherUnpaid} unpaid {debtWord} between other members
            </Text>
          )}
        </Card>
      </Animated.View>

      {/* This is the part where we show the most recent transactions */}
      <Animated.View style={slideUpStyle(section6)}>
        <SectionHeader
          title="Recent"
          actionLabel="See all"
          onAction={() => navigation.navigate('Activity', { tab: 'transactions' })}
        />

        {recent.length === 0 && (
          <EmptyState
            icon="receipt-outline"
            title="No transactions yet"
            text='Tap "Add" to log your first expense or income.'
          />
        )}
        {recent.map((item) => (
          <TransactionItem
            key={item.id}
            item={item}
            currency={currency}
            hourlyWage={hourlyWage}
            onPress={() => openTransaction(item)}
          />
        ))}
      </Animated.View>

      {/* This is the part where we show the can i afford it pop up */}
      <AffordCheckModal
        visible={showAfford}
        onClose={() => setShowAfford(false)}
        onLogPurchase={logPurchase}
      />
    </ScrollView>
  );
}

// This is the part where we get the data we need from the redux store
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  monthlyLimit: state.budget.monthlyLimit,
  currency: getCurrencySymbol(state),
  hourlyWage: state.settings.hourlyWage,
  name: state.settings.name,
  groups: state.groups.list,
});

// This is the part where we send the worth it answer to the redux store
const mapDispatchToProps = (dispatch) => ({
  onRate: (id, worth) => dispatch(rateTransaction(id, worth)),
});

export default connect(mapStateToProps, mapDispatchToProps)(HomeScreen);

// This is the part where we make all the styles for this screen
const makeStyles = (colors, isDark) => {
  let heroShadow = {};
  if (!isDark) {
    heroShadow = {
      shadowColor: colors.primary,
      shadowOpacity: 0.3,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 6,
    };
  }

  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: SPACING.lg, paddingBottom: 40 },

    headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg },
    month: { fontSize: FONT.small, color: colors.subText, fontWeight: '600' },
    hello: { fontSize: FONT.h1, fontWeight: '800', color: colors.text, marginTop: 2 },

    hero: {
      backgroundColor: colors.heroBackground,
      borderRadius: RADIUS.lg + 4,
      padding: SPACING.xl - 4,
      ...heroShadow,
    },
    heroLabel: { color: colors.heroSubText, fontSize: FONT.small + 1, fontWeight: '600' },
    heroNumber: {
      color: colors.heroText,
      fontSize: FONT.hero,
      fontWeight: '800',
      marginTop: 2,
      marginBottom: SPACING.md,
    },
    heroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.sm },
    heroSmall: { color: colors.heroSubText, fontSize: FONT.small, marginTop: SPACING.sm },
    safeBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.heroInner,
      borderRadius: RADIUS.md,
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginTop: SPACING.md,
    },
    safeText: { color: colors.heroText, fontSize: FONT.small + 1, marginLeft: 8, flex: 1 },
    safeAmount: { fontWeight: '800', fontSize: FONT.body + 1 },

    boxRow: { flexDirection: 'row', marginTop: SPACING.md },
    box: {
      ...cardStyle(colors, isDark),
      flex: 1,
      borderRadius: RADIUS.md + 2,
      padding: SPACING.md,
      marginHorizontal: 4,
    },
    boxLabel: { fontSize: FONT.small - 1, color: colors.subText, marginTop: SPACING.sm, fontWeight: '600' },
    boxValue: { fontSize: FONT.body + 1, fontWeight: '800', color: colors.text, marginTop: 2 },
    boxSmall: { fontSize: 10, color: colors.savings, marginTop: 2 },

    buttonRow: { flexDirection: 'row', marginTop: SPACING.xs },

    cardTitle: { fontSize: FONT.h3, fontWeight: '800', color: colors.text },
    cardHint: { fontSize: FONT.small, color: colors.subText, marginTop: 3 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

    worthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: SPACING.sm,
    },
    worthIcon: { fontSize: 20, marginRight: 10 },
    worthName: { fontSize: FONT.body - 1, fontWeight: '700', color: colors.text },
    worthButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.cardAlt,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 6,
    },
    worthEmoji: { fontSize: 18 },

    teaserCard: { flexDirection: 'row', alignItems: 'center' },
    teaserText: { flex: 1, marginHorizontal: SPACING.md },
    teaser: { fontSize: FONT.small + 1, color: colors.subText, marginTop: 3, lineHeight: 19 },

    balanceRow: { flexDirection: 'row', marginTop: SPACING.md },
    balanceBox: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginRight: SPACING.sm },
    balanceLabel: { fontSize: FONT.small - 1, color: colors.subText, fontWeight: '600' },
    balanceAmount: { fontSize: FONT.h2, fontWeight: '800', marginTop: 2 },
  });
};
