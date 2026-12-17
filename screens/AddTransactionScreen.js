import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { connect } from "react-redux";
import DateField from "../components/DateField";
import {
  Button,
  Card,
  Chip,
  ErrorText,
  Field,
  ModalSheet,
  PickerField,
  Screen,
} from "../components/ui";
import {
  addTransaction,
  editTransaction,
  deleteTransaction,
  rateTransaction,
} from "../redux/actions";
import { useThemedStyles } from "../hooks/useTheme";
import { SPACING, RADIUS, FONT } from "../constants/theme";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../constants/categories";
import { MOODS } from "../constants/moods";
import {
  confirmAction,
  formatMoney,
  formatWorkTime,
  getCurrencySymbol,
  getTodayString,
  isValidDate,
  makeId,
  showMessage,
} from "../utils/helpers";
import { canAskWorth } from "../utils/insights";

// This is the part where we build the add and edit transaction screen
function AddTransactionScreen({
  navigation,
  route,
  currency,
  hourlyWage,
  onAdd,
  onEdit,
  onDelete,
  onRate,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);

  // This is the part where we read the route params to see if we are editing
  let params = {};
  if (route.params) {
    params = route.params;
  }
  const existing = params.transaction;
  const isEditing = existing !== undefined;

  let prefill = {};
  if (params.prefill) {
    prefill = params.prefill;
  }

  // This is the part where we work out what the form should start with
  let startType = "expense";
  let startAmount = "";
  let startCategory = EXPENSE_CATEGORIES[0];
  let startDate = getTodayString();
  let startNote = "";
  let startMood = "";

  if (isEditing) {
    startType = existing.type;
    startAmount = String(existing.amount);
    startCategory = existing.category;
    startDate = existing.date;
    startNote = existing.note;
    if (existing.mood) {
      startMood = existing.mood;
    }
  } else {
    if (prefill.amount) {
      startAmount = String(prefill.amount);
    }
    if (prefill.category) {
      startCategory = prefill.category;
    }
  }

  const [type, setType] = useState(startType);
  const [amount, setAmount] = useState(startAmount);
  const [category, setCategory] = useState(startCategory);
  const [date, setDate] = useState(startDate);
  const [note, setNote] = useState(startNote);
  const [mood, setMood] = useState(startMood);
  const [error, setError] = useState("");
  const [justAdded, setJustAdded] = useState(null);

  // This is the part where we change the header title when editing
  useEffect(() => {
    if (isEditing) {
      navigation.setOptions({ title: "Edit Transaction" });
    } else {
      navigation.setOptions({ title: "New Transaction" });
    }
  }, [navigation, isEditing]);

  // This is the part where we switch between expense and income
  const changeType = (newType) => {
    setType(newType);
    if (newType === "expense") {
      setCategory(EXPENSE_CATEGORIES[0]);
    } else {
      setCategory(INCOME_CATEGORIES[0]);
    }
  };

  // This is the part where we pick a mood or clear it if it was already picked
  const pickMood = (key) => {
    if (mood === key) {
      setMood("");
    } else {
      setMood(key);
    }
  };

  // This is the part where we check the form and save the transaction
  const handleSave = () => {
    // Number() rejects text like "12abc", and some Android keyboards type a comma for decimals
    const amountNumber = Number(amount.trim().replace(',', '.'));

    if (amount.trim() === '' || !Number.isFinite(amountNumber) || amountNumber <= 0) {
      setError("Please enter an amount bigger than 0.");
      return;
    }
    if (!isValidDate(date)) {
      setError("Please enter a real date like 2026-12-15 (YYYY-MM-DD).");
      return;
    }
    setError("");

    let oldFields = {};
    let id = "";
    let createdAt = Date.now();
    if (isEditing) {
      oldFields = existing;
      id = existing.id;
      if (existing.createdAt) {
        createdAt = existing.createdAt;
      }
    } else {
      id = makeId();
    }

    let savedMood = undefined;
    if (type === "expense" && mood !== "") {
      savedMood = mood;
    }

    const transaction = {
      ...oldFields,
      id: id,
      type: type,
      amount: amountNumber,
      category: category,
      date: date,
      note: note.trim(),
      mood: savedMood,
      createdAt: createdAt,
    };

    if (isEditing) {
      onEdit(transaction);
      showMessage("Transaction updated");
      navigation.goBack();
      return;
    }

    onAdd(transaction);

    if (canAskWorth(transaction)) {
      setJustAdded(transaction);
      return;
    }

    if (type === "expense") {
      showMessage("Expense added");
    } else {
      showMessage("Income added");
    }
    navigation.goBack();
  };

  // This is the part where we save the worth it answer and close the screen
  const answerWorth = (answer) => {
    if (answer === "later") {
      showMessage("Expense added. We'll ask you tomorrow.");
    } else {
      onRate(justAdded.id, answer);
      showMessage("Expense added");
    }
    setJustAdded(null);
    navigation.goBack();
  };

  // This is the part where we ask before deleting the transaction
  const handleDelete = () => {
    confirmAction(
      "Delete transaction",
      "This cannot be undone. Delete it?",
      "Delete",
      () => {
        onDelete(existing.id);
        showMessage("Transaction deleted");
        navigation.goBack();
      },
    );
  };

  // This is the part where we get the values the screen needs before drawing it
  let categories = INCOME_CATEGORIES;
  let typeColor = colors.income;
  let typeName = "Income";
  if (type === "expense") {
    categories = EXPENSE_CATEGORIES;
    typeColor = colors.expense;
    typeName = "Expense";
  }

  const categoryItems = categories.map((item) => {
    return { label: item, value: item };
  });

  const typedAmount = Number(amount.trim().replace(',', '.'));
  let workTime = "";
  if (type === "expense" && typedAmount > 0) {
    workTime = formatWorkTime(typedAmount, hourlyWage);
  }

  let shownAmount = amount;
  if (amount === "") {
    shownAmount = "0.00";
  }
  let letterCount = shownAmount.length;
  if (letterCount < 4) {
    letterCount = 4;
  }
  const amountWidth = letterCount * 30 + 12;

  let saveTitle = "Add " + typeName;
  let saveIcon = "add";
  if (isEditing) {
    saveTitle = "Save Changes";
    saveIcon = "checkmark";
  }

  let justAddedText = "";
  if (justAdded) {
    justAddedText =
      formatMoney(justAdded.amount, currency) + " on " + justAdded.category;
    if (justAdded.note) {
      justAddedText = justAddedText + " · " + justAdded.note;
    }
  }

  // This is the part where we draw one of the expense or income buttons
  const renderTypeButton = (option, label, activeColor) => {
    const isActive = type === option;
    return (
      <TouchableOpacity
        key={option}
        activeOpacity={0.8}
        style={[
          styles.typeButton,
          isActive && { backgroundColor: activeColor },
        ]}
        onPress={() => changeType(option)}
      >
        <Text style={[styles.typeText, isActive && styles.typeTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we show the expense and income switch */}
      <View style={styles.typeRow}>
        {renderTypeButton("expense", "Expense", colors.expense)}
        {renderTypeButton("income", "Income", colors.income)}
      </View>

      {/* This is the part where we show the big amount box */}
      <View style={styles.amountBox}>
        <Text style={[styles.currency, { color: typeColor }]}>{currency}</Text>
        <TextInput
          style={[styles.amountInput, { color: typeColor, width: amountWidth }]}
          placeholder="0.00"
          placeholderTextColor={colors.subText}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={(value) => {
            setAmount(value);
            setError("");
          }}
        />
      </View>
      {workTime !== "" && (
        <Text style={styles.workTime}>⏱ That's {workTime}</Text>
      )}

      <Card style={{ marginTop: SPACING.lg, paddingTop: SPACING.xs }}>
        {/* This is the part where we show the category dropdown */}
        <PickerField
          label="Category"
          selectedValue={category}
          onValueChange={(value) => setCategory(value)}
          items={categoryItems}
        />

        {/* This is the part where we show the mood chips for expenses */}
        {type === "expense" && (
          <View style={{ marginTop: SPACING.md }}>
            <Text style={styles.label}>How did you feel? (optional)</Text>
            <View style={styles.moodRow}>
              {MOODS.map((item) => (
                <Chip
                  key={item.key}
                  emoji={item.emoji}
                  label={item.label}
                  active={mood === item.key}
                  onPress={() => pickMood(item.key)}
                />
              ))}
            </View>
          </View>
        )}

        {/* This is the part where we show the date and the note */}
        <DateField label="Date" value={date} onChange={setDate} />
        <Field
          label="Note (optional)"
          placeholder="e.g. Lunch with friends"
          value={note}
          onChangeText={setNote}
          multiline={true}
          inputStyle={styles.noteInput}
        />
      </Card>

      <ErrorText text={error} style={{ marginTop: SPACING.md }} />

      {/* This is the part where we show the save and delete buttons */}
      <Button
        title={saveTitle}
        icon={saveIcon}
        onPress={handleSave}
        style={{ marginTop: SPACING.lg }}
      />
      {isEditing && (
        <Button
          title="Delete Transaction"
          icon="trash-outline"
          variant="danger"
          onPress={handleDelete}
        />
      )}

      {/* This is the part where we ask if the new expense was worth it */}
      <ModalSheet
        visible={justAdded !== null}
        onClose={() => answerWorth("later")}
        title="Was it worth it?"
      >
        {justAdded && <Text style={styles.modalHint}>{justAddedText}</Text>}
        <View style={styles.worthRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.worthButton,
              { backgroundColor: colors.expenseSoft },
            ]}
            onPress={() => answerWorth("no")}
          >
            <Text style={styles.worthEmoji}>👎</Text>
            <Text style={styles.worthText}>Not worth it</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.worthButton,
              { backgroundColor: colors.primarySoft },
            ]}
            onPress={() => answerWorth("yes")}
          >
            <Text style={styles.worthEmoji}>👍</Text>
            <Text style={styles.worthText}>Worth it</Text>
          </TouchableOpacity>
        </View>
        <Button
          title="Not sure yet · ask me tomorrow"
          variant="ghost"
          onPress={() => answerWorth("later")}
        />
      </ModalSheet>
    </Screen>
  );
}

