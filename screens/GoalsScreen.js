import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import { addGoal, addToGoal } from '../redux/actions';
import { COLORS } from '../constants/colors';
import { CATEGORY_COLORS } from '../constants/categories';
import {
  formatMoney,
  getCurrencySymbol,
  getThisMonthTransactions,
  getSpendingByCategory,
  getCurrentMonthName,
  makeId,
} from '../utils/helpers';

function GoalsScreen({
  goals,
  transactions,
  currency,
  createGoal,
  saveMoney,
}) {
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [deposit, setDeposit] = useState('');

  // each section has its own error message
  const [goalError, setGoalError] = useState('');
  const [depositError, setDepositError] = useState('');

  // this is where we create a savings goal
  const handleAddGoal = () => {
    const target = Number(targetAmount);
    const saved = Number(savedAmount);

    if (
      goalName.trim() === '' ||
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0 ||
      saved > target
    ) {
      setGoalError('Please enter a valid goal and amount.');
      return;
    }

    const goal = {
      id: makeId(),
      name: goalName.trim(),
      target: target,
      saved: saved,
    };

    createGoal(goal);

    setGoalName('');
    setTargetAmount('');
    setSavedAmount('');
    setGoalError('');
  };

  // this is where we add money to a savings goal
  const handleAddMoney = (goal) => {
    const amount = Number(deposit);

    if (!Number.isFinite(amount) || amount <= 0) {
      setDepositError('Please enter a valid amount.');
      return;
    }

    if (goal.saved + amount > goal.target) {
      setDepositError('Amount exceeds the savings target.');
      return;
    }

    saveMoney(goal.id, amount);

    setDeposit('');
    setSelectedGoal('');
    setDepositError('');
  };

  // this is where we calculate this month's spending
  const thisMonth = getThisMonthTransactions(transactions);
  const spending = getSpendingByCategory(thisMonth);
  const categories = Object.keys(spending);

  let totalSpending = 0;
  let topCategory = '';
  let highestAmount = 0;

  categories.forEach((category) => {
    totalSpending += spending[category];

    if (spending[category] > highestAmount) {
      highestAmount = spending[category];
      topCategory = category;
    }
  });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Savings Goals</Text>

      <Text style={styles.hint}>
        Set savings targets and track your progress.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create Goal</Text>

        <TextInput
          style={styles.input}
          placeholder="Goal name"
          value={goalName}
          onChangeText={setGoalName}
        />

        <TextInput
          style={styles.input}
          placeholder="Target amount"
          keyboardType="decimal-pad"
          value={targetAmount}
          onChangeText={setTargetAmount}
        />

        <TextInput
          style={styles.input}
          placeholder="Amount already saved (optional)"
          keyboardType="decimal-pad"
          value={savedAmount}
          onChangeText={setSavedAmount}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleAddGoal}
        >
          <Text style={styles.buttonText}>Create Goal</Text>
        </TouchableOpacity>

        {goalError !== '' && (
          <Text style={styles.error}>{goalError}</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Your Goals</Text>

      {goals.length === 0 && (
        <Text style={styles.hint}>No savings goals yet.</Text>
      )}

      {goals.map((goal) => {
        const percent = Math.round(
          (goal.saved / goal.target) * 100
        );

        return (
          <View key={goal.id} style={styles.card}>
            <Text style={styles.cardTitle}>{goal.name}</Text>

            <Text style={styles.amount}>
              {formatMoney(goal.saved, currency)} /{' '}
              {formatMoney(goal.target, currency)}
            </Text>

            <ProgressBar
              progress={goal.saved}
              min={0}
              max={goal.target}
              barColor={COLORS.primary}
              backColor={COLORS.primaryLight}
              borderColor={COLORS.border}
            />

            <Text style={styles.hint}>
              {percent}% completed
            </Text>

            <Text style={styles.label}>
              Remaining:{' '}
              {formatMoney(goal.target - goal.saved, currency)}
            </Text>

            {goal.saved >= goal.target ? (
              <Text style={styles.completed}>
                Goal Completed!
              </Text>
            ) : (
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  setSelectedGoal(goal.id);
                  setDeposit('');
                  setDepositError('');
                }}
              >
                <Text style={styles.buttonText}>Add Money</Text>
              </TouchableOpacity>
            )}

            {selectedGoal === goal.id && (
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Amount to add"
                  keyboardType="decimal-pad"
                  value={deposit}
                  onChangeText={setDeposit}
                />

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleAddMoney(goal)}
                >
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>

                {depositError !== '' && (
                  <Text style={styles.error}>{depositError}</Text>
                )}
              </View>
            )}
          </View>
        );
      })}

      {/* this is where we display spending insights */}

      <Text style={styles.sectionTitle}>Spending Insights</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {getCurrentMonthName()}
        </Text>

        <Text style={styles.label}>Total Spending</Text>

        <Text style={styles.total}>
          {formatMoney(totalSpending, currency)}
        </Text>

        {categories.length === 0 && (
          <Text style={styles.hint}>
            No expenses recorded this month.
          </Text>
        )}

        {categories.map((category) => {
          const percent = totalSpending > 0
            ? (spending[category] / totalSpending) * 100
            : 0;

          return (
            <View key={category} style={styles.category}>
              <View style={styles.categoryRow}>
                <Text style={styles.label}>{category}</Text>

                <Text style={styles.label}>
                  {formatMoney(spending[category], currency)}
                </Text>
              </View>

              <View style={styles.barBackground}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: percent + '%',
                      backgroundColor:
                        CATEGORY_COLORS[category] || COLORS.primary,
                    },
                  ]}
                />
              </View>

              <Text style={styles.hint}>
                {Math.round(percent)}% of spending
              </Text>
            </View>
          );
        })}

        {topCategory !== '' && (
          <View style={styles.insight}>
            <Text style={styles.cardTitle}>
              Top Spending Category
            </Text>

            <Text style={styles.label}>{topCategory}</Text>

            <Text style={styles.amount}>
              {formatMoney(highestAmount, currency)}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// this gets the data from Redux
const mapStateToProps = (state) => ({
  goals: state.goals.list,
  transactions: state.transactions.list,
  currency: getCurrencySymbol(state),
});

// this sends our actions to Redux
const mapDispatchToProps = (dispatch) => ({
  createGoal: (goal) => dispatch(addGoal(goal)),

  saveMoney: (goalId, amount) =>
    dispatch(addToGoal(goalId, amount)),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(GoalsScreen);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: COLORS.subText,
    marginVertical: 6,
  },
  label: {
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginVertical: 6,
    backgroundColor: COLORS.card,
    color: COLORS.text,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 10,
  },
  total: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.expense,
    marginBottom: 12,
  },
  completed: {
    color: COLORS.income,
    fontWeight: 'bold',
    marginTop: 10,
  },
  category: {
    marginVertical: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barBackground: {
    height: 12,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bar: {
    height: 12,
    borderRadius: 10,
  },
  insight: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  error: {
    color: COLORS.expense,
    fontWeight: 'bold',
    marginTop: 10,
  },
});