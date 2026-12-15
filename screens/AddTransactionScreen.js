// Add / Edit Transaction screen
// if we get a transaction in route.params we are EDITING, otherwise we are ADDING
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { connect } from 'react-redux';
import { addTransaction, editTransaction, deleteTransaction } from '../redux/actions';
import { COLORS } from '../constants/colors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import { getTodayString, isValidDate, makeId, showMessage } from '../utils/helpers';

function AddTransactionScreen({ navigation, route, onAdd, onEdit, onDelete }) {
  // this is the transaction we are editing (or undefined when adding a new one)
  const existing = route.params ? route.params.transaction : undefined;
  const isEditing = existing !== undefined;

  // these hold what the user types into the form (controlled components)
  const [type, setType] = useState(isEditing ? existing.type : 'expense');
  const [amount, setAmount] = useState(isEditing ? String(existing.amount) : '');
  const [category, setCategory] = useState(isEditing ? existing.category : EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(isEditing ? existing.date : getTodayString());
  const [note, setNote] = useState(isEditing ? existing.note : '');

  // this changes the header title to "Edit Transaction" when editing (Week 7)
  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Edit Transaction' : 'Add Transaction' });
  }, [navigation, isEditing]);

  // this shows the right category list for expenses or income
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  // this switches between Expense and Income and resets the category
  const changeType = (newType) => {
    setType(newType);
    setCategory(newType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  // this is where we check the form and then save the transaction
  const handleSave = () => {
    const amountNumber = parseFloat(amount);

    // simple checks so we don't save bad data
    if (isNaN(amountNumber) || amountNumber <= 0) {
      Alert.alert('Oops', 'Please enter an amount bigger than 0.');
      return;
    }
    if (!isValidDate(date)) {
      Alert.alert('Oops', 'Please enter the date like 2026-12-15 (YYYY-MM-DD).');
      return;
    }

    // this builds the transaction object we send to the store
    const transaction = {
      id: isEditing ? existing.id : makeId(),
      type: type,
      amount: amountNumber,
      category: category,
      date: date,
      note: note.trim(),
    };

    if (isEditing) {
      onEdit(transaction);
      showMessage('Transaction updated');
    } else {
      onAdd(transaction);
      showMessage(type === 'expense' ? 'Expense added' : 'Income added');
    }
    // this sends the user back to the screen they came from
    navigation.goBack();
  };

  // this asks "are you sure?" before deleting (Week 11 - Alert)
  const handleDelete = () => {
    Alert.alert('Delete transaction', 'This cannot be undone. Delete it?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          onDelete(existing.id);
          showMessage('Transaction deleted');
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* ---------- Expense / Income toggle ---------- */}
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typeButton, type === 'expense' && { backgroundColor: COLORS.expense }]}
          onPress={() => changeType('expense')}
        >
          <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, type === 'income' && { backgroundColor: COLORS.income }]}
          onPress={() => changeType('income')}
        >
          <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>
            Income
          </Text>
        </TouchableOpacity>
      </View>

      {/* ---------- amount ---------- */}
      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />

      {/* ---------- category (Week 5 - Picker) ---------- */}
      <Text style={styles.label}>Category</Text>
      <View style={styles.pickerBox}>
        <Picker selectedValue={category} onValueChange={(value) => setCategory(value)}>
          {categories.map((item) => (
            <Picker.Item key={item} label={item} value={item} />
          ))}
        </Picker>
      </View>

      {/* ---------- date ---------- */}
      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="2026-12-15"
        value={date}
        onChangeText={setDate}
        maxLength={10}
      />

      {/* ---------- note ---------- */}
      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        placeholder="e.g. Lunch with friends"
        value={note}
        onChangeText={setNote}
        multiline={true}
      />

      {/* ---------- buttons ---------- */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>{isEditing ? 'Save Changes' : 'Add Transaction'}</Text>
      </TouchableOpacity>

      {isEditing ? (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteText}>Delete Transaction</Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

// this gives the screen functions that send actions to the store (Week 6)
const mapDispatchToProps = (dispatch) => ({
  onAdd: (transaction) => dispatch(addTransaction(transaction)),
  onEdit: (transaction) => dispatch(editTransaction(transaction)),
  onDelete: (id) => dispatch(deleteTransaction(id)),
});

// this screen does not need to read the store, so the first value is null
export default connect(null, mapDispatchToProps)(AddTransactionScreen);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  typeRow: { flexDirection: 'row', marginBottom: 10 },
  typeButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  typeText: { fontSize: 16, fontWeight: 'bold', color: COLORS.subText },
  typeTextActive: { color: 'white' },
  label: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  noteInput: { height: 90, textAlignVertical: 'top' },
  pickerBox: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 24,
  },
  saveText: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  deleteButton: {
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.expense,
  },
  deleteText: { color: COLORS.expense, fontSize: 16, fontWeight: 'bold' },
});
