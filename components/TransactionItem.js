import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../hooks/useTheme';
import { RADIUS, FONT, cardStyle } from '../constants/theme';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants/categories';
import { getMood } from '../constants/moods';
import { confirmAction, formatMoney, formatWorkTime } from '../utils/helpers';

const SWIPE_TO_DELETE = 110;
const NEW_ROW_TIME = 4000;

// This is the part where we show one transaction as a row in the list
export default function TransactionItem({ item, currency, hourlyWage, onPress, onDelete }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  const scale = useRef(new Animated.Value(1)).current;
  const highlight = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const collapse = useRef(new Animated.Value(1)).current;

  const [rowWidth, setRowWidth] = useState(400);
  const [rowHeight, setRowHeight] = useState(0);
  const [collapsing, setCollapsing] = useState(false);
  const [swipedAway, setSwipedAway] = useState(false);

  // This is the part where a new row pops and flashes green when it is first added
  useEffect(() => {
    if (!item.createdAt) {
      return;
    }
    const age = Date.now() - item.createdAt;
    if (age >= NEW_ROW_TIME) {
      return;
    }

    Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.92, duration: 140, useNativeDriver: false }),
        Animated.spring(scale, { toValue: 1, friction: 4, tension: 90, useNativeDriver: false }),
      ]),
      Animated.sequence([
        Animated.timing(highlight, { toValue: 1, duration: 200, useNativeDriver: false }),
        Animated.delay(700),
        Animated.timing(highlight, { toValue: 0, duration: 700, useNativeDriver: false }),
      ]),
    ]).start();
  }, []);

  // This is the part where the row slides away and fades out, then shrinks to nothing
  const playDelete = () => {
    setCollapsing(true);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(translateX, { toValue: -rowWidth, duration: 250, useNativeDriver: false }),
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: false }),
      ]),
      Animated.timing(collapse, { toValue: 0, duration: 220, useNativeDriver: false }),
    ]).start(() => onDelete());
  };

  // This is the part where the row slides back if the user changes their mind
  const springBack = () => {
    Animated.spring(translateX, { toValue: 0, friction: 6, useNativeDriver: false }).start();
  };

  // This is the part where we ask "are you sure?" before deleting
  const askDelete = () => {
    let name = item.category;
    if (item.note) {
      name = item.note;
    }
    confirmAction('Delete transaction', 'Delete "' + name + '"?', 'Delete', playDelete, springBack);
  };

  // This is the part where the user can swipe the row to the left to delete it
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (event, gesture) => {
        const sideways = Math.abs(gesture.dx);
        const upDown = Math.abs(gesture.dy);
        return sideways > 12 && sideways > upDown * 1.5;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (event, gesture) => {
        if (gesture.dx < 0) {
          translateX.setValue(gesture.dx);
        } else {
          translateX.setValue(0);
        }
      },
      onPanResponderRelease: (event, gesture) => {
        if (gesture.dx < -SWIPE_TO_DELETE) {
          setSwipedAway(true);
        } else {
          Animated.spring(translateX, { toValue: 0, friction: 6, useNativeDriver: false }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, { toValue: 0, friction: 6, useNativeDriver: false }).start();
      },
    })
  ).current;

  // This is the part where we ask to delete once the row was swiped far enough
  useEffect(() => {
    if (swipedAway) {
      setSwipedAway(false);
      askDelete();
    }
  }, [swipedAway]);

  // This is the part where we pick the amount colour, the sign and the icon background
  let amountColor = colors.text;
  let iconBackground = colors.primary + '22';
  if (CATEGORY_COLORS[item.category]) {
    iconBackground = CATEGORY_COLORS[item.category] + '22';
  }
  let sign = '-';
  if (item.type === 'income') {
    amountColor = colors.income;
    iconBackground = colors.primarySoft;
    sign = '+';
  } else if (item.type === 'savings') {
    amountColor = colors.savings;
    iconBackground = colors.savingsSoft;
  }

  // This is the part where we make the little mood and worth it tags
  const tags = [];
  const mood = getMood(item.mood);
  if (mood) {
    tags.push(mood.emoji + ' ' + mood.label);
  }
  if (item.worth === 'yes') {
    tags.push('👍 Worth it');
  } else if (item.worth === 'no') {
    tags.push('👎 Regret');
  }

  // This is the part where we work out the hours of work for an expense
  let workTime = '';
  if (item.type === 'expense') {
    workTime = formatWorkTime(item.amount, hourlyWage);
  }

  // This is the part where we pick the text for the title, the line under it and the icon
  let title = item.category;
  let subText = item.date;
  if (item.note) {
    title = item.note;
    subText = item.category + ' · ' + item.date;
  }
  let categoryIcon = '💲';
  if (CATEGORY_ICONS[item.category]) {
    categoryIcon = CATEGORY_ICONS[item.category];
  }

  // This is the part where the animated numbers turn into colours and see-through values
  const backgroundColor = highlight.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.card, colors.primarySoft],
  });
  const deleteHintOpacity = translateX.interpolate({
    inputRange: [-SWIPE_TO_DELETE, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  // This is the part where the row height shrinks to zero while it is being deleted
  let heightStyle = null;
  if (collapsing && rowHeight > 0) {
    heightStyle = {
      height: collapse.interpolate({ inputRange: [0, 1], outputRange: [0, rowHeight] }),
    };
  }

  // This is the part where we remember how big the row is so the delete animation knows
  const handleLayout = (event) => {
    if (!collapsing) {
      setRowWidth(event.nativeEvent.layout.width);
      setRowHeight(event.nativeEvent.layout.height);
    }
  };

  let swipeHandlers = {};
  if (onDelete) {
    swipeHandlers = panResponder.panHandlers;
  }

  return (
    <Animated.View style={[styles.wrapper, heightStyle]} onLayout={handleLayout}>
      <View style={styles.space}>
        {/* This is the part where the red delete area shows up behind the row while swiping */}
        {onDelete ? (
          <Animated.View style={[styles.deleteBehind, { opacity: deleteHintOpacity }]}>
            <Ionicons name="trash" size={20} color="#FFFFFF" />
            <Text style={styles.deleteBehindText}>Delete</Text>
          </Animated.View>
        ) : null}

        <Animated.View
          {...swipeHandlers}
          style={[
            styles.row,
            {
              backgroundColor: backgroundColor,
              opacity: opacity,
              transform: [{ translateX: translateX }, { scale: scale }],
            },
          ]}
        >
          <TouchableOpacity activeOpacity={0.8} style={styles.rowInner} onPress={onPress}>
            {/* This is the part where the round category icon sits on the left */}
            <View style={[styles.iconCircle, { backgroundColor: iconBackground }]}>
              <Text style={styles.icon}>{categoryIcon}</Text>
            </View>

            {/* This is the part where the title, date and tags sit in the middle */}
            <View style={styles.middle}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.sub} numberOfLines={1}>
                {subText}
              </Text>
              {tags.length > 0 ? (
                <View style={styles.tagRow}>
                  {tags.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            {/* This is the part where the amount and hours of work sit on the right */}
            <View style={styles.right}>
              <Text style={[styles.amount, { color: amountColor }]}>
                {sign + formatMoney(item.amount, currency)}
              </Text>
              {workTime ? (
                <Text style={styles.work}>⏱ {workTime.replace(' of work', '')}</Text>
              ) : null}
            </View>

            {/* This is the part where the trash button plays the same delete animation */}
            {onDelete ? (
              <TouchableOpacity style={styles.deleteButton} onPress={askDelete} hitSlop={8}>
                <Ionicons name="trash-outline" size={17} color={colors.subText} />
              </TouchableOpacity>
            ) : null}
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

// This is the part where we set up the styles for the row
const makeStyles = (colors, isDark) =>
  StyleSheet.create({
    wrapper: { overflow: 'hidden' },
    space: { paddingVertical: 5 },
    deleteBehind: {
      position: 'absolute',
      top: 5,
      bottom: 5,
      left: 0,
      right: 0,
      borderRadius: RADIUS.md + 2,
      backgroundColor: colors.expense,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingRight: 20,
    },
    deleteBehindText: { color: '#FFFFFF', fontWeight: '800', marginLeft: 6 },
    row: { ...cardStyle(colors, isDark), borderRadius: RADIUS.md + 2 },
    rowInner: { flexDirection: 'row', alignItems: 'center', padding: 12 },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    icon: { fontSize: 20 },
    middle: { flex: 1 },
    title: { fontSize: FONT.body, fontWeight: '700', color: colors.text },
    sub: { fontSize: FONT.small - 1, color: colors.subText, marginTop: 2 },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
    tag: {
      backgroundColor: colors.cardAlt,
      borderRadius: RADIUS.pill,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginRight: 5,
      marginTop: 2,
    },
    tagText: { fontSize: FONT.tiny, color: colors.subText, fontWeight: '600' },
    right: { alignItems: 'flex-end', marginLeft: 8 },
    amount: { fontSize: FONT.body + 1, fontWeight: '800' },
    work: { fontSize: FONT.tiny, color: colors.subText, marginTop: 3 },
    deleteButton: { marginLeft: 10, padding: 4 },
  });
