import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import {
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  IconCircle,
  ModalSheet,
  Screen,
  SectionHeader,
} from '../components/ui';
import { addGoal, addToGoal, editGoal, deleteGoal } from '../redux/actions';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT } from '../constants/theme';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants/categories';
import {
  confirmAction,
  formatMoney,
  getCurrencySymbol,
  getThisMonthTransactions,
  getSpendingByCategory,
  getCurrentMonthName,
  getTodayString,
  makeId,
  roundMoney,
  showMessage,
} from '../utils/helpers';

// This is the part where we build the goals screen
function GoalsScreen({
  navigation,
  goals,
  transactions,
  currency,
  createGoal,
  saveMoney,
  changeGoal,
  removeGoal,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);

  // This is the part where we keep track of the new goal form
  const [showCreate, setShowCreate] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [goalError, setGoalError] = useState('');

  // This is the part where we keep track of adding money to a goal
  const [selectedGoal, setSelectedGoal] = useState('');
  const [deposit, setDeposit] = useState('');
  const [depositError, setDepositError] = useState('');

  // This is the part where we keep track of the edit goal pop-up
  const [editingGoal, setEditingGoal] = useState(null);
  const [editName, setEditName] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [editError, setEditError] = useState('');

  // This is the part where we create a new savings goal
  const handleAddGoal = () => {
    const target = Number(targetAmount);
    const saved = Number(savedAmount);

    if (goalName.trim() === '') {
      setGoalError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setGoalError('Target amount must be greater than zero.');
      return;
    }
    if (!Number.isFinite(saved) || saved < 0) {
      setGoalError('Starting amount cannot be negative.');
      return;
    }
    if (saved > target) {
      setGoalError('Starting amount cannot be more than the target.');
      return;
    }

    const goal = {
      id: makeId(),
      name: goalName.trim(),
      target: target,
      saved: saved,
    };

    createGoal(goal);
    showMessage('Goal created');

    setGoalName('');
    setTargetAmount('');
    setSavedAmount('');
    setGoalError('');
    setShowCreate(false);
  };

  // This is the part where we add money to a goal and save it as a savings transaction
  const handleAddMoney = (goal) => {
    const amount = Number(deposit);

    if (!Number.isFinite(amount) || amount <= 0) {
      setDepositError('Please enter a valid amount.');
      return;
    }

    const amountLeft = roundMoney(goal.target - goal.saved);
    if (roundMoney(goal.saved + amount) > goal.target) {
      setDepositError('That is more than you still need (' + formatMoney(amountLeft, currency) + ').');
      return;
    }

    const transaction = {
      id: makeId(),
      type: 'savings',
      amount: amount,
      category: 'Savings',
      date: getTodayString(),
      note: goal.name,
      goalId: goal.id,
      createdAt: Date.now(),
    };
    saveMoney(goal.id, amount, transaction);
    showMessage(formatMoney(amount, currency) + ' added to ' + goal.name);

    setDeposit('');
    setSelectedGoal('');
    setDepositError('');
  };

  // This is the part where we open the add money box under a goal
  const openDeposit = (goal) => {
    setSelectedGoal(goal.id);
    setDeposit('');
    setDepositError('');
  };

  // This is the part where we open the edit pop-up with the goal's current values
  const openEditor = (goal) => {
    setEditingGoal(goal);
    setEditName(goal.name);
    setEditTarget(String(goal.target));
    setEditError('');
  };

  // This is the part where we save the edited goal
  const handleSaveEdit = () => {
    const target = Number(editTarget);

    if (editName.trim() === '') {
      setEditError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setEditError('Target must be greater than zero.');
      return;
    }
    if (target < editingGoal.saved) {
      setEditError(
        'Target cannot be less than what you already saved (' +
          formatMoney(editingGoal.saved, currency) + ').'
      );
      return;
    }

    changeGoal(editingGoal.id, { name: editName.trim(), target: target });
    setEditingGoal(null);
    showMessage('Goal updated');
  };

  // This is the part where we ask before deleting a goal
  const handleDelete = (goal) => {
    const message = 'Delete "' + goal.name + '"? Any deposits you made to it will be removed from your transactions.';

    confirmAction('Delete goal', message, 'Delete', () => {
      removeGoal(goal.id);
      if (selectedGoal === goal.id) {
        setSelectedGoal('');
      }
      showMessage('Goal deleted');
    });
  };

  // This is the part where we add up all the goals for the summary card
  let totalSaved = 0;
  let totalTarget = 0;
  goals.forEach((goal) => {
    totalSaved += goal.saved;
    totalTarget += goal.target;
  });

  let goalWord = 'goals';
  if (goals.length === 1) {
    goalWord = 'goal';
  }

  // This is the part where we work out this month's spending by category
  const thisMonth = getThisMonthTransactions(transactions);
  const spending = getSpendingByCategory(thisMonth);
  const categories = Object.keys(spending);
  categories.sort((a, b) => spending[b] - spending[a]);

  let totalSpending = 0;
  categories.forEach((category) => {
    totalSpending += spending[category];
  });

  let topCategory = '';
  if (categories.length > 0) {
    topCategory = categories[0];
  }

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we show the summary card */}
      <Card style={styles.summary}>
        <View style={{ flex: 1 }}>
          <Text style={styles.summaryLabel}>Saved across {goals.length} {goalWord}</Text>
          <Text style={styles.summaryValue}>{formatMoney(totalSaved, currency)}</Text>
          {totalTarget > 0 && (
            <Text style={styles.summaryLabel}>of {formatMoney(totalTarget, currency)}</Text>
          )}
        </View>
        <Button title="New goal" icon="add" small onPress={() => setShowCreate(true)} style={{ marginTop: 0 }} />
      </Card>

      {/* This is the part where we show the list of goals */}
      <SectionHeader title="Your goals" />

      {goals.length === 0 && (
        <EmptyState
          icon="flag-outline"
          title="No savings goals yet"
          text="Saving for a laptop, a trip or an emergency fund? Create a goal to track it."
        />
      )}

      {goals.map((goal) => {
        const percent = Math.round((goal.saved / goal.target) * 100);
        const isDone = goal.saved >= goal.target;
        const isOpen = selectedGoal === goal.id;

        let iconName = 'flag';
        let iconColor = colors.primary;
        let iconBackground = colors.primarySoft;
        let subText = formatMoney(goal.target - goal.saved, currency) + ' to go';
        if (isDone) {
          iconName = 'trophy';
          iconColor = colors.warning;
          iconBackground = colors.warningSoft;
          subText = 'Goal completed 🎉';
        }

        return (
          <Card key={goal.id}>
            <View style={styles.goalHeader}>
              <IconCircle icon={iconName} color={iconColor} background={iconBackground} size={40} />
              <View style={{ flex: 1, marginLeft: SPACING.md }}>
                <Text style={styles.goalName}>{goal.name}</Text>
                <Text style={styles.goalSub}>{subText}</Text>
              </View>
              <TouchableOpacity onPress={() => openEditor(goal)} hitSlop={8} style={styles.iconButton}>
                <Ionicons name="create-outline" size={20} color={colors.subText} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(goal)} hitSlop={8} style={styles.iconButton}>
                <Ionicons name="trash-outline" size={20} color={colors.subText} />
              </TouchableOpacity>
            </View>

            <View style={styles.amountRow}>
              <Text style={styles.goalAmount}>{formatMoney(goal.saved, currency)}</Text>
              <Text style={styles.goalTarget}> / {formatMoney(goal.target, currency)}</Text>
              <Text style={styles.percent}>{percent}%</Text>
            </View>

            <ProgressBar
              progress={goal.saved}
              min={0}
              max={goal.target}
              barColor={iconColor}
              backColor={colors.cardAlt}
              height={10}
            />

            {!isDone && !isOpen && (
              <Button
                title="Add money"
                icon="add-circle-outline"
                variant="secondary"
                small
                onPress={() => openDeposit(goal)}
                style={{ marginTop: SPACING.md }}
              />
            )}

            {isOpen && (
              <View style={styles.depositRow}>
                <Field
                  placeholder="Amount to add"
                  keyboardType="decimal-pad"
                  value={deposit}
                  onChangeText={(value) => {
                    setDeposit(value);
                    setDepositError('');
                  }}
                  autoFocus={true}
                  style={{ flex: 1, marginTop: 0 }}
                />
                <Button title="Save" small onPress={() => handleAddMoney(goal)} style={styles.depositButton} />
                <TouchableOpacity onPress={() => setSelectedGoal('')} style={styles.iconButton}>
                  <Ionicons name="close" size={22} color={colors.subText} />
                </TouchableOpacity>
              </View>
            )}
            {isOpen && <ErrorText text={depositError} />}
          </Card>
        );
      })}

      {/* This is the part where we show the spending insights */}
      <SectionHeader title="Insights" />

      <Card onPress={() => navigation.navigate('Why You Spend')} style={styles.whyCard}>
        <IconCircle emoji="🧠" size={44} />
        <View style={{ flex: 1, marginHorizontal: SPACING.md }}>
          <Text style={styles.goalName}>Why you spend</Text>
          <Text style={styles.goalSub}>Moods, regrets and hours of work</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.subText} />
      </Card>

      <Card>
        <Text style={styles.summaryLabel}>{getCurrentMonthName()} spending</Text>
        <Text style={[styles.summaryValue, { color: colors.expense }]}>
          {formatMoney(totalSpending, currency)}
        </Text>

        {categories.length === 0 && (
          <Text style={styles.goalSub}>No expenses recorded this month.</Text>
        )}

        {topCategory !== '' && (
          <View style={styles.topBox}>
            <Text style={styles.topText}>
              🏆 Top category: {CATEGORY_ICONS[topCategory]} {topCategory} ·{' '}
              {formatMoney(spending[topCategory], currency)}
            </Text>
          </View>
        )}

        {categories.map((category) => {
          let percent = 0;
          if (totalSpending > 0) {
            percent = (spending[category] / totalSpending) * 100;
          }

          let barColor = colors.primary;
          if (CATEGORY_COLORS[category]) {
            barColor = CATEGORY_COLORS[category];
          }

          return (
            <View key={category} style={styles.categoryRow}>
              <View style={styles.categoryTop}>
                <Text style={styles.categoryName}>
                  {CATEGORY_ICONS[category]} {category}
                </Text>
                <Text style={styles.categoryAmount}>
                  {formatMoney(spending[category], currency)}
                  <Text style={styles.goalSub}>  {Math.round(percent)}%</Text>
                </Text>
              </View>
              <ProgressBar
                progress={percent}
                min={0}
                max={100}
                barColor={barColor}
                backColor={colors.cardAlt}
                height={8}
              />
            </View>
          );
        })}
      </Card>

      {/* This is the part where we show the new goal pop-up */}
      <ModalSheet visible={showCreate} onClose={() => setShowCreate(false)} title="New goal">
        <Field
          label="Goal name"
          placeholder="e.g. New laptop"
          value={goalName}
          onChangeText={(value) => {
            setGoalName(value);
            setGoalError('');
          }}
        />
        <Field
          label="Target amount"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={targetAmount}
          onChangeText={(value) => {
            setTargetAmount(value);
            setGoalError('');
          }}
        />
        <Field
          label="Already saved (optional)"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={savedAmount}
          onChangeText={(value) => {
            setSavedAmount(value);
            setGoalError('');
          }}
        />
        <ErrorText text={goalError} />
        <Button title="Create Goal" icon="flag" onPress={handleAddGoal} style={{ marginTop: SPACING.lg }} />
      </ModalSheet>

      {/* This is the part where we show the edit goal pop-up */}
      <ModalSheet visible={editingGoal !== null} onClose={() => setEditingGoal(null)} title="Edit goal">
        <Field label="Name" value={editName} onChangeText={setEditName} />
        <Field
          label="Target amount"
          keyboardType="decimal-pad"
          value={editTarget}
          onChangeText={setEditTarget}
        />
        <ErrorText text={editError} />
        <Button title="Save" onPress={handleSaveEdit} style={{ marginTop: SPACING.lg }} />
      </ModalSheet>
    </Screen>
  );
}

