import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { connect } from 'react-redux';
import {
  Button,
  Card,
  ErrorText,
  Field,
  ModalSheet,
  PickerField,
  Screen,
  SectionHeader,
  Segmented,
  SuccessText,
} from '../components/ui';
import { updateSettings, logout, convertCurrency } from '../redux/actions';
import { clearSession } from '../utils/storage';
import { getExchangeRate, getLatestRates } from '../utils/api';
import { showMessage } from '../utils/helpers';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, FONT, RADIUS } from '../constants/theme';

// This is the part where we list the currencies the user can pick
const CURRENCIES = [
  { label: 'Canadian Dollar (CAD $)', value: 'CAD', symbol: '$' },
  { label: 'US Dollar (USD $)', value: 'USD', symbol: '$' },
  { label: 'Euro (EUR €)', value: 'EUR', symbol: '€' },
  { label: 'British Pound (GBP £)', value: 'GBP', symbol: '£' },
  { label: 'Indian Rupee (INR ₹)', value: 'INR', symbol: '₹' },
];
const CURRENCY_CODES = ['CAD', 'USD', 'EUR', 'GBP', 'INR'];

// This is the part where we list the light and dark mode choices
const THEMES = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

// This is the part where we find the symbol for a currency code
const getSymbol = (code) => {
  for (let item of CURRENCIES) {
    if (item.value === code) {
      return item.symbol;
    }
  }
  return '';
};

