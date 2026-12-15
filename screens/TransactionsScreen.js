// Transactions screen
// shows every personal income + expense with search and filters
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { connect } from 'react-redux';
import TransactionItem from '../components/TransactionItem';
import { deleteTransaction } from '../redux/actions';
import { COLORS } from '../constants/colors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import {
  formatMoney,
  getCurrencySymbol,
  getTotals,
  sortNewestFirst,
  showMessage,
} from '../utils/helpers';

// these are the three filter buttons at the top
const TYPE_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Expenses', value: 'expense' },
  { label: 'Income', value: 'income' },
];

function TransactionsScreen({ navigation, transactions, currency, removeTransaction }) {
  // these hold what the user typed / picked in the search and filters
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // this is where we search and filter the list
  const filtered = sortNewestFirst(transactions).filter((item) => {
    // 1. filter by type (all / expense / income)
    if (typeFilter !== 'all' && item.type !== typeFilter) {
      return false;
    }
    // 2. filter by category
    if (categoryFilter !== 'All' && item.category !== categoryFilter) {
      return false;
    }
    // 3. search the note and the category name
    const search = searchText.toLowerCase();
    const matchesNote = item.note.toLowerCase().includes(search);
    const matchesCategory = item.category.toLowerCase().includes(search);
    return matchesNote || matchesCategory;
  });

  // this adds up the totals of whatever is showing right now
  const totals = getTotals(filtered);

  // this asks "are you sure?" before deleting (Week 11 - Alert)
  const confirmDelete = (item) => {
    Alert.alert('Delete transaction', 'Do you want to delete "' + item.category + '"?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeTransaction(item.id);
          showMessage('Transaction deleted');
        },
      },
    ]);
  };

  // this is how ONE row in the FlatList is drawn (Week 5 - FlatList)
  const renderTransaction = ({ item }) => (
    <TransactionItem
      item={item}
      currency={currency}
      onPress={() => navigation.navigate('Add Transaction', { transaction: item })}
      onDelete={() => confirmDelete(item)}
    />
  );

  return (
    <View style={styles.screen}>
      {/* ---------- search box ---------- */}
      <TextInput
        style={styles.search}
        placeholder="🔍 Search by note or category"
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* ---------- All / Expenses / Income buttons ---------- */}
      <View style={styles.filterRow}>
        {TYPE_FILTERS.map((filter) => {
          const isActive = typeFilter === filter.value;
          return (
            <TouchableOpacity
              key={filter.value}
              style={[styles.filterButton, isActive && styles.filterButtonActive]}
              onPress={() => setTypeFilter(filter.value)}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ---------- category dropdown (Week 5 - Picker) ---------- */}
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={categoryFilter}
          onValueChange={(value) => setCategoryFilter(value)}
        >
          <Picker.Item label="All categories" value="All" />
          {[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((category) => (
            <Picker.Item key={category} label={category} value={category} />
          ))}
        </Picker>
      </View>

      {/* ---------- small totals line ---------- */}
      <Text style={styles.totalsText}>
        {filtered.length} shown · In {formatMoney(totals.income, currency)} · Out{' '}
        {formatMoney(totals.expenses, currency)}
      </Text>

      {/* ---------- the list ---------- */}
      <FlatList
        data={filtered}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 90 }}
        ListEmptyComponent={<Text style={styles.empty}>No transactions found.</Text>}
      />

      {/* ---------- round + button in the corner ---------- */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Add Transaction')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// this gives the screen the transactions list from the store (Week 6)
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  currency: getCurrencySymbol(state),
});

// this gives the screen a function that sends the delete action to the store
const mapDispatchToProps = (dispatch) => ({
  removeTransaction: (id) => dispatch(deleteTransaction(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(TransactionsScreen);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  search: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
  },
  filterRow: { flexDirection: 'row', marginTop: 10 },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  filterButtonActive: { backgroundColor: COLORS.primary },
  filterText: { color: COLORS.primary, fontWeight: 'bold' },
  filterTextActive: { color: 'white' },
  pickerBox: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginTop: 10,
  },
  totalsText: { color: COLORS.subText, marginVertical: 8, fontSize: 13 },
  empty: { textAlign: 'center', color: COLORS.subText, marginTop: 30 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabText: { color: 'white', fontSize: 32, marginTop: -2 },
});