// This is the part where we get the goals and transactions from Redux
const mapStateToProps = (state) => {
  return {
    goals: state.goals.list,
    transactions: state.transactions.list,
    currency: getCurrencySymbol(state),
  };
};

// This is the part where we send our goal actions to Redux
const mapDispatchToProps = (dispatch) => {
  return {
    createGoal: (goal) => dispatch(addGoal(goal)),
    saveMoney: (goalId, amount, transaction) => dispatch(addToGoal(goalId, amount, transaction)),
    changeGoal: (goalId, changes) => dispatch(editGoal(goalId, changes)),
    removeGoal: (goalId) => dispatch(deleteGoal(goalId)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(GoalsScreen);

// This is the part where we set up the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    summary: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm },
    summaryLabel: { fontSize: FONT.small, color: colors.subText, fontWeight: '600' },
    summaryValue: { fontSize: FONT.h1, fontWeight: '800', color: colors.text, marginVertical: 2 },
    goalHeader: { flexDirection: 'row', alignItems: 'center' },
    goalName: { fontSize: FONT.h3, fontWeight: '800', color: colors.text },
    goalSub: { fontSize: FONT.small, color: colors.subText, marginTop: 2 },
    iconButton: { padding: 6, marginLeft: 2 },
    amountRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: SPACING.lg, marginBottom: SPACING.sm },
    goalAmount: { fontSize: FONT.h2, fontWeight: '800', color: colors.primary },
    goalTarget: { fontSize: FONT.body, color: colors.subText, flex: 1 },
    percent: { fontSize: FONT.body, fontWeight: '800', color: colors.text },
    depositRow: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md },
    depositButton: { marginTop: 0, marginLeft: SPACING.sm },
    whyCard: { flexDirection: 'row', alignItems: 'center' },
    topBox: {
      backgroundColor: colors.primarySoft,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      marginTop: SPACING.md,
    },
    topText: { color: colors.text, fontWeight: '700', fontSize: FONT.small + 1 },
    categoryRow: { marginTop: SPACING.md },
    categoryTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    categoryName: { fontSize: FONT.body - 1, fontWeight: '700', color: colors.text },
    categoryAmount: { fontSize: FONT.body - 1, fontWeight: '700', color: colors.text },
  });
