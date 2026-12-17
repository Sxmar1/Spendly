import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import {
  Button,
  Card,
  EmptyState,
  ErrorText,
  Field,
  IconCircle,
  ModalSheet,
  PickerField,
  Screen,
  SectionHeader,
  Segmented,
} from '../components/ui';
import {
  addGroup,
  addMember,
  addGroupExpense,
  markDebtRepaid,
  renameGroup,
  deleteGroup,
  removeMember,
  deleteGroupExpense,
} from '../redux/actions';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT } from '../constants/theme';
import {
  confirmAction,
  formatMoney,
  getCurrencySymbol,
  makeId,
  showMessage,
} from '../utils/helpers';
import { getGroupBalances } from '../utils/insights';

// This is the part where we check if a number has more than two decimal places
const hasTooManyDecimals = (value) => {
  const cents = value * 100;
  const difference = Math.abs(cents - Math.round(cents));
  return difference > 0.000001;
};

// This is the part where we build the groups screen
function GroupsScreen({
  groups,
  currency,
  myName,
  createGroup,
  saveMember,
  saveExpense,
  repayDebt,
  changeGroupName,
  removeGroup,
  dropMember,
  removeExpense,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);

  // This is the part where we keep track of the form inputs
  const [groupName, setGroupName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [memberName, setMemberName] = useState('');
  const [expenseName, setExpenseName] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [customAmounts, setCustomAmounts] = useState({});

  // This is the part where we keep one error message for each section
  const [groupError, setGroupError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [expenseError, setExpenseError] = useState('');

  // This is the part where we keep track of renaming a group
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState('');

  // This is the part where we find the group the user tapped on
  let group = null;
  for (let i = 0; i < groups.length; i++) {
    if (groups[i].id === selectedGroup) {
      group = groups[i];
    }
  }

  // This is the part where we open a group and reset the forms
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
    setIsRenaming(false);
  };

  // This is the part where we open or close a group when its card is tapped
  const toggleGroup = (id) => {
    if (selectedGroup === id) {
      selectGroup('');
    } else {
      selectGroup(id);
    }
  };

  // This is the part where we create a new group with the user as the first member
  const handleAddGroup = () => {
    if (groupName.trim() === '') {
      setGroupError('Please enter a group name.');
      return;
    }

    const newGroup = {
      id: makeId(),
      name: groupName.trim(),
      me: myName,
      members: [myName],
      expenses: [],
    };

    createGroup(newGroup);
    selectGroup(newGroup.id);
    setGroupName('');
    setGroupError('');
  };

  // This is the part where we open the rename pop-up
  const openRename = () => {
    setNewName(group.name);
    setGroupError('');
    setIsRenaming(true);
  };

  // This is the part where we save the new group name
  const handleRename = () => {
    if (newName.trim() === '') {
      setGroupError('Please enter a group name.');
      return;
    }
    changeGroupName(group.id, newName.trim());
    setIsRenaming(false);
    setGroupError('');
  };

  // This is the part where we ask before deleting the whole group
  const handleDeleteGroup = () => {
    const message = 'Delete "' + group.name + '" and all of its expenses and debts?';

    confirmAction('Delete group', message, 'Delete', () => {
      removeGroup(group.id);
      setSelectedGroup('');
      showMessage('Group deleted');
    });
  };

  // This is the part where we check if a member is part of any expense
  const isMemberInExpense = (member) => {
    for (let expense of group.expenses) {
      if (expense.paidBy === member) {
        return true;
      }
      for (let debt of expense.debts) {
        if (debt.from === member || debt.to === member) {
          return true;
        }
      }
    }
    return false;
  };

  // This is the part where we remove a member if they are not in any expense
  const handleRemoveMember = (member) => {
    if (isMemberInExpense(member)) {
      setMemberError(member + ' is part of an expense. Delete those expenses first.');
      return;
    }
    dropMember(group.id, member);
    if (payer === member) {
      setPayer('');
    }
    setMemberError('');
  };

  // This is the part where we ask before deleting one shared expense
  const handleDeleteExpense = (expense) => {
    const message = 'Delete "' + expense.name + '" and its debts?';

    confirmAction('Delete expense', message, 'Delete', () => {
      removeExpense(group.id, expense.id);
    });
  };

  // This is the part where we add "(you)" after the logged in user's name
  const showName = (name) => {
    if (group && name === group.me) {
      return name + ' (you)';
    }
    return name;
  };

  // This is the part where we add a new member to the group
  const handleAddMember = () => {
    const name = memberName.trim();

    if (name === '') {
      setMemberError('Please enter a member name.');
      return;
    }

    let alreadyExists = false;
    for (let member of group.members) {
      if (member.toLowerCase() === name.toLowerCase()) {
        alreadyExists = true;
      }
    }
    if (alreadyExists) {
      setMemberError('This member already exists.');
      return;
    }

    saveMember(group.id, name);
    setMemberName('');
    setMemberError('');
  };

  // This is the part where we split the bill equally in cents
  const getEqualShares = (totalCents) => {
    const memberCount = group.members.length;
    const share = Math.floor(totalCents / memberCount);
    const leftover = totalCents % memberCount;

    const shares = [];
    for (let i = 0; i < memberCount; i++) {
      if (i < leftover) {
        shares.push(share + 1);
      } else {
        shares.push(share);
      }
    }
    return shares;
  };

  // This is the part where we read the custom amounts and turn them into cents
  const getCustomShares = () => {
    const shares = [];
    for (let member of group.members) {
      const text = customAmounts[member];
      const value = Number(text);

      if (!text || !Number.isFinite(value) || value < 0 || hasTooManyDecimals(value)) {
        return null;
      }
      shares.push(Math.round(value * 100));
    }
    return shares;
  };

  // This is the part where we work out who owes the payer money
  const makeDebts = (shares) => {
    const debts = [];
    for (let i = 0; i < group.members.length; i++) {
      const member = group.members[i];
      if (member !== payer && shares[i] > 0) {
        debts.push({
          id: makeId() + '-' + i,
          from: member,
          to: payer,
          amount: shares[i] / 100,
          repaid: false,
        });
      }
    }
    return debts;
  };

  // This is the part where we check the form and save a shared expense
  const handleAddExpense = () => {
    const total = Number(amount);

    if (expenseName.trim() === '' || !Number.isFinite(total) || total <= 0) {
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
    if (totalCents <= 0 || hasTooManyDecimals(total)) {
      setExpenseError('Please enter an amount with up to two decimal places.');
      return;
    }

    let shares = [];
    if (splitType === 'equal') {
      shares = getEqualShares(totalCents);
    } else {
      shares = getCustomShares();
      if (shares === null) {
        setExpenseError('Enter a valid amount for every member.');
        return;
      }

      let customTotal = 0;
      for (let cents of shares) {
        customTotal += cents;
      }
      if (customTotal !== totalCents) {
        setExpenseError('Custom amounts must add up to the total.');
        return;
      }
    }

    const expense = {
      id: makeId(),
      name: expenseName.trim(),
      amount: totalCents / 100,
      paidBy: payer,
      splitType: splitType,
      debts: makeDebts(shares),
    };

    saveExpense(group.id, expense);

    setExpenseName('');
    setAmount('');
    setCustomAmounts({});
    setExpenseError('');
  };

  // This is the part where we save one member's custom amount
  const changeCustomAmount = (member, value) => {
    const newAmounts = { ...customAmounts };
    newAmounts[member] = value;
    setCustomAmounts(newAmounts);
  };

  // This is the part where we get the first letter for a member's avatar
  const initials = (name) => {
    return name.trim().charAt(0).toUpperCase();
  };

  // This is the part where we write the "who owes who" sentence for a debt
  const getDebtText = (debt) => {
    if (debt.from === group.me) {
      return 'You owe ' + debt.to;
    } else if (debt.to === group.me) {
      return debt.from + ' owes you';
    } else {
      return debt.from + ' owes ' + debt.to;
    }
  };

  // This is the part where we work out the balance text and color for a group card
  const getBalanceInfo = (item) => {
    const balance = getGroupBalances([item]);
    if (balance.owedToYou > balance.youOwe) {
      const difference = balance.owedToYou - balance.youOwe;
      return { text: "You're owed " + formatMoney(difference, currency), color: colors.income };
    } else if (balance.youOwe > balance.owedToYou) {
      const difference = balance.youOwe - balance.owedToYou;
      return { text: 'You owe ' + formatMoney(difference, currency), color: colors.expense };
    } else {
      return { text: 'All settled', color: colors.subText };
    }
  };

  // This is the part where we build the list of people for the "Paid by" picker
  const payerItems = [{ label: 'Select member', value: '' }];
  if (group) {
    for (let member of group.members) {
      payerItems.push({ label: showName(member), value: member });
    }
  }

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we create a new group */}
      <Card style={{ marginTop: SPACING.sm }}>
        <Text style={styles.cardTitle}>New group</Text>
        <Text style={styles.hint}>Split bills with roommates, friends or a trip crew.</Text>
        <View style={styles.inlineRow}>
          <Field
            placeholder="Group name, e.g. Roommates"
            value={groupName}
            onChangeText={(value) => {
              setGroupName(value);
              setGroupError('');
            }}
            style={{ flex: 1, marginTop: 0 }}
          />
          <Button title="Create" icon="add" small onPress={handleAddGroup} style={styles.inlineButton} />
        </View>
        <ErrorText text={groupError} />
      </Card>

      {/* This is the part where we show the list of groups */}
      <SectionHeader title="Your groups" />

      {groups.length === 0 && (
        <EmptyState
          icon="people-outline"
          title="No groups yet"
          text="Create a group above, add members, and Spendly works out who owes who."
        />
      )}

      {groups.map((item) => {
        const isSelected = selectedGroup === item.id;
        const balanceInfo = getBalanceInfo(item);

        let memberWord = 'members';
        if (item.members.length === 1) {
          memberWord = 'member';
        }

        let arrowIcon = 'chevron-down';
        if (isSelected) {
          arrowIcon = 'chevron-up';
        }

        return (
          <Card
            key={item.id}
            onPress={() => toggleGroup(item.id)}
            style={[styles.groupCard, isSelected && styles.groupCardSelected]}
          >
            <IconCircle icon="people" size={42} />
            <View style={{ flex: 1, marginLeft: SPACING.md }}>
              <Text style={styles.groupName}>{item.name}</Text>
              <Text style={styles.hint}>
                {item.members.length} {memberWord} ·{' '}
                <Text style={{ color: balanceInfo.color, fontWeight: '700' }}>{balanceInfo.text}</Text>
              </Text>
            </View>
            <Ionicons name={arrowIcon} size={20} color={colors.subText} />
          </Card>
        );
      })}

      {/* This is the part where we show the group that is open */}
      {group && (
        <View>
          <View style={styles.groupHeader}>
            <Text style={styles.groupTitle}>{group.name}</Text>
            <TouchableOpacity style={styles.iconButton} onPress={openRename}>
              <Ionicons name="create-outline" size={21} color={colors.subText} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={handleDeleteGroup}>
              <Ionicons name="trash-outline" size={21} color={colors.subText} />
            </TouchableOpacity>
          </View>

          {/* This is the part where we show and add members */}
          <Card style={{ marginTop: SPACING.sm }}>
            <Text style={styles.cardTitle}>Members</Text>
            {group.members.map((member) => {
              const isMe = member === group.me;
              return (
                <View key={member} style={styles.memberRow}>
                  <View style={[styles.avatar, isMe && styles.avatarMe]}>
                    <Text style={[styles.avatarText, isMe && styles.avatarTextMe]}>
                      {initials(member)}
                    </Text>
                  </View>
                  <Text style={styles.memberName}>{showName(member)}</Text>
                  {!isMe && (
                    <TouchableOpacity onPress={() => handleRemoveMember(member)} hitSlop={8}>
                      <Ionicons name="close-circle-outline" size={22} color={colors.subText} />
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
            <View style={[styles.inlineRow, { marginTop: SPACING.md }]}>
              <Field
                placeholder="Add a member"
                value={memberName}
                onChangeText={(value) => {
                  setMemberName(value);
                  setMemberError('');
                }}
                style={{ flex: 1, marginTop: 0 }}
              />
              <Button title="Add" icon="person-add-outline" small onPress={handleAddMember} style={styles.inlineButton} />
            </View>
            <ErrorText text={memberError} />
          </Card>

          {/* This is the part where we add a shared expense */}
          <Card>
            <Text style={styles.cardTitle}>Add shared expense</Text>
            <Field
              label="What was it?"
              placeholder="e.g. Pizza night"
              value={expenseName}
              onChangeText={setExpenseName}
            />
            <Field
              label="Total amount"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
            <PickerField
              label="Paid by"
              selectedValue={payer}
              onValueChange={setPayer}
              items={payerItems}
            />
            <Text style={styles.label}>Split</Text>
            <Segmented
              options={[
                { label: 'Equally', value: 'equal' },
                { label: 'Custom amounts', value: 'custom' },
              ]}
              value={splitType}
              onChange={setSplitType}
            />

            {splitType === 'custom' &&
              group.members.map((member) => (
                <Field
                  key={member}
                  label={showName(member)}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={customAmounts[member] || ''}
                  onChangeText={(value) => changeCustomAmount(member, value)}
                />
              ))}

            <ErrorText text={expenseError} />
            <Button title="Add Expense" icon="add" onPress={handleAddExpense} style={{ marginTop: SPACING.lg }} />
          </Card>

          {/* This is the part where we show the expenses and who owes who */}
          <SectionHeader title="Expenses & debts" />

          {group.expenses.length === 0 && (
            <EmptyState icon="receipt-outline" title="No shared expenses yet" />
          )}

          {group.expenses.map((expense) => (
            <Card key={expense.id}>
              <View style={styles.expenseHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.groupName}>{expense.name}</Text>
                  <Text style={styles.hint}>
                    {formatMoney(expense.amount, currency)} · paid by {showName(expense.paidBy)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteExpense(expense)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={20} color={colors.subText} />
                </TouchableOpacity>
              </View>

              {expense.debts.length === 0 && <Text style={styles.hint}>No outstanding debts.</Text>}

              {expense.debts.map((debt) => {
                let amountStyle = [styles.debtAmount, { color: colors.expense }];
                if (debt.repaid) {
                  amountStyle = [
                    styles.debtAmount,
                    { color: colors.subText },
                    { textDecorationLine: 'line-through' },
                  ];
                }

                return (
                  <View key={debt.id} style={styles.debtRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.debtText}>{getDebtText(debt)}</Text>
                      <Text style={amountStyle}>{formatMoney(debt.amount, currency)}</Text>
                    </View>

                    {debt.repaid && (
                      <View style={styles.repaidBadge}>
                        <Ionicons name="checkmark-circle" size={16} color={colors.income} />
                        <Text style={styles.repaidText}>Repaid</Text>
                      </View>
                    )}

                    {!debt.repaid && (
                      <Button
                        title="Mark repaid"
                        variant="secondary"
                        small
                        onPress={() => repayDebt(group.id, expense.id, debt.id)}
                        style={{ marginTop: 0 }}
                      />
                    )}
                  </View>
                );
              })}
            </Card>
          ))}
        </View>
      )}

      {/* This is the part where we show the rename group pop-up */}
      <ModalSheet visible={isRenaming} onClose={() => setIsRenaming(false)} title="Rename group">
        <Field
          value={newName}
          onChangeText={(value) => {
            setNewName(value);
            setGroupError('');
          }}
          autoFocus={true}
        />
        <ErrorText text={groupError} />
        <Button title="Save" onPress={handleRename} style={{ marginTop: SPACING.lg }} />
      </ModalSheet>
    </Screen>
  );
}

// This is the part where we get the groups and the user's name from Redux
const mapStateToProps = (state) => {
  let myName = state.settings.name;
  if (!myName) {
    myName = state.auth.username;
  }

  return {
    groups: state.groups.list,
    currency: getCurrencySymbol(state),
    myName: myName,
  };
};

// This is the part where we send our group actions to Redux
const mapDispatchToProps = (dispatch) => {
  return {
    createGroup: (group) => dispatch(addGroup(group)),
    saveMember: (groupId, member) => dispatch(addMember(groupId, member)),
    saveExpense: (groupId, expense) => dispatch(addGroupExpense(groupId, expense)),
    repayDebt: (groupId, expenseId, debtId) => dispatch(markDebtRepaid(groupId, expenseId, debtId)),
    changeGroupName: (groupId, name) => dispatch(renameGroup(groupId, name)),
    removeGroup: (groupId) => dispatch(deleteGroup(groupId)),
    dropMember: (groupId, member) => dispatch(removeMember(groupId, member)),
    removeExpense: (groupId, expenseId) => dispatch(deleteGroupExpense(groupId, expenseId)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(GroupsScreen);

// This is the part where we set up the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    cardTitle: { fontSize: FONT.h3, fontWeight: '800', color: colors.text },
    hint: { fontSize: FONT.small, color: colors.subText, marginTop: 3 },
    label: { fontSize: FONT.small, fontWeight: '700', color: colors.subText, marginTop: SPACING.md, marginBottom: 6 },
    inlineRow: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md },
    inlineButton: { marginTop: 0, marginLeft: SPACING.sm, paddingVertical: 12 },
    groupCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent' },
    groupCardSelected: { borderColor: colors.primary },
    groupName: { fontSize: FONT.body + 1, fontWeight: '800', color: colors.text },
    groupHeader: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.xl },
    groupTitle: { flex: 1, fontSize: FONT.h2 + 2, fontWeight: '800', color: colors.text },
    iconButton: { padding: 6, marginLeft: 4 },
    memberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.cardAlt,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: SPACING.md,
    },
    avatarMe: { backgroundColor: colors.primary },
    avatarText: { fontWeight: '800', color: colors.text },
    avatarTextMe: { color: colors.onPrimary },
    memberName: { flex: 1, fontSize: FONT.body, color: colors.text, fontWeight: '600' },
    expenseHeader: { flexDirection: 'row', alignItems: 'flex-start' },
    debtRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      marginTop: SPACING.sm,
    },
    debtText: { fontSize: FONT.small + 1, color: colors.text, fontWeight: '600' },
    debtAmount: { fontSize: FONT.h3, fontWeight: '800', marginTop: 2 },
    repaidBadge: { flexDirection: 'row', alignItems: 'center' },
    repaidText: { color: colors.income, fontWeight: '700', marginLeft: 4 },
  });
