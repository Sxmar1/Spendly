import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import { Button, Card, EmptyState, Screen, Segmented } from '../components/ui';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT } from '../constants/theme';
import { CATEGORY_ICONS } from '../constants/categories';
import {
  formatMoney,
  formatWorkTime,
  getCurrencySymbol,
  getThisMonthTransactions,
  getTotals,
} from '../utils/helpers';
import { getMoodStats, getMoodHeadline, getWorthStats } from '../utils/insights';

// This is the part where we list the two time ranges the user can pick
const RANGES = [
  { label: 'This month', value: 'month' },
  { label: 'All time', value: 'all' },
];

// This is the part where we build the why you spend screen
function InsightsScreen({ navigation, transactions, currency, hourlyWage }) {
  const { colors, styles } = useThemedStyles(makeStyles);
  const [range, setRange] = useState('month');

  // This is the part where we pick which transactions to look at
  let list = transactions;
  if (range === 'month') {
    list = getThisMonthTransactions(transactions);
  }

  // This is the part where we work out the mood and worth it numbers
  const moodStats = getMoodStats(list);
  const headline = getMoodHeadline(moodStats);
  const worth = getWorthStats(list);
  const totalSpent = getTotals(list).expenses;
  const worthItPercent = 100 - worth.regretPercent;
  const hasWage = hourlyWage > 0;

  let biggestMood = 0;
  if (moodStats.length > 0) {
    biggestMood = moodStats[0].total;
  }

  // This is the part where we find the most regretted category and mood
  const isFairRegret = (row) => {
    return row.rated >= 2 && row.regretted > 0;
  };
  const topRegretCategory = worth.byCategory.find(isFairRegret);
  const topRegretMood = worth.byMood.find(isFairRegret);

  // This is the part where we write the text for the hours card
  let rangeText = '';
  if (range === 'month') {
    rangeText = ' this month';
  }

  let spentTime = 'no time at all';
  if (totalSpent > 0) {
    spentTime = formatWorkTime(totalSpent, hourlyWage);
  }

  // This is the part where we draw one mood row with its bar
  const renderMoodRow = (stat) => {
    let barColor = colors.primary;
    if (stat.mood.key === 'needed') {
      barColor = colors.subText;
    }

    let purchaseWord = 'purchases';
    if (stat.count === 1) {
      purchaseWord = 'purchase';
    }

    return (
      <View key={stat.mood.key} style={styles.row}>
        <View style={styles.rowTop}>
          <Text style={styles.rowName}>
            {stat.mood.emoji}  {stat.mood.label}
          </Text>
          <Text style={styles.rowValue}>{formatMoney(stat.total, currency)}</Text>
        </View>
        <ProgressBar
          progress={stat.total}
          min={0}
          max={biggestMood}
          barColor={barColor}
          backColor={colors.cardAlt}
          height={8}
        />
        <Text style={styles.small}>
          {stat.count} {purchaseWord} · avg{' '}
          {formatMoney(stat.average, currency)}
        </Text>
      </View>
    );
  };

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we show the this month and all time switch */}
      <Segmented options={RANGES} value={range} onChange={setRange} />

      {/* This is the part where we show how your mood changes your spending */}
      <Card style={{ marginTop: SPACING.lg }}>
        <Text style={styles.cardTitle}>🧠 How you feel when you spend</Text>

        {moodStats.length === 0 && (
          <EmptyState
            icon="happy-outline"
            text="Tag a mood when you add an expense (😊 😫 😐 🎉 🧾) and Spendly will show how your feelings change your spending."
          />
        )}

        {moodStats.length > 0 && (
          <View>
            {headline && (
              <View style={styles.headline}>
                <Text style={styles.headlineText}>{headline.text}</Text>
              </View>
            )}
            {!headline && (
              <Text style={styles.hint}>
                Tag a few more expenses to unlock your personal mood insight.
              </Text>
            )}

            {moodStats.map((stat) => renderMoodRow(stat))}
          </View>
        )}
      </Card>

      {/* This is the part where we show which purchases were worth it */}
      <Card>
        <Text style={styles.cardTitle}>👍👎 Was it worth it?</Text>

        {worth.rated === 0 && (
          <EmptyState
            icon="thumbs-up-outline"
            text="After you add an expense, Spendly asks if it was worth it. Your answers show up here."
          />
        )}

        {worth.rated > 0 && (
          <View>
            <View style={styles.statsRow}>
              <View style={[styles.statBox, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.statValue, { color: colors.income }]}>{worthItPercent}%</Text>
                <Text style={styles.small}>worth it</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.expenseSoft, marginRight: 0 }]}>
                <Text style={[styles.statValue, { color: colors.expense }]}>
                  {formatMoney(worth.regretTotal, currency)}
                </Text>
                <Text style={styles.small}>spent on regrets</Text>
              </View>
            </View>

            {hasWage && worth.regretTotal > 0 && (
              <Text style={styles.highlight}>
                ⏱ That's {formatWorkTime(worth.regretTotal, hourlyWage)} you'd like back.
              </Text>
            )}

            {topRegretCategory && (
              <View style={styles.headline}>
                <Text style={styles.headlineText}>
                  You regret {topRegretCategory.percent}% of your{' '}
                  {CATEGORY_ICONS[topRegretCategory.name]} {topRegretCategory.name} spending.
                </Text>
              </View>
            )}
            {topRegretMood && (
              <View style={styles.headline}>
                <Text style={styles.headlineText}>
                  Purchases made when {topRegretMood.name.toLowerCase()} {topRegretMood.emoji} are
                  regretted {topRegretMood.percent}% of the time.
                </Text>
              </View>
            )}

            <Text style={styles.subTitle}>Regret by category</Text>
            {worth.byCategory.map((row) => (
              <View key={row.name} style={styles.row}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowName}>
                    {CATEGORY_ICONS[row.name]}  {row.name}
                  </Text>
                  <Text style={styles.rowValue}>
                    {row.regretted}/{row.rated} regretted
                  </Text>
                </View>
                <ProgressBar
                  progress={row.percent}
                  min={0}
                  max={100}
                  barColor={colors.expense}
                  backColor={colors.cardAlt}
                  height={8}
                />
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* This is the part where we show the spending as hours of work */}
      <Card>
        <Text style={styles.cardTitle}>⏱ Your spending in hours</Text>
        {hasWage && (
          <Text style={styles.highlight}>
            You spent {formatMoney(totalSpent, currency)}
            {rangeText}. That's{' '}
            <Text style={{ fontWeight: '800' }}>{spentTime}</Text>
            .
          </Text>
        )}
        {!hasWage && (
          <View>
            <Text style={styles.hint}>
              Add your hourly wage on the Profile tab to see every price as hours of work.
            </Text>
            <Button
              title="Go to Profile"
              icon="person-circle-outline"
              variant="secondary"
              small
              onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
            />
          </View>
        )}
      </Card>
    </Screen>
  );
}

