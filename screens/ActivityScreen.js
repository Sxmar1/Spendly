import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING } from '../constants/theme';
import { Segmented } from '../components/ui';
import TransactionsScreen from './TransactionsScreen';
import BudgetScreen from './BudgetScreen';

// This is the part where we list the two sides of the switch at the top
const SIDES = [
  { label: 'Transactions', value: 'transactions' },
  { label: 'Budget', value: 'budget' },
];

// This is the part where we build the activity tab
export default function ActivityScreen({ navigation, route }) {
  const { styles } = useThemedStyles(makeStyles);
  const [side, setSide] = useState('transactions');

  // This is the part where we check if another screen asked for a side
  let askedFor = undefined;
  if (route.params) {
    askedFor = route.params.tab;
  }

  // This is the part where we switch to that side and clear the param so it works again later
  useEffect(() => {
    if (askedFor) {
      setSide(askedFor);
      navigation.setParams({ tab: undefined });
    }
  }, [askedFor, navigation]);

  return (
    <View style={styles.screen}>
      {/* This is the part where we show the transactions and budget switch */}
      <View style={styles.switchBox}>
        <Segmented options={SIDES} value={side} onChange={setSide} />
      </View>

      {/* This is the part where we show the side that is picked */}
      <View style={{ flex: 1 }}>
        {side === 'transactions' && <TransactionsScreen navigation={navigation} />}
        {side === 'budget' && <BudgetScreen navigation={navigation} />}
      </View>
    </View>
  );
}

// This is the part where we make the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    switchBox: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xs, paddingBottom: SPACING.xs },
  });
