import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import { Button, Card, ErrorText, Field, ModalSheet, Screen, SectionHeader } from '../components/ui';
import { setMonthlyLimit, setCategoryLimit } from '../redux/actions';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT } from '../constants/theme';
import { EXPENSE_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../constants/categories';
import {
  formatMoney,
  getCurrencySymbol,
  getCurrentMonthName,
  getThisMonthTransactions,
  getTotals,
  getSpendingByCategory,
  showMessage,
} from '../utils/helpers';

// This is the part where we build the budget screen
function BudgetScreen({ transactions, budget, currency, saveMonthlyLimit, saveCategoryLimit }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  const [showModal, setShowModal] = useState(false);
  const [editingName, setEditingName] = useState('');
  const [limitText, setLimitText] = useState('');
  const [limitError, setLimitError] = useState('');

  // This is the part where we work out what we spent this month
  const thisMonth = getThisMonthTransactions(transactions);
  const totals = getTotals(thisMonth);
  const spentByCategory = getSpendingByCategory(thisMonth);

  // This is the part where we work out how much of the monthly budget is left
  const hasBudget = budget.monthlyLimit > 0;

  let remaining = 0;
  let percentUsed = 0;
  if (hasBudget) {
    remaining = budget.monthlyLimit - totals.expenses;
    percentUsed = Math.round((totals.expenses / budget.monthlyLimit) * 100);
  }

  // This is the part where we decide the text and colours for the monthly card
  let limitValue = 'Not set';
  let leftValue = '-';
  let percentText = 'Set a monthly limit to start tracking your budget';
  if (hasBudget) {
    limitValue = formatMoney(budget.monthlyLimit, currency);
    leftValue = formatMoney(Math.abs(remaining), currency);
    percentText = percentUsed + '% of your budget used';
  }

  let leftLabel = 'Left';
  let leftColor = colors.income;
  let monthlyBarColor = colors.primary;
  if (remaining < 0) {
    leftLabel = 'Over by';
    leftColor = colors.expense;
    monthlyBarColor = colors.expense;
  }

  let modalTitle = editingName + ' limit';
  if (editingName === 'monthly') {
    modalTitle = 'Monthly limit';
  }

  // This is the part where we open the pop up and fill in the current limit
  const openEditor = (name) => {
    let currentLimit = 0;
    if (name === 'monthly') {
      currentLimit = budget.monthlyLimit;
    } else if (budget.categoryLimits[name]) {
      currentLimit = budget.categoryLimits[name];
    }

    let startText = '';
    if (currentLimit > 0) {
      startText = String(currentLimit);
    }

    setEditingName(name);
    setLimitText(startText);
    setLimitError('');
    setShowModal(true);
  };

  // This is the part where we check the new limit and save it to the store
  const saveLimit = () => {
    let newLimit = 0;
    if (limitText.trim() !== '') {
      newLimit = Number(limitText.trim().replace(',', '.'));
    }

    if (!Number.isFinite(newLimit) || newLimit < 0) {
      setLimitError('Please enter a number (0 or more).');
      return;
    }

    if (editingName === 'monthly') {
      saveMonthlyLimit(newLimit);
      showMessage('Monthly budget updated');
    } else {
      saveCategoryLimit(editingName, newLimit);
      showMessage(editingName + ' limit updated');
    }
    setShowModal(false);
  };

  // This is the part where we draw one category row with its own progress bar
  const renderCategoryRow = (category) => {
    let spent = 0;
    if (spentByCategory[category]) {
      spent = spentByCategory[category];
    }

    let limit = 0;
    if (budget.categoryLimits[category]) {
      limit = budget.categoryLimits[category];
    }

    const left = limit - spent;
    const isOver = limit > 0 && spent > limit;

    let statusText = 'No limit · tap to add one';
    if (limit > 0 && isOver) {
      statusText = formatMoney(Math.abs(left), currency) + ' over limit';
    } else if (limit > 0) {
      statusText = formatMoney(left, currency) + ' left';
    }

    let limitLabel = '';
    if (limit > 0) {
      limitLabel = ' / ' + formatMoney(limit, currency);
    }

    let barColor = CATEGORY_COLORS[category];
    let statusStyle = styles.statusText;
    if (isOver) {
      barColor = colors.expense;
      statusStyle = [styles.statusText, { color: colors.expense, fontWeight: '700' }];
    }

    return (
      <TouchableOpacity
        key={category}
        activeOpacity={0.8}
        style={styles.categoryRow}
        onPress={() => openEditor(category)}
      >
        <View style={[styles.categoryIcon, { backgroundColor: CATEGORY_COLORS[category] + '22' }]}>
          <Text style={{ fontSize: 18 }}>{CATEGORY_ICONS[category]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.categoryTop}>
            <Text style={styles.categoryName}>{category}</Text>
            <Text style={styles.categoryAmount}>
              {formatMoney(spent, currency)}
              <Text style={styles.categoryLimit}>{limitLabel}</Text>
            </Text>
          </View>
          <ProgressBar
            progress={spent}
            min={0}
            max={limit}
            barColor={barColor}
            backColor={colors.cardAlt}
            height={8}
          />
          <Text style={statusStyle}>{statusText}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we show the monthly budget card */}
      <Card style={{ marginTop: SPACING.sm }}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{getCurrentMonthName()}</Text>
          <TouchableOpacity onPress={() => openEditor('monthly')} hitSlop={8}>
            <Ionicons name="create-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Limit</Text>
            <Text style={styles.statValue}>{limitValue}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Spent</Text>
            <Text style={[styles.statValue, { color: colors.expense }]}>
              {formatMoney(totals.expenses, currency)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>{leftLabel}</Text>
            <Text style={[styles.statValue, { color: leftColor }]}>{leftValue}</Text>
          </View>
        </View>

        <ProgressBar
          progress={totals.expenses}
          min={0}
          max={budget.monthlyLimit}
          barColor={monthlyBarColor}
          backColor={colors.cardAlt}
          height={10}
        />
        <Text style={styles.percentText}>{percentText}</Text>

        {!hasBudget && (
          <Button title="Set Monthly Limit" icon="add" onPress={() => openEditor('monthly')} />
        )}
      </Card>

      {/* This is the part where we show every category with its limit */}
      <SectionHeader title="By category" />
      <Text style={styles.hint}>Tap a category to change its limit</Text>
      {EXPENSE_CATEGORIES.map((category) => renderCategoryRow(category))}

      {/* This is the part where we show the pop up to change a limit */}
      <ModalSheet visible={showModal} onClose={() => setShowModal(false)} title={modalTitle}>
        <Field
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={limitText}
          onChangeText={(value) => {
            setLimitText(value);
            setLimitError('');
          }}
          autoFocus={true}
          hint="Leave empty or enter 0 for no limit"
          inputStyle={{ fontSize: 22, fontWeight: '700' }}
        />
        <ErrorText text={limitError} />
        <Button title="Save" onPress={saveLimit} style={{ marginTop: SPACING.lg }} />
      </ModalSheet>
    </Screen>
  );
}

// This is the part where we get the data we need from the redux store
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  budget: state.budget,
  currency: getCurrencySymbol(state),
});

