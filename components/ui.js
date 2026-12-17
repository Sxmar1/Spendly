import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, RADIUS, FONT, cardStyle } from '../constants/theme';

// This is the part where we make a page that scrolls and has the right background colour
export function Screen({ children, scroll = true, style, contentStyle }) {
  const { styles } = useThemedStyles(makeStyles);

  if (!scroll) {
    return <View style={[styles.screen, styles.screenPadding, style]}>{children}</View>;
  }

  return (
    <ScrollView
      style={[styles.screen, style]}
      contentContainerStyle={[styles.screenPadding, styles.screenBottom, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

// This is the part where we make a rounded box that you can also tap if it has onPress
export function Card({ children, style, onPress }) {
  const { styles } = useThemedStyles(makeStyles);

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} style={[styles.card, style]} onPress={onPress}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[styles.card, style]}>{children}</View>;
}

// This is the part where we make a button that can be primary, secondary, danger or ghost
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  small = false,
  style,
}) {
  const { colors, styles } = useThemedStyles(makeStyles);

  let textColor = colors.onPrimary;
  let boxStyle = styles.buttonPrimary;
  if (variant === 'secondary') {
    textColor = colors.primary;
    boxStyle = styles.buttonSecondary;
  } else if (variant === 'danger') {
    textColor = colors.expense;
    boxStyle = styles.buttonDanger;
  } else if (variant === 'ghost') {
    textColor = colors.primary;
    boxStyle = styles.buttonGhost;
  }

  let sizeStyle = null;
  let textSizeStyle = null;
  let iconSize = 18;
  if (small) {
    sizeStyle = styles.buttonSmall;
    textSizeStyle = styles.buttonTextSmall;
    iconSize = 16;
  }

  let fadeStyle = null;
  if (disabled) {
    fadeStyle = { opacity: 0.5 };
  }

  // This is the part where we show a spinner while loading, or the icon and title when not
  let content;
  if (loading) {
    content = <ActivityIndicator color={textColor} />;
  } else {
    content = (
      <View style={styles.buttonInner}>
        {icon ? (
          <Ionicons name={icon} size={iconSize} color={textColor} style={{ marginRight: 6 }} />
        ) : null}
        <Text style={[styles.buttonText, textSizeStyle, { color: textColor }]}>{title}</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.button, sizeStyle, boxStyle, fadeStyle, style]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {content}
    </TouchableOpacity>
  );
}

// This is the part where we make a text input with a label, a hint and an error message
export function Field({ label, error, hint, style, inputStyle, ...inputProps }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  let errorStyle = null;
  if (error) {
    errorStyle = styles.inputError;
  }

  return (
    <View style={[styles.fieldBox, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, errorStyle, inputStyle]}
        placeholderTextColor={colors.subText}
        {...inputProps}
      />
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? <ErrorText text={error} /> : null}
    </View>
  );
}

// This is the part where we show a red error message with a warning icon
export function ErrorText({ text, style }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  if (!text) {
    return null;
  }

  return (
    <View style={[styles.errorRow, style]}>
      <Ionicons name="alert-circle" size={15} color={colors.expense} />
      <Text style={styles.errorText}>{text}</Text>
    </View>
  );
}

// This is the part where we show a green success message with a tick
export function SuccessText({ text, style }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  if (!text) {
    return null;
  }

  return (
    <View style={[styles.errorRow, { justifyContent: 'center' }, style]}>
      <Ionicons name="checkmark-circle" size={16} color={colors.income} />
      <Text style={[styles.errorText, { color: colors.income }]}>{text}</Text>
    </View>
  );
}

