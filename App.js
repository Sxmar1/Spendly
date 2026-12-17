import * as React from 'react';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider, connect } from 'react-redux';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import store from './redux/store';
import { login, authReady } from './redux/actions';
import { getSession, loadUserData } from './utils/storage';
import useTheme from './hooks/useTheme';
import MainTabs from './navigation/MainTabs';
import AddTransactionScreen from './screens/AddTransactionScreen';
import InsightsScreen from './screens/InsightsScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';

const Stack = createNativeStackNavigator();

// This is the part where each screen gets its own web address when the app runs in a browser
const linking = {
  prefixes: [],
  config: {
    screens: {
      Login: 'login',
      Register: 'register',
      Main: {
        screens: {
          Home: '',
          Activity: 'activity',
          Goals: 'goals',
          Groups: 'groups',
          Profile: 'profile',
        },
      },
      'Add Transaction': 'add',
      'Why You Spend': 'insights',
    },
  },
};

// This is the part where we pick which screens to show depending on who is logged in
function RootNavigator(props) {
  const { colors, isDark } = useTheme();

  // This is the part where we check if someone was already logged in last time
  useEffect(() => {
    async function checkSavedLogin() {
      try {
        const savedUser = await getSession();
        if (savedUser) {
          const data = await loadUserData(savedUser);
          props.restoreLogin(savedUser, data);
          return;
        }
      } catch (e) {
        console.log('Could not read saved login', e);
      }
      props.finishChecking();
    }
    checkSavedLogin();
  }, []);

  // This is the part where we give React Navigation our own colours
  let baseTheme = DefaultTheme;
  if (isDark) {
    baseTheme = DarkTheme;
  }
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  // This is the part where we set the header style that every screen shares
  const options = {
    headerStyle: { backgroundColor: colors.background },
    headerShadowVisible: false,
    headerTintColor: colors.text,
    headerTitleAlign: 'center',
    headerTitleStyle: { fontWeight: '800' },
    contentStyle: { backgroundColor: colors.background },
  };

  let statusBarStyle = 'dark';
  if (isDark) {
    statusBarStyle = 'light';
  }

  // This is the part where we show a spinner while we check for a saved login
  if (!props.ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // This is the part where we only show Login and Register when nobody is logged in
  let screens;
  if (props.username === null) {
    screens = (
      <Stack.Group screenOptions={{ ...options, headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
      </Stack.Group>
    );
  } else {
    // This is the part where we show the tabs and the extra screens once someone is logged in
    screens = (
      <Stack.Group screenOptions={options}>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="Add Transaction" component={AddTransactionScreen} />
        <Stack.Screen name="Why You Spend" component={InsightsScreen} />
      </Stack.Group>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme} linking={linking}>
      <StatusBar style={statusBarStyle} />
      <Stack.Navigator>{screens}</Stack.Navigator>
    </NavigationContainer>
  );
}

// This is the part where we read the logged in user from the Redux store
const mapStateToProps = (state) => {
  return {
    username: state.auth.username,
    ready: state.auth.ready,
  };
};

// This is the part where we send login actions to the Redux store
const mapDispatchToProps = (dispatch) => {
  return {
    restoreLogin: (username, data) => dispatch(login(username, data)),
    finishChecking: () => dispatch(authReady()),
  };
};

const ConnectedRootNavigator = connect(mapStateToProps, mapDispatchToProps)(RootNavigator);

// This is the part where the whole app gets access to the Redux store
export default function App() {
  return (
    <Provider store={store}>
      <ConnectedRootNavigator />
    </Provider>
  );
}
