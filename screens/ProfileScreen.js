import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { connect } from 'react-redux';
import { updateSettings } from '../redux/actions';
import { COLORS } from '../constants/colors';

function ProfileScreen({ settings, saveSettings }) {
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [currency, setCurrency] = useState(settings.currency);
  const [notifications, setNotifications] = useState(
    settings.notifications
  );

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [message, setMessage] = useState('');

  // these are the available currency symbols
  const currencySymbols = {
    CAD: '$',
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
  };

  // this is where we save the user's settings
  const handleSave = () => {
    let valid = true;

    setNameError('');
    setEmailError('');
    setMessage('');

    if (name.trim() === '') {
      setNameError('Please enter your name.');
      valid = false;
    }

    if (email.trim() === '') {
      setEmailError('Please enter your email.');
      valid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setEmailError('Please enter a valid email.');
      valid = false;
    }

    if (!valid) {
      return;
    }

    saveSettings({
      name: name.trim(),
      email: email.trim(),
      currency: currency,
      currencySymbol: currencySymbols[currency],
      notifications: notifications,
    });

    setMessage('Settings saved successfully!');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Profile</Text>

      <Text style={styles.hint}>
        Manage your personal information and preferences.
      </Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {settings.name.charAt(0).toUpperCase() || '?'}
          </Text>
        </View>

        <Text style={styles.profileName}>
          {settings.name}
        </Text>

        <Text style={styles.hint}>
          {settings.email || 'Spendly User'}
        </Text>
      </View>

      {/* this is where we edit personal information */}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Personal Information
        </Text>

        <Text style={styles.label}>Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setNameError('');
            setMessage('');
          }}
        />

        {nameError !== '' && (
          <Text style={styles.error}>{nameError}</Text>
        )}

        <Text style={styles.label}>Email</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setEmailError('');
            setMessage('');
          }}
        />

        {emailError !== '' && (
          <Text style={styles.error}>{emailError}</Text>
        )}
      </View>

      {/* this is where we change the currency */}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Preferences</Text>

        <Text style={styles.label}>Currency</Text>

        <View style={styles.picker}>
          <Picker
            selectedValue={currency}
            onValueChange={(value) => {
              setCurrency(value);
              setMessage('');
            }}
          >
            <Picker.Item
              label="Canadian Dollar (CAD $)"
              value="CAD"
            />

            <Picker.Item
              label="US Dollar (USD $)"
              value="USD"
            />

            <Picker.Item
              label="Euro (EUR €)"
              value="EUR"
            />

            <Picker.Item
              label="British Pound (GBP £)"
              value="GBP"
            />

            <Picker.Item
              label="Indian Rupee (INR ₹)"
              value="INR"
            />
          </Picker>
        </View>

        <Text style={styles.hint}>
          Changes the currency symbol throughout Spendly.
        </Text>

        {/* this is where we turn notifications on or off */}

        <View style={styles.notificationRow}>
          <View style={styles.notificationText}>
            <Text style={styles.label}>Notifications</Text>

            <Text style={styles.hint}>
              Enable notification preferences
            </Text>
          </View>

          <Switch
            value={notifications}
            onValueChange={(value) => {
              setNotifications(value);
              setMessage('');
            }}
            trackColor={{
              false: COLORS.border,
              true: COLORS.primaryLight,
            }}
            thumbColor={
              notifications ? COLORS.primary : '#FFFFFF'
            }
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
      >
        <Text style={styles.buttonText}>Save Settings</Text>
      </TouchableOpacity>

      {message !== '' && (
        <Text style={styles.success}>{message}</Text>
      )}

      <View style={styles.about}>
        <Text style={styles.cardTitle}>About Spendly</Text>

        <Text style={styles.hint}>Version 1.0</Text>

        <Text style={styles.hint}>
          Created by Kris Baijnauth and Samar Chughtai
        </Text>

        <Text style={styles.hint}>
          CPAN 213 - Cross-Platform Mobile Development
        </Text>
      </View>
    </ScrollView>
  );
}

// this gets the user's settings from Redux
const mapStateToProps = (state) => ({
  settings: state.settings,
});

// this sends the updated settings to Redux
const mapDispatchToProps = (dispatch) => ({
  saveSettings: (settings) =>
    dispatch(updateSettings(settings)),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ProfileScreen);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  hint: {
    fontSize: 13,
    color: COLORS.subText,
    marginVertical: 6,
  },
  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 8,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    backgroundColor: COLORS.card,
    color: COLORS.text,
  },
  picker: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  notificationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  notificationText: {
    flex: 1,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },
  error: {
    color: COLORS.expense,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  success: {
    color: COLORS.income,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  about: {
    alignItems: 'center',
    marginTop: 25,
  },
});