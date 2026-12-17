import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import TransactionItem from '../components/TransactionItem';
import { Chip, EmptyState, PickerField } from '../components/ui';
import { deleteTransaction } from '../redux/actions';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT } from '../constants/theme';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import {
  formatMoney,
  getCurrencySymbol,
  getTotals,
  sortNewestFirst,
  showMessage,
} from '../utils/helpers';

// This is the part where we list the filter chips at the top
const TYPE_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Expenses', value: 'expense' },
  { label: 'Income', value: 'income' },
  { label: 'Savings', value: 'savings' },
];

// This is the part where we make the list of choices for the category dropdown
const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES, 'Savings'];
const CATEGORY_OPTIONS = [{ label: 'All categories', value: 'All' }];
ALL_CATEGORIES.forEach((category) => {
  CATEGORY_OPTIONS.push({ label: category, value: category });
});

// This is the part where we build the transactions list screen
function TransactionsScreen({ navigation, transactions, currency, hourlyWage, removeTransaction }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // This is the part where we search and filter the list
  const search = searchText.toLowerCase();
  const sorted = sortNewestFirst(transactions);

  const filtered = sorted.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) {
      return false;
    }
    if (categoryFilter !== 'All' && item.category !== categoryFilter) {
      return false;
    }

    let note = '';
    if (item.note) {
      note = item.note.toLowerCase();
    }
    const matchesNote = note.includes(search);
    const matchesCategory = item.category.toLowerCase().includes(search);
    return matchesNote || matchesCategory;
  });

  // This is the part where we add up the totals of what is showing
  const totals = getTotals(filtered);

  // This is the part where we pick the message for an empty list
  let emptyTitle = 'Nothing matches';
  let emptyText = 'Try a different search or filter.';
  if (transactions.length === 0) {
    emptyTitle = 'No transactions yet';
    emptyText = 'Tap the + button to add your first one.';
  }

  // This is the part where we open a transaction when it is tapped
  const openTransaction = (item) => {
    if (item.type === 'savings') {
      navigation.navigate('Goals');
    } else {
      navigation.navigate('Add Transaction', { transaction: item });
    }
  };

  // This is the part where we draw one row in the list
  const renderTransaction = ({ item }) => {
    let handleDelete = undefined;
    if (item.type !== 'savings') {
      handleDelete = () => {
        removeTransaction(item.id);
        showMessage('Transaction deleted');
      };
    }

    return (
      <TransactionItem
        item={item}
        currency={currency}
        hourlyWage={hourlyWage}
        onPress={() => openTransaction(item)}
        onDelete={handleDelete}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        {/* This is the part where we show the search box */}
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.subText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes or categories"
            placeholderTextColor={colors.subText}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText !== '' && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={18} color={colors.subText} />
            </TouchableOpacity>
          )}
        </View>

        {/* This is the part where we show the type filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          keyboardShouldPersistTaps="handled"
        >
          {TYPE_FILTERS.map((filter) => (
            <Chip
              key={filter.value}
              label={filter.label}
              active={typeFilter === filter.value}
              onPress={() => setTypeFilter(filter.value)}
            />
          ))}
        </ScrollView>

        {/* This is the part where we show the category dropdown */}
        <PickerField
          selectedValue={categoryFilter}
          onValueChange={(value) => setCategoryFilter(value)}
          items={CATEGORY_OPTIONS}
          style={{ marginTop: 0 }}
        />

        {/* This is the part where we show the totals line */}
        <View style={styles.totalsRow}>
          <Text style={styles.totalsText}>{filtered.length} shown</Text>
          <Text style={styles.totalsText}>
            <Text style={{ color: colors.income }}>+{formatMoney(totals.income, currency)}</Text>
            {'   '}
            <Text style={{ color: colors.expense }}>-{formatMoney(totals.expenses, currency)}</Text>
            {totals.savings > 0 && (
              <Text style={{ color: colors.savings }}>{'   '}🐷 {formatMoney(totals.savings, currency)}</Text>
            )}
          </Text>
        </View>
      </View>

      {/* This is the part where we show the list of transactions */}
      <FlatList
        data={filtered}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="search-outline" title={emptyTitle} text={emptyText} />}
      />

      {/* This is the part where we show the round add button in the corner */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.fab}
        onPress={() => navigation.navigate('Add Transaction')}
      >
        <Ionicons name="add" size={30} color={colors.onPrimary} />
      </TouchableOpacity>
    </View>
  );
}

// This is the part where we get the data we need from the redux store
const mapStateToProps = (state) => ({
  transactions: state.transactions.list,
  currency: getCurrencySymbol(state),
  hourlyWage: state.settings.hourlyWage,
});

// This is the part where we send the delete action to the redux store
const mapDispatchToProps = (dispatch) => ({
  removeTransaction: (id) => dispatch(deleteTransaction(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(TransactionsScreen);

// This is the part where we make the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    top: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
    list: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.md,
      paddingHorizontal: 14,
    },
    searchInput: { flex: 1, paddingVertical: 12, paddingHorizontal: 10, fontSize: FONT.body, color: colors.text },
    chipRow: { marginTop: SPACING.md, flexGrow: 0 },
    totalsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: SPACING.md,
      marginBottom: SPACING.xs,
    },
    totalsText: { color: colors.subText, fontSize: FONT.small, fontWeight: '600' },
    fab: {
      position: 'absolute',
      right: 20,
      bottom: 20,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 6,
      shadowColor: colors.primary,
      shadowOpacity: 0.35,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
    },
  });
