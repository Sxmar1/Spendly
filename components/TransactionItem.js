// this component shows ONE transaction as a row in a list
// props: item, currency, onPress (to edit), onDelete (optional)
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/colors';
import { CATEGORY_ICONS } from '../constants/categories';
import { formatMoney } from '../utils/helpers';

export default function TransactionItem({ item, currency, onPress, onDelete }) {
  // this decides if the amount is shown in green (+) or red (-)
  const isIncome = item.type === 'income';
  const amountColor = isIncome ? COLORS.income : COLORS.expense;
  const sign = isIncome ? '+' : '-';

  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      {/* the round category icon on the left */}
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>{CATEGORY_ICONS[item.category] || '💲'}</Text>
      </View>

      {/* the category, note and date in the middle */}
      <View style={styles.middle}>
        <Text style={styles.category}>{item.category}</Text>
        {item.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {item.note}
          </Text>
        ) : null}
        <Text style={styles.date}>{item.date}</Text>
      </View>

      {/* the amount on the right */}
      <Text style={[styles.amount, { color: amountColor }]}>
        {sign}
        {formatMoney(item.amount, currency)}
      </Text>

      {/* the delete button only shows if the screen gave us onDelete */}
      {onDelete ? (
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: { fontSize: 20 },
  middle: { flex: 1 },
  category: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  note: { fontSize: 13, color: COLORS.subText },
  date: { fontSize: 12, color: COLORS.subText, marginTop: 2 },
  amount: { fontSize: 16, fontWeight: 'bold' },
  deleteButton: {
    marginLeft: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FBE4E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { color: COLORS.expense, fontWeight: 'bold' },
});
