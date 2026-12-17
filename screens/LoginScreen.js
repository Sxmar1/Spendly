import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { connect } from 'react-redux';
import { login } from '../redux/actions';
import SpinningLogo from '../components/SpinningLogo';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING, FONT, cardStyle } from '../constants/theme';
import { Button, ErrorText, Field } from '../components/ui';
import QuoteCard from '../components/QuoteCard';
import { checkLogin, cleanUsername, loadUserData, saveSession } from '../utils/storage';

// This is the part where we build the login screen
function LoginScreen({ navigation, logIn }) {
  const { styles } = useThemedStyles(makeAuthStyles);

  // This is the part where we keep track of what the user types
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // This is the part where we check the username and password and log the user in
  const handleLogin = async () => {
    setError('');

    if (username.trim() === '' || password === '') {
      setError('Please enter your username and password.');
      return;
    }

    setLoading(true);
    try {
      const problem = await checkLogin(username, password);
      if (problem !== '') {
        setError(problem);
        setLoading(false);
        return;
      }

      const name = cleanUsername(username);
      const data = await loadUserData(name);
      await saveSession(name);
      logIn(name, data);
    } catch (e) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  // This is the part where we update the boxes and clear the error when the user types
  const changeUsername = (value) => {
    setUsername(value);
    setError('');
  };

  const changePassword = (value) => {
    setPassword(value);
    setError('');
  };

  let keyboardBehavior = undefined;
  if (Platform.OS === 'ios') {
    keyboardBehavior = 'padding';
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={keyboardBehavior}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* This is the part where we show the logo and title */}
        <View style={styles.logo}>
          <SpinningLogo size={84} />
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Log in to see your Spendly account</Text>

        {/* This is the part where we show the login form */}
        <View style={styles.card}>
          <Field
            label="Username"
            placeholder="Enter your username"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={changeUsername}
          />
          <Field
            label="Password"
            placeholder="Enter your password"
            secureTextEntry={true}
            autoCapitalize="none"
            value={password}
            onChangeText={changePassword}
            onSubmitEditing={handleLogin}
          />

          <ErrorText text={error} style={{ marginTop: SPACING.md }} />

          <Button title="Log In" onPress={handleLogin} loading={loading} style={{ marginTop: SPACING.lg }} />
        </View>

        {/* This is the part where we link to the register screen */}
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.switchText}>
            Don't have an account? <Text style={styles.switchLink}>Register</Text>
          </Text>
        </TouchableOpacity>

        {/* This is the part where we show the quote of the day */}
        <QuoteCard compact style={{ marginTop: SPACING.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// This is the part where we send the login action to Redux
const mapDispatchToProps = (dispatch) => {
  return {
    logIn: (username, data) => dispatch(login(username, data)),
  };
};

export default connect(null, mapDispatchToProps)(LoginScreen);

// This is the part where we set up the styles for the login and register screens
export const makeAuthStyles = (colors, isDark) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, justifyContent: 'center', padding: SPACING.xl, maxWidth: 480, width: '100%', alignSelf: 'center' },
    logo: {
      alignSelf: 'center',
      marginBottom: SPACING.md,
    },
    title: { fontSize: FONT.h1 + 2, fontWeight: '800', color: colors.text, textAlign: 'center' },
    subtitle: {
      fontSize: FONT.body,
      color: colors.subText,
      textAlign: 'center',
      marginTop: 6,
      marginBottom: SPACING.xl,
    },
    card: { ...cardStyle(colors, isDark), padding: SPACING.lg + 4, paddingTop: SPACING.sm + 4 },
    switchText: { color: colors.subText, textAlign: 'center', marginTop: SPACING.xl, fontSize: FONT.body },
    switchLink: { color: colors.primary, fontWeight: '800' },
  });