// This is the part where we build the profile screen
function ProfileScreen({ settings, saveSettings, username, logOut, convertAll }) {
  const { colors, styles } = useThemedStyles(makeStyles);

  let startingWage = '';
  if (settings.hourlyWage) {
    startingWage = String(settings.hourlyWage);
  }

  // This is the part where we keep track of the form inputs and messages
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [notifications, setNotifications] = useState(settings.notifications);
  const [wage, setWage] = useState(startingWage);

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [wageError, setWageError] = useState('');
  const [message, setMessage] = useState('');

  // This is the part where we keep track of the live exchange rates
  const [rates, setRates] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState('');

  // This is the part where we keep track of the switch currency pop-up
  const [pending, setPending] = useState(null);
  const [pendingLoading, setPendingLoading] = useState(false);

  // This is the part where we load today's rates from the Frankfurter API
  const loadRates = async () => {
    setRatesLoading(true);
    setRatesError('');
    try {
      const result = await getLatestRates(settings.currency, CURRENCY_CODES);
      setRates(result);
    } catch (error) {
      setRatesError("Couldn't load exchange rates. Check your internet connection.");
    }
    setRatesLoading(false);
  };

  // This is the part where we load the rates when the screen opens or the currency changes
  useEffect(() => {
    loadRates();
  }, [settings.currency]);

  // This is the part where we get today's rate and ask before switching currency
  const pickCurrency = async (code) => {
    if (code === settings.currency) {
      return;
    }

    const symbol = getSymbol(code);
    setPending({ code: code, symbol: symbol });
    setPendingLoading(true);

    try {
      const result = await getExchangeRate(settings.currency, code);
      setPending({ code: code, symbol: symbol, rate: result.rate, date: result.date });
    } catch (error) {
      setPending({
        code: code,
        symbol: symbol,
        error: "Couldn't get today's rate. Check your internet and try again.",
      });
    }

    setPendingLoading(false);
  };

  // This is the part where we convert every amount in the app to the new currency
  const confirmConvert = () => {
    convertAll(pending.rate, pending.code, pending.symbol);

    if (settings.hourlyWage) {
      const newWage = Math.round(settings.hourlyWage * pending.rate * 100) / 100;
      setWage(String(newWage));
    }

    showMessage('Everything is now in ' + pending.code);
    setPending(null);
  };

  // This is the part where we log the user out
  const handleLogout = async () => {
    try {
      await clearSession();
    } finally {
      logOut();
    }
  };

  // This is the part where we change light or dark mode right away
  const changeTheme = (theme) => {
    saveSettings({ theme: theme });
  };

  // This is the part where we check the form and save the settings
  const handleSave = () => {
    let valid = true;

    setNameError('');
    setEmailError('');
    setWageError('');
    setMessage('');

    if (name.trim() === '') {
      setNameError('Please enter your name.');
      valid = false;
    }

    const cleanEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (cleanEmail !== '' && !emailPattern.test(cleanEmail)) {
      setEmailError('Please enter a valid email.');
      valid = false;
    }

    let wageNumber = 0;
    if (wage.trim() !== '') {
      wageNumber = Number(wage);
    }
    if (!Number.isFinite(wageNumber) || wageNumber < 0) {
      setWageError('Please enter a valid hourly wage (or leave it empty).');
      valid = false;
    }

    if (!valid) {
      return;
    }

    saveSettings({
      name: name.trim(),
      email: cleanEmail,
      notifications: notifications,
      hourlyWage: wageNumber,
    });

    setMessage('Settings saved!');
  };

  // This is the part where we update a box and clear its messages when the user types
  const changeName = (value) => {
    setName(value);
    setNameError('');
    setMessage('');
  };

  const changeEmail = (value) => {
    setEmail(value);
    setEmailError('');
    setMessage('');
  };

  const changeWage = (value) => {
    setWage(value);
    setWageError('');
    setMessage('');
  };

  const changeNotifications = (value) => {
    setNotifications(value);
    setMessage('');
  };

  // This is the part where we pick the name and letter for the profile card
  let displayName = settings.name;
  if (!displayName) {
    displayName = username;
  }

  let avatarLetter = '?';
  if (displayName) {
    avatarLetter = displayName.charAt(0).toUpperCase();
  }

  let hasEmail = false;
  if (settings.email) {
    hasEmail = true;
  }

  // This is the part where we pick which rates to show in the list
  const rateCodes = [];
  if (rates) {
    for (let code of CURRENCY_CODES) {
      if (code !== settings.currency && rates.rates[code]) {
        rateCodes.push(code);
      }
    }
  }

  let ratesNote = 'Updated ';
  if (rates && rates.offline) {
    ratesNote = '⚠️ Offline - showing saved rates from ';
  }

  // This is the part where we pick what to show inside the switch currency pop-up
  let pendingTitle = '';
  let pendingContent = null;

  if (pending) {
    pendingTitle = 'Switch to ' + pending.code + '?';
  }

  if (pendingLoading) {
    pendingContent = (
      <View style={styles.pendingLoading}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.hint}>Getting today's rate…</Text>
      </View>
    );
  } else if (pending && pending.error) {
    pendingContent = (
      <View>
        <ErrorText text={pending.error} />
        <Button title="Try again" icon="refresh" onPress={() => pickCurrency(pending.code)} />
      </View>
    );
  } else if (pending) {
    pendingContent = (
      <View>
        <View style={styles.rateBig}>
          <Text style={styles.rateBigText}>
            1 {settings.currency} = {pending.rate.toFixed(4)} {pending.code}
          </Text>
          <Text style={styles.small}>Exchange rate for {pending.date} (Frankfurter API)</Text>
        </View>
        <Text style={styles.body}>
          All your transactions, budget limits, savings goals, group expenses and hourly wage
          will be converted from {settings.currency} to {pending.code}.
        </Text>
        <Button
          title={'Convert to ' + pending.code}
          icon="swap-horizontal"
          onPress={confirmConvert}
          style={{ marginTop: SPACING.lg }}
        />
        <Button title="Cancel" variant="ghost" onPress={() => setPending(null)} />
      </View>
    );
  }

  return (
    <Screen contentStyle={{ paddingTop: SPACING.xs }}>
      {/* This is the part where we show the profile card */}
      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: SPACING.lg }}>
          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.hint}>@{username}</Text>
          {hasEmail && <Text style={styles.hint}>{settings.email}</Text>}
        </View>
      </Card>

      {/* This is the part where we pick light or dark mode */}
      <SectionHeader title="Appearance" />
      <Card style={{ marginTop: SPACING.sm }}>
        <Text style={styles.label}>Theme</Text>
        <Segmented options={THEMES} value={settings.theme || 'system'} onChange={changeTheme} />
        <Text style={styles.hint}>"System" follows your phone's light or dark mode.</Text>
      </Card>

      {/* This is the part where we edit the name, email and hourly wage */}
      <SectionHeader title="Personal information" />
      <Card style={{ marginTop: SPACING.sm, paddingTop: SPACING.xs }}>
        <Field
          label="Name"
          placeholder="Enter your name"
          value={name}
          onChangeText={changeName}
          error={nameError}
        />
        <Field
          label="Email (optional)"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={changeEmail}
          error={emailError}
        />
        <Field
          label={'Hourly wage in ' + settings.currency + ' (optional)'}
          placeholder="e.g. 17.20"
          keyboardType="decimal-pad"
          value={wage}
          onChangeText={changeWage}
          error={wageError}
          hint="Spendly uses this to show prices as hours of work."
        />
      </Card>

      {/* This is the part where we pick a currency and show today's rates */}
      <SectionHeader title="Currency" />
      <Card style={{ marginTop: SPACING.sm, paddingTop: SPACING.xs }}>
        <PickerField
          label="Your currency"
          selectedValue={settings.currency}
          onValueChange={pickCurrency}
          items={CURRENCIES}
        />
        <Text style={styles.hint}>
          Switching converts all your amounts with today's exchange rate.
        </Text>

        <View style={styles.ratesHeader}>
          <Text style={styles.ratesTitle}>Today's rates</Text>
          <TouchableOpacity onPress={loadRates} disabled={ratesLoading} hitSlop={10}>
            <Ionicons name="refresh" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {ratesLoading && !rates && (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: SPACING.md }} />
        )}
        <ErrorText text={ratesError} />

        {rates && (
          <View>
            {rateCodes.map((code) => (
              <View key={code} style={styles.rateRow}>
                <Text style={styles.rateText}>1 {settings.currency}</Text>
                <Ionicons name="arrow-forward" size={14} color={colors.subText} />
                <Text style={styles.rateValue}>
                  {rates.rates[code].toFixed(4)} {code}
                </Text>
              </View>
            ))}
            <Text style={styles.small}>
              {ratesNote}
              {rates.date} · Frankfurter API
            </Text>
          </View>
        )}
      </Card>

      {/* This is the part where we turn notifications on or off */}
      <SectionHeader title="Preferences" />
      <Card style={{ marginTop: SPACING.sm }}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>Notifications</Text>
            <Text style={styles.hint}>Save your notification preference</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={changeNotifications}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* This is the part where we show the save and log out buttons */}
      <Button title="Save Settings" icon="checkmark" onPress={handleSave} style={{ marginTop: SPACING.xl }} />
      <SuccessText text={message} style={{ marginTop: SPACING.md }} />

      <Button title="Log Out" icon="log-out-outline" variant="danger" onPress={handleLogout} />

      {/* This is the part where we show the app info */}
      <View style={styles.about}>
        <Text style={styles.aboutTitle}>Spendly · Version 1.0</Text>
        <Text style={styles.hint}>Created by Kris Baijnauth and Samar Chughtai</Text>
        <Text style={styles.hint}>CPAN 213 - Cross-Platform Mobile Development</Text>
      </View>

      {/* This is the part where we show the switch currency pop-up */}
      <ModalSheet visible={pending !== null} onClose={() => setPending(null)} title={pendingTitle}>
        {pendingContent}
      </ModalSheet>
    </Screen>
  );
}

