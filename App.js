// this is the starting point of the Spendly app
// 1. <Provider> gives every screen access to the Redux store (Week 6)
// 2. <NavigationContainer> + Stack.Navigator handle moving between screens (Week 7)
// 3. "Main" is the bottom tab bar; other screens open on top of it
import * as React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import store from './redux/store';
import MainTabs from './navigation/MainTabs';
import AddTransactionScreen from './screens/AddTransactionScreen';
import { COLORS } from './constants/colors';

// ----- Kris: import any extra (non-tab) screens here -----
// import GroupDetailsScreen from './screens/GroupDetailsScreen';
// import AddGroupExpenseScreen from './screens/AddGroupExpenseScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  // these header options are shared by every stack screen
  var options = {
    headerStyle: { backgroundColor: COLORS.primary },
    headerTintColor: 'white',
    headerTitleAlign: 'center',
    headerTitleStyle: { fontWeight: 'bold' },
    contentStyle: { backgroundColor: COLORS.background },
  };

  return (
    <Provider store={store}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator>
          <Stack.Group screenOptions={options}>
            {/* the bottom tabs have their own header, so we hide this one */}
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />

            {/* ----- Samar: add / edit form opens on top of the tabs ----- */}
            <Stack.Screen name="Add Transaction" component={AddTransactionScreen} />

            {/* ----- Kris: add your extra stack screens here ----- */}
            {/* <Stack.Screen name="Group Details" component={GroupDetailsScreen} /> */}
          </Stack.Group>
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}
