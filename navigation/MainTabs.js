// this file builds the bottom navigation bar (the tabs at the bottom of the app)
// it works just like the Stack Navigator from Week 7, but the screens are tabs
import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { COLORS } from '../constants/colors';

// ----- Samar's screens -----
import HomeScreen from '../screens/HomeScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import BudgetScreen from '../screens/BudgetScreen';

// ----- Kris: import your tab screens here -----
// import GroupsScreen from '../screens/GroupsScreen';
// import GoalsScreen from '../screens/GoalsScreen';
// import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

// this shows an emoji as the tab icon (faded when the tab is not selected)
function TabIcon({ icon, focused }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icon}</Text>;
}

export default function MainTabs() {
  // these options are shared by every tab (header colours + tab bar colours)
  var options = {
    headerStyle: { backgroundColor: COLORS.primary },
    headerTintColor: 'white',
    headerTitleAlign: 'center',
    headerTitleStyle: { fontWeight: 'bold' },
    tabBarActiveTintColor: COLORS.primary,
    tabBarInactiveTintColor: COLORS.subText,
    tabBarLabelStyle: { fontSize: 11, fontWeight: 'bold' },
  };

  return (
    <Tab.Navigator screenOptions={options}>
      {/* ----- Samar's tabs ----- */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} /> }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📋" focused={focused} /> }}
      />
      <Tab.Screen
        name="Budget"
        component={BudgetScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="💰" focused={focused} /> }}
      />

      {/* ----- Kris: add your tabs here (same pattern as above) ----- */}
      {/*
      <Tab.Screen
        name="Groups"
        component={GroupsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👥" focused={focused} /> }}
      />
      <Tab.Screen
        name="Goals"
        component={GoalsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🎯" focused={focused} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👤" focused={focused} /> }}
      />
      */}
    </Tab.Navigator>
  );
}