// This is the part where we get the settings and username from Redux
const mapStateToProps = (state) => {
  return {
    settings: state.settings,
    username: state.auth.username,
  };
};

// This is the part where we send the settings, logout and currency actions to Redux
const mapDispatchToProps = (dispatch) => {
  return {
    saveSettings: (settings) => dispatch(updateSettings(settings)),
    logOut: () => dispatch(logout()),
    convertAll: (rate, currency, symbol) => dispatch(convertCurrency(rate, currency, symbol)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProfileScreen);

// This is the part where we set up the styles for this screen
const makeStyles = (colors) =>
  StyleSheet.create({
    profileCard: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: { color: colors.onPrimary, fontSize: 28, fontWeight: '800' },
    profileName: { fontSize: FONT.h2, fontWeight: '800', color: colors.text },
    hint: { fontSize: FONT.small, color: colors.subText, marginTop: 4 },
    small: { fontSize: FONT.tiny, color: colors.subText, marginTop: SPACING.sm },
    body: { fontSize: FONT.body, color: colors.text, lineHeight: 22, marginTop: SPACING.md },
    label: { fontSize: FONT.small, fontWeight: '700', color: colors.subText, marginBottom: 8 },
    ratesHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: SPACING.lg,
      marginBottom: SPACING.xs,
    },
    ratesTitle: { fontSize: FONT.body, fontWeight: '800', color: colors.text },
    rateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rateText: { fontSize: FONT.body - 1, color: colors.subText, width: 70 },
    rateValue: { fontSize: FONT.body, fontWeight: '700', color: colors.text, marginLeft: SPACING.md },
    rateBig: {
      backgroundColor: colors.primarySoft,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      marginTop: SPACING.sm,
    },
    rateBigText: { fontSize: FONT.h3, fontWeight: '800', color: colors.text },
    pendingLoading: { alignItems: 'center', paddingVertical: SPACING.xl },
    switchRow: { flexDirection: 'row', alignItems: 'center' },
    switchLabel: { fontSize: FONT.body, fontWeight: '700', color: colors.text },
    about: { alignItems: 'center', marginTop: SPACING.xl },
    aboutTitle: { fontSize: FONT.small + 1, fontWeight: '700', color: colors.text },
  });
