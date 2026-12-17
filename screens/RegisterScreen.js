import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { connect } from 'react-redux';
import { login } from '../redux/actions';
import SpinningLogo from '../components/SpinningLogo';
import { useThemedStyles } from '../hooks/useTheme';
import { SPACING } from '../constants/theme';
import { Button, ErrorText, Field } from '../components/ui';
import { makeAuthStyles } from './LoginScreen';
import { cleanUsername, registerUser, saveSession } from '../utils/storage';

// This is the part where we build the register screen
function RegisterScreen({ navigation, logIn }) {
  const { styles } = useThemedStyles(makeAuthStyles);

  // This is the part where we keep track of what the user types
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // This is the part where we check the form and return an error message, or '' if it is fine
  const validate = () => {
    const name = username.trim();
    const usernamePattern = /^[a-zA-Z0-9_.]+$/;

    if (name === '') {
      return 'Please choose a username.';
    }
    if (name.length < 3) {
      return 'Username must be at least 3 characters.';
    }
    if (!usernamePattern.test(name)) {
      return 'Username can only use letters, numbers, _ and .';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (password !== confirm) {
      return 'Passwords do not match.';
    }
    return '';
  };

  // This is the part where we create the account and log the new user in
  const handleRegister = async () => {
    const problem = validate();
    setError(problem);
    if (problem !== '') {
      return;
    }

    setLoading(true);
    try {
      const saveProblem = await registerUser(username, password);
      if (saveProblem !== '') {
        setError(saveProblem);
        setLoading(false);
        return;
      }

      const name = cleanUsername(username);
      await saveSession(name);
      logIn(name, null);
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

  const changeConfirm = (value) => {
    setConfirm(value);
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
        <Text style={styles.title}>Create an account</Text>
        <Text style={styles.subtitle}>Start tracking your spending with Spendly</Text>

        {/* This is the part where we show the register form */}
        <View style={styles.card}>
          <Field
            label="Username"
            placeholder="Choose a username"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={changeUsername}
            hint="Letters, numbers, _ and . only"
          />
          <Field
            label="Password"
            placeholder="At least 6 characters"
            secureTextEntry={true}
            autoCapitalize="none"
            value={password}
            onChangeText={changePassword}
          />
          <Field
            label="Confirm password"
            placeholder="Type your password again"
            secureTextEntry={true}
            autoCapitalize="none"
            value={confirm}
            onChangeText={changeConfirm}
            onSubmitEditing={handleRegister}
          />

          <ErrorText text={error} style={{ marginTop: SPACING.md }} />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={{ marginTop: SPACING.lg }}
          />
        </View>

        {/* This is the part where we link back to the login screen */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.switchLink}>Log In</Text>
          </Text>
        </TouchableOpacity>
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

export default connect(null, mapDispatchToProps)(RegisterScreen);