// This is the part where we get the data we need from the redux store
const mapStateToProps = (state) => ({
  currency: getCurrencySymbol(state),
  hourlyWage: state.settings.hourlyWage,
});

// This is the part where we send add, edit, delete and rate actions to the redux store
const mapDispatchToProps = (dispatch) => ({
  onAdd: (transaction) => dispatch(addTransaction(transaction)),
  onEdit: (transaction) => dispatch(editTransaction(transaction)),
  onDelete: (id) => dispatch(deleteTransaction(id)),
  onRate: (id, worth) => dispatch(rateTransaction(id, worth)),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AddTransactionScreen);

// This is the part where we make the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    typeRow: {
      flexDirection: "row",
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.pill,
      padding: 4,
    },
    typeButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: RADIUS.pill,
      alignItems: "center",
    },
    typeText: { fontSize: FONT.body, fontWeight: "700", color: colors.subText },
    typeTextActive: { color: "#FFFFFF" },
    amountBox: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: SPACING.xl,
    },
    currency: { fontSize: 34, fontWeight: "800", marginRight: 4 },
    amountInput: {
      fontSize: 48,
      fontWeight: "800",
      textAlign: "left",
      padding: 0,
    },
    workTime: {
      color: colors.subText,
      textAlign: "center",
      marginTop: 4,
      fontSize: FONT.small,
    },
    label: {
      fontSize: FONT.small,
      fontWeight: "700",
      color: colors.subText,
      marginBottom: 8,
    },
    moodRow: { flexDirection: "row", flexWrap: "wrap" },
    noteInput: { height: 80, textAlignVertical: "top" },
    modalHint: { fontSize: FONT.body, color: colors.subText },
    worthRow: { flexDirection: "row", marginTop: SPACING.lg },
    worthButton: {
      flex: 1,
      alignItems: "center",
      paddingVertical: SPACING.lg,
      marginHorizontal: 5,
      borderRadius: RADIUS.lg,
    },
    worthEmoji: { fontSize: 34 },
    worthText: {
      fontSize: FONT.body - 1,
      fontWeight: "700",
      color: colors.text,
      marginTop: 6,
    },
  });