// This is the part where we get the data we need from the redux store
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  currency: getCurrencySymbol(state),
  hourlyWage: state.settings.hourlyWage,
});

export default connect(mapStateToProps)(InsightsScreen);

// This is the part where we make the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    cardTitle: { fontSize: FONT.h3, fontWeight: '800', color: colors.text, marginBottom: SPACING.sm },
    subTitle: { fontSize: FONT.body, fontWeight: '800', color: colors.text, marginTop: SPACING.lg },
    hint: { fontSize: FONT.small + 1, color: colors.subText, lineHeight: 20 },
    headline: {
      backgroundColor: colors.primarySoft,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      marginVertical: 6,
    },
    headlineText: { fontSize: FONT.body, fontWeight: '700', color: colors.text, lineHeight: 21 },
    highlight: { fontSize: FONT.body, color: colors.text, marginVertical: 6, lineHeight: 22 },
    row: { marginTop: SPACING.md },
    rowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    rowName: { fontSize: FONT.body - 1, color: colors.text, fontWeight: '700' },
    rowValue: { fontSize: FONT.small + 1, color: colors.text, fontWeight: '600' },
    small: { fontSize: FONT.small - 1, color: colors.subText, marginTop: 4 },
    statsRow: { flexDirection: 'row', marginBottom: SPACING.sm },
    statBox: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginRight: SPACING.sm },
    statValue: { fontSize: FONT.h2 + 2, fontWeight: '800' },
  });
