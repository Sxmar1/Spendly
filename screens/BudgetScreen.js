// Budget screen
// set a monthly spending limit + a limit per category, and see what is left
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { connect } from 'react-redux';
import ProgressBar from '../components/ProgressBar';
import { setMonthlyLimit, setCategoryLimit } from '../redux/actions';
import { COLORS } from '../constants/colors';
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

function BudgetScreen({ transactions, budget, currency, saveMonthlyLimit, saveCategoryLimit }) {
  // these control the pop-up Modal used to edit a limit (Week 11 - Modal)
  const [showModal, setShowModal] = useState(false);
  const [editingName, setEditingName] = useState(''); // 'monthly' or a category name
  const [limitText, setLimitText] = useState('');

  // this is where we work out this month's spending
  const thisMonth = getThisMonthTransactions(transactions);
  const totals = getTotals(thisMonth);
  const spentByCategory = getSpendingByCategory(thisMonth);

  // this is where we calculate the remaining monthly budget
  const remaining = budget.monthlyLimit - totals.expenses;
  const percentUsed =
    budget.monthlyLimit > 0 ? Math.round((totals.expenses / budget.monthlyLimit) * 100) : 0;

  // this opens the Modal and fills in the current limit
  const openEditor = (name) => {
    const currentLimit =
      name === 'monthly' ? budget.monthlyLimit : budget.categoryLimits[name] || 0;
    setEditingName(name);
    setLimitText(String(currentLimit));
    setShowModal(true);
  };

  // this is where we save the new limit to the store
  const saveLimit = () => {
    const newLimit = parseFloat(limitText);
    if (isNaN(newLimit) || newLimit < 0) {
      Alert.alert('Oops', 'Please enter a number (0 or more).');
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

  // this draws one category row with its own progress bar
  const renderCategoryRow = (category) => {
    const spent = spentByCategory[category] || 0;
    const limit = budget.categoryLimits[category] || 0;
    const left = limit - spent;
    const isOver = limit > 0 && spent > limit;

    // this decides what the small text under the bar says
    let statusText = 'No limit set · tap to add one';
    if (limit > 0) {
      statusText = isOver
        ? formatMoney(Math.abs(left), currency) + ' over limit!'
        : formatMoney(left, currency) + ' left';
    }

    return (
      <TouchableOpacity
        key={category}
        style={styles.categoryRow}
        onPress={() => openEditor(category)}
      >
        <View style={styles.categoryTop}>
          <Text style={styles.categoryName}>
            {CATEGORY_ICONS[category]} {category}
          </Text>
          <Text style={styles.categoryAmount}>
            {formatMoney(spent, currency)}
            {limit > 0 ? ' / ' + formatMoney(limit, currency) : ''}
          </Text>
        </View>
        <ProgressBar
          progress={spent}
          min={0}
          max={limit}
          barColor={isOver ? COLORS.expense : CATEGORY_COLORS[category]}
          backColor={COLORS.primaryLight}
          borderColor={COLORS.border}
        />
        <Text style={[styles.statusText, isOver && { color: COLORS.expense }]}>
          {statusText}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* ---------- monthly budget card ---------- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{getCurrentMonthName()} Budget</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Limit</Text>
              <Text style={styles.statValue}>{formatMoney(budget.monthlyLimit, currency)}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={[styles.statValue, { color: COLORS.expense }]}>
                {formatMoney(totals.expenses, currency)}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>{remaining < 0 ? 'Over by' : 'Remaining'}</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: remaining < 0 ? COLORS.expense : COLORS.income },
                ]}
              >
                {formatMoney(Math.abs(remaining), currency)}
              </Text>
            </View>
          </View>

          <ProgressBar
            progress={totals.expenses}
            min={0}
            max={budget.monthlyLimit}
            barColor={remaining < 0 ? COLORS.expense : COLORS.primary}
            backColor={COLORS.primaryLight}
            borderColor={COLORS.border}
          />
          <Text style={styles.percentText}>{percentUsed}% of your budget used</Text>

          <TouchableOpacity style={styles.editButton} onPress={() => openEditor('monthly')}>
            <Text style={styles.editButtonText}>Edit Monthly Limit</Text>
          </TouchableOpacity>
        </View>

        {/* ---------- category breakdown ---------- */}
        <Text style={styles.sectionTitle}>Spending by Category</Text>
        <Text style={styles.hint}>Tap a category to change its limit</Text>
        {EXPENSE_CATEGORIES.map((category) => renderCategoryRow(category))}
      </ScrollView>

      {/* ---------- pop-up to edit a limit (Week 11 - Modal) ---------- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>
              {editingName === 'monthly' ? 'Monthly Limit' : editingName + ' Limit'}
            </Text>
            <Text style={styles.modalHint}>Enter 0 for no limit</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="decimal-pad"
              value={limitText}
              onChangeText={setLimitText}
              autoFocus={true}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButton} onPress={saveLimit}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// this gives the screen the data it needs from the store (Week 6)
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  budget: state.budget,
  currency: getCurrencySymbol(state),
});

// this gives the screen functions that send budget actions to the store
const mapDispatchToProps = (dispatch) => ({
  saveMonthlyLimit: (limit) => dispatch(setMonthlyLimit(limit)),
  saveCategoryLimit: (category, limit) => dispatch(setCategoryLimit(category, limit)),
});

export default connect(mapStateToProps, mapDispatchToProps)(BudgetScreen);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 12, color: COLORS.subText },
  statValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginTop: 2 },
  percentText: { fontSize: 13, color: COLORS.subText, marginTop: 6 },
  editButton: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 14,
  },
  editButtonText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginTop: 22 },
  hint: { fontSize: 13, color: COLORS.subText, marginBottom: 8 },
  categoryRow: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: { fontSize: 15, fontWeight: 'bold', color: COLORS.text },
  categoryAmount: { fontSize: 14, color: COLORS.text },
  statusText: { fontSize: 12, color: COLORS.subText, marginTop: 5 },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalView: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  modalHint: { fontSize: 13, color: COLORS.subText, marginBottom: 12 },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 18,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  modalButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 20,
    marginLeft: 10,
  },
  cancelButton: { backgroundColor: COLORS.primaryLight },
  cancelText: { color: COLORS.primaryDark, fontWeight: 'bold' },
  saveText: { color: 'white', fontWeight: 'bold' },
});
