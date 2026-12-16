import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { connect } from 'react-redux';
import {
  addGroup,
  addMember,
  addGroupExpense,
  markDebtRepaid,
} from '../redux/actions';
import { COLORS } from '../constants/colors';
import {
  formatMoney,
  getCurrencySymbol,
  makeId,
} from '../utils/helpers';

function GroupsScreen({
  groups,
  currency,
  createGroup,
  saveMember,
  saveExpense,
  repayDebt,
}) {
  const [groupName, setGroupName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [memberName, setMemberName] = useState('');
  const [expenseName, setExpenseName] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [customAmounts, setCustomAmounts] = useState({});

  // each section has its own error message
  const [groupError, setGroupError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [expenseError, setExpenseError] = useState('');

  const group = groups.find((item) => item.id === selectedGroup);

  // this is where we create a new group
  const handleAddGroup = () => {
    if (groupName.trim() === '') {
      setGroupError('Please enter a group name.');
      return;
    }

    const newGroup = {
      id: makeId(),
      name: groupName.trim(),
      members: [],
      expenses: [],
    };

    createGroup(newGroup);
    selectGroup(newGroup.id);
    setGroupName('');
    setGroupError('');
  };

  // this resets the form when we select another group
  const selectGroup = (id) => {
    setSelectedGroup(id);
    setMemberName('');
    setExpenseName('');
    setAmount('');
    setPayer('');
    setCustomAmounts({});
    setSplitType('equal');
    setMemberError('');
    setExpenseError('');
  };

  // this is where we add a member
  const handleAddMember = () => {
    const name = memberName.trim();

    if (name === '') {
      setMemberError('Please enter a member name.');
      return;
    }

    if (group.members.some(
      (member) => member.toLowerCase() === name.toLowerCase()
    )) {
      setMemberError('This member already exists.');
      return;
    }

    saveMember(group.id, name);
    setMemberName('');
    setMemberError('');
  };

  // this is where we split a shared expense
  const handleAddExpense = () => {
    const total = Number(amount);

    if (
      expenseName.trim() === '' ||
      !Number.isFinite(total) ||
      total <= 0
    ) {
      setExpenseError('Please enter a valid expense name and amount.');
      return;
    }

    if (group.members.length < 2) {
      setExpenseError('Add at least two members.');
      return;
    }

    if (!group.members.includes(payer)) {
      setExpenseError('Please select who paid.');
      return;
    }

    const totalCents = Math.round(total * 100);

    if (
      totalCents <= 0 ||
      Math.abs(total * 100 - totalCents) > 0.000001
    ) {
      setExpenseError('Please enter an amount with up to two decimal places.');
      return;
    }

    let shares = [];

    // this is where we split the bill equally
    if (splitType === 'equal') {
      const share = Math.floor(totalCents / group.members.length);
      const remainder = totalCents % group.members.length;

      shares = group.members.map((member, index) => {
        return share + (index < remainder ? 1 : 0);
      });
    } else {
      // this checks that custom amounts add up to the total
      let customTotal = 0;

      for (let member of group.members) {
        const value = Number(customAmounts[member]);

        if (
          !customAmounts[member] ||
          !Number.isFinite(value) ||
          value < 0 ||
          Math.abs(value * 100 - Math.round(value * 100)) > 0.000001
        ) {
          setExpenseError('Enter a valid amount for every member.');
          return;
        }

        const cents = Math.round(value * 100);
        shares.push(cents);
        customTotal += cents;
      }

      if (customTotal !== totalCents) {
        setExpenseError('Custom amounts must add up to the total.');
        return;
      }
    }

    // this is where we calculate who owes money
    const debts = [];

    group.members.forEach((member, index) => {
      if (member !== payer && shares[index] > 0) {
        debts.push({
          id: makeId() + '-' + index,
          from: member,
          to: payer,
          amount: shares[index] / 100,
          repaid: false,
        });
      }
    });

    const expense = {
      id: makeId(),
      name: expenseName.trim(),
      amount: totalCents / 100,
      paidBy: payer,
      splitType: splitType,
      debts: debts,
    };

    saveExpense(group.id, expense);

    setExpenseName('');
    setAmount('');
    setCustomAmounts({});
    setExpenseError('');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Shared Expenses</Text>
      <Text style={styles.hint}>
        Create groups and split expenses with friends.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create Group</Text>

        <TextInput
          style={styles.input}
          placeholder="Group name"
          value={groupName}
          onChangeText={setGroupName}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleAddGroup}
        >
          <Text style={styles.buttonText}>Create Group</Text>
        </TouchableOpacity>

        {groupError !== '' && (
          <Text style={styles.error}>{groupError}</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Your Groups</Text>

      {groups.length === 0 && (
        <Text style={styles.hint}>No groups created yet.</Text>
      )}

      {groups.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.card,
            selectedGroup === item.id && styles.selectedCard,
          ]}
          onPress={() => selectGroup(item.id)}
        >
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.hint}>
            {item.members.length} members
          </Text>
        </TouchableOpacity>
      ))}

      {group && (
        <View>
          <Text style={styles.sectionTitle}>{group.name}</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Members</Text>

            {group.members.map((member) => (
              <Text key={member} style={styles.member}>
                {member}
              </Text>
            ))}

            <TextInput
              style={styles.input}
              placeholder="Member name"
              value={memberName}
              onChangeText={setMemberName}
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleAddMember}
            >
              <Text style={styles.buttonText}>Add Member</Text>
            </TouchableOpacity>

            {memberError !== '' && (
              <Text style={styles.error}>{memberError}</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add Shared Expense</Text>

            <TextInput
              style={styles.input}
              placeholder="Expense name"
              value={expenseName}
              onChangeText={setExpenseName}
            />

            <TextInput
              style={styles.input}
              placeholder="Total amount"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={styles.label}>Paid by</Text>

            <View style={styles.picker}>
              <Picker
                selectedValue={payer}
                onValueChange={setPayer}
              >
                <Picker.Item label="Select member" value="" />

                {group.members.map((member) => (
                  <Picker.Item
                    key={member}
                    label={member}
                    value={member}
                  />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Split Type</Text>

            <View style={styles.picker}>
              <Picker
                selectedValue={splitType}
                onValueChange={setSplitType}
              >
                <Picker.Item label="Equal Split" value="equal" />
                <Picker.Item label="Custom Split" value="custom" />
              </Picker>
            </View>

            {splitType === 'custom' &&
              group.members.map((member) => (
                <View key={member}>
                  <Text style={styles.label}>{member}</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Amount"
                    keyboardType="decimal-pad"
                    value={customAmounts[member] || ''}
                    onChangeText={(value) =>
                      setCustomAmounts({
                        ...customAmounts,
                        [member]: value,
                      })
                    }
                  />
                </View>
              ))}

            <TouchableOpacity
              style={styles.button}
              onPress={handleAddExpense}
            >
              <Text style={styles.buttonText}>Add Expense</Text>
            </TouchableOpacity>

            {expenseError !== '' && (
              <Text style={styles.error}>{expenseError}</Text>
            )}
          </View>

          <Text style={styles.sectionTitle}>Expenses and Debts</Text>

          {group.expenses.length === 0 && (
            <Text style={styles.hint}>No shared expenses yet.</Text>
          )}

          {group.expenses.map((expense) => (
            <View key={expense.id} style={styles.card}>
              <Text style={styles.cardTitle}>{expense.name}</Text>

              <Text style={styles.label}>
                Total: {formatMoney(expense.amount, currency)}
              </Text>

              <Text style={styles.hint}>
                Paid by {expense.paidBy}
              </Text>

              {expense.debts.length === 0 && (
                <Text style={styles.hint}>No outstanding debts.</Text>
              )}

              {expense.debts.map((debt) => (
                <View key={debt.id} style={styles.debt}>
                  <Text style={styles.label}>
                    {debt.from} owes {debt.to}
                  </Text>

                  <Text style={styles.debtAmount}>
                    {formatMoney(debt.amount, currency)}
                  </Text>

                  {debt.repaid ? (
                    <Text style={styles.repaid}>Repaid</Text>
                  ) : (
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() =>
                        repayDebt(group.id, expense.id, debt.id)
                      }
                    >
                      <Text style={styles.buttonText}>
                        Mark as Repaid
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

// this gets the group data from Redux
const mapStateToProps = (state) => ({
  groups: state.groups.list,
  currency: getCurrencySymbol(state),
});

// this sends our actions to Redux
const mapDispatchToProps = (dispatch) => ({
  createGroup: (group) => dispatch(addGroup(group)),

  saveMember: (groupId, member) =>
    dispatch(addMember(groupId, member)),

  saveExpense: (groupId, expense) =>
    dispatch(addGroupExpense(groupId, expense)),

  repayDebt: (groupId, expenseId, debtId) =>
    dispatch(markDebtRepaid(groupId, expenseId, debtId)),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(GroupsScreen);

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
  selectedCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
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
    marginBottom: 8,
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
  picker: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginBottom: 10,
  },
  member: {
    color: COLORS.text,
    fontSize: 15,
    paddingVertical: 6,
  },
  debt: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  debtAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.expense,
  },
  repaid: {
    color: COLORS.income,
    fontWeight: 'bold',
    marginTop: 8,
  },
  error: {
    color: COLORS.expense,
    marginTop: 10,
    fontWeight: 'bold',
  },
});