// This is the part where we make a dropdown that looks the same as a Field
export function PickerField({ label, selectedValue, onValueChange, items, style }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  let pickerStyle = { color: colors.text, backgroundColor: 'transparent' };
  if (Platform.OS === 'web') {
    pickerStyle = styles.pickerWeb;
  }

  return (
    <View style={[styles.fieldBox, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          style={pickerStyle}
          dropdownIconColor={colors.subText}
        >
          {items.map((item) => (
            <Picker.Item key={String(item.value)} label={item.label} value={item.value} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

// This is the part where we make a small pill button for moods and filters
export function Chip({ label, emoji, active, onPress, style }) {
  const { styles } = useThemedStyles(makeStyles);

  let chipStyle = styles.chip;
  let textStyle = styles.chipText;
  if (active) {
    chipStyle = [styles.chip, styles.chipActive];
    textStyle = [styles.chipText, styles.chipTextActive];
  }

  return (
    <TouchableOpacity activeOpacity={0.8} style={[chipStyle, style]} onPress={onPress}>
      {emoji ? <Text style={styles.chipEmoji}>{emoji}</Text> : null}
      <Text style={textStyle}>{label}</Text>
    </TouchableOpacity>
  );
}

// This is the part where we make a row of choices where only one can be selected
export function Segmented({ options, value, onChange, style }) {
  const { styles } = useThemedStyles(makeStyles);

  return (
    <View style={[styles.segmented, style]}>
      {options.map((option) => {
        let segmentStyle = styles.segment;
        let textStyle = styles.segmentText;
        if (option.value === value) {
          segmentStyle = [styles.segment, styles.segmentActive];
          textStyle = [styles.segmentText, styles.segmentTextActive];
        }

        return (
          <TouchableOpacity
            key={option.value}
            activeOpacity={0.8}
            style={segmentStyle}
            onPress={() => onChange(option.value)}
          >
            <Text style={textStyle}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// This is the part where we show a section title with an optional link on the right
export function SectionHeader({ title, actionLabel, onAction, style }) {
  const { styles } = useThemedStyles(makeStyles);

  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// This is the part where we show a friendly message when a list is empty
export function EmptyState({ icon = 'sparkles-outline', title, text, style }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  return (
    <View style={[styles.empty, style]}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      {title ? <Text style={styles.emptyTitle}>{title}</Text> : null}
      {text ? <Text style={styles.emptyText}>{text}</Text> : null}
    </View>
  );
}

// This is the part where we make a round coloured circle with an icon or emoji inside
export function IconCircle({ icon, emoji, color, background, size = 42 }) {
  const { colors } = useThemedStyles(makeStyles);

  let circleColor = colors.primarySoft;
  if (background) {
    circleColor = background;
  }

  let iconColor = colors.primary;
  if (color) {
    iconColor = color;
  }

  let inside;
  if (emoji) {
    inside = <Text style={{ fontSize: size * 0.45 }}>{emoji}</Text>;
  } else {
    inside = <Ionicons name={icon} size={size * 0.48} color={iconColor} />;
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: circleColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {inside}
    </View>
  );
}

// This is the part where we make a pop-up card with a title and a close button
export function ModalSheet({ visible, onClose, title, children }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  return (
    <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.subText} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// This is the part where we build all the styles again whenever light or dark mode changes
const makeStyles = (colors, isDark) => {
  let segmentShadow = {
    elevation: 1,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  };
  if (isDark) {
    segmentShadow = {};
  }

  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    screenPadding: { padding: SPACING.lg },
    screenBottom: { paddingBottom: 40 },
    card: { ...cardStyle(colors, isDark), padding: SPACING.lg, marginTop: SPACING.md },

    button: {
      borderRadius: RADIUS.pill,
      paddingVertical: 14,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SPACING.md,
    },
    buttonSmall: { paddingVertical: 9, paddingHorizontal: 16, marginTop: SPACING.sm },
    buttonInner: { flexDirection: 'row', alignItems: 'center' },
    buttonPrimary: { backgroundColor: colors.primary },
    buttonSecondary: { backgroundColor: colors.primarySoft },
    buttonDanger: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.expense },
    buttonGhost: { backgroundColor: 'transparent' },
    buttonText: { fontSize: FONT.body + 1, fontWeight: '700' },
    buttonTextSmall: { fontSize: FONT.small + 1 },

    fieldBox: { marginTop: SPACING.md },
    label: { fontSize: FONT.small, fontWeight: '700', color: colors.subText, marginBottom: 6 },
    input: {
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.md,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: FONT.body + 1,
      color: colors.text,
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    inputError: { borderColor: colors.expense },
    hint: { fontSize: FONT.small, color: colors.subText, marginTop: 6 },
    errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
    errorText: { color: colors.expense, fontSize: FONT.small, fontWeight: '600', marginLeft: 5, flexShrink: 1 },
    pickerBox: { backgroundColor: colors.cardAlt, borderRadius: RADIUS.md, overflow: 'hidden' },
    pickerWeb: {
      height: 48,
      paddingHorizontal: 12,
      borderWidth: 0,
      fontSize: FONT.body + 1,
      color: colors.text,
      backgroundColor: colors.cardAlt,
    },

    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: RADIUS.pill,
      backgroundColor: colors.cardAlt,
      marginRight: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    chipActive: { backgroundColor: colors.primary },
    chipEmoji: { fontSize: 15, marginRight: 6 },
    chipText: { fontSize: FONT.small + 1, color: colors.text, fontWeight: '600' },
    chipTextActive: { color: colors.onPrimary },

    segmented: {
      flexDirection: 'row',
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.pill,
      padding: 4,
    },
    segment: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.pill, alignItems: 'center' },
    segmentActive: { backgroundColor: colors.card, ...segmentShadow },
    segmentText: { fontSize: FONT.small + 1, fontWeight: '600', color: colors.subText },
    segmentTextActive: { color: colors.text, fontWeight: '700' },

    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: SPACING.xl,
      marginBottom: SPACING.xs,
    },
    sectionTitle: { fontSize: FONT.h3 + 1, fontWeight: '800', color: colors.text },
    sectionAction: { fontSize: FONT.small + 1, fontWeight: '700', color: colors.primary },

    empty: { alignItems: 'center', paddingVertical: SPACING.xl, paddingHorizontal: SPACING.lg },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.md,
    },
    emptyTitle: { fontSize: FONT.h3, fontWeight: '700', color: colors.text, textAlign: 'center' },
    emptyText: { fontSize: FONT.small + 1, color: colors.subText, textAlign: 'center', marginTop: 4, lineHeight: 20 },

    overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center', padding: SPACING.lg },
    sheet: {
      width: '100%',
      maxWidth: 460,
      maxHeight: '88%',
      backgroundColor: colors.card,
      borderRadius: RADIUS.lg + 4,
      padding: SPACING.xl - 4,
    },
    sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
    sheetTitle: { fontSize: FONT.h2 + 2, fontWeight: '800', color: colors.text, flex: 1 },
  });
};
