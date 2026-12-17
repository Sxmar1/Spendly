import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../hooks/useTheme';
import { RADIUS, FONT, SPACING } from '../constants/theme';
import { Field } from './ui';
import { dateToString, getTodayString, isValidDate, stringToDate } from '../utils/helpers';

// This is the part where the user picks a date with the phone's calendar
export default function DateField({ label, value, onChange }) {
  const { colors, isDark, styles } = useThemedStyles(makeStyles);
  const [showPicker, setShowPicker] = useState(false);

  // This is the part where the web version just lets you type the date
  if (Platform.OS === 'web') {
    return (
      <Field
        label={label}
        placeholder="YYYY-MM-DD"
        value={value}
        onChangeText={onChange}
        maxLength={10}
        hint="Type the date like 2026-12-15"
      />
    );
  }

  // This is the part where we save the date the user picked from the calendar
  const handlePick = (event, pickedDate) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'set' && pickedDate) {
      onChange(dateToString(pickedDate));
    }
  };

  let date = new Date();
  if (isValidDate(value)) {
    date = stringToDate(value);
  }

  let dateText = date.toDateString();
  if (value === getTodayString()) {
    dateText = 'Today';
  }

  let pickerDisplay = 'default';
  if (Platform.OS === 'ios') {
    pickerDisplay = 'inline';
  }

  let pickerTheme = 'light';
  if (isDark) {
    pickerTheme = 'dark';
  }

  return (
    <View style={styles.box}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      {/* This is the part where tapping the box opens or closes the calendar */}
      <TouchableOpacity style={styles.input} onPress={() => setShowPicker(!showPicker)}>
        <Ionicons name="calendar-outline" size={18} color={colors.primary} />
        <Text style={styles.dateText}>{dateText}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.subText} />
      </TouchableOpacity>

      {showPicker ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={pickerDisplay}
          maximumDate={new Date()}
          onChange={handlePick}
          themeVariant={pickerTheme}
          accentColor={colors.primary}
        />
      ) : null}

      {/* This is the part where iPhones get a Done button because the calendar stays open */}
      {showPicker && Platform.OS === 'ios' ? (
        <TouchableOpacity style={styles.doneButton} onPress={() => setShowPicker(false)}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// This is the part where we set up the styles for the date box
const makeStyles = (colors) =>
  StyleSheet.create({
    box: { marginTop: SPACING.md },
    label: { fontSize: FONT.small, fontWeight: '700', color: colors.subText, marginBottom: 6 },
    input: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.md,
      paddingHorizontal: 14,
      paddingVertical: 13,
    },
    dateText: { flex: 1, fontSize: FONT.body + 1, color: colors.text, marginLeft: 10 },
    doneButton: { alignSelf: 'flex-end', padding: 8 },
    doneText: { color: colors.primary, fontWeight: '700', fontSize: FONT.body + 1 },
  });