// This is the part where we send the new limits to the redux store
const mapDispatchToProps = (dispatch) => ({
  saveMonthlyLimit: (limit) => dispatch(setMonthlyLimit(limit)),
  saveCategoryLimit: (category, limit) => dispatch(setCategoryLimit(category, limit)),
});

export default connect(mapStateToProps, mapDispatchToProps)(BudgetScreen);

// This is the part where we make the styles for this screen
const makeStyles = (colors, isDark) => {
  let rowBorder = {
    elevation: 1,
    shadowColor: colors.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  };
  if (isDark) {
    rowBorder = { borderWidth: 1, borderColor: colors.border };
  }

  return StyleSheet.create({
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardTitle: { fontSize: FONT.h2, fontWeight: '800', color: colors.text },
    statsRow: { flexDirection: 'row', marginVertical: SPACING.lg },
    stat: { flex: 1 },
    statLabel: { fontSize: FONT.small - 1, color: colors.subText, fontWeight: '600' },
    statValue: { fontSize: FONT.h3, fontWeight: '800', color: colors.text, marginTop: 2 },
    percentText: { fontSize: FONT.small, color: colors.subText, marginTop: SPACING.sm },
    hint: { fontSize: FONT.small, color: colors.subText, marginBottom: SPACING.xs },
    categoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: RADIUS.md + 2,
      padding: SPACING.md,
      marginVertical: 5,
      ...rowBorder,
    },
    categoryIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: SPACING.md,
    },
    categoryTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
    categoryName: { fontSize: FONT.body, fontWeight: '700', color: colors.text },
    categoryAmount: { fontSize: FONT.small + 1, fontWeight: '700', color: colors.text },
    categoryLimit: { color: colors.subText, fontWeight: '500' },
    statusText: { fontSize: FONT.small - 1, color: colors.subText, marginTop: 6 },
  });
};
