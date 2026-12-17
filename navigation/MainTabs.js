import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import useTheme from '../hooks/useTheme';
import HomeScreen from '../screens/HomeScreen';
import ActivityScreen from '../screens/ActivityScreen';
import GroupsScreen from '../screens/GroupsScreen';
import GoalsScreen from '../screens/GoalsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

// This is the part where each tab gets its icon name
const TAB_ICONS = {
  Home: 'home',
  Activity: 'receipt',
  Goals: 'flag',
  Groups: 'people',
  Profile: 'person-circle',
};

// This is the part where we build the bottom tab bar
export default function MainTabs() {
  const { colors } = useTheme();

  // This is the part where every tab shares the same header and tab bar colours
  const options = ({ route }) => {
    return {
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      headerTintColor: colors.text,
      headerTitleAlign: 'left',
      headerTitleStyle: { fontWeight: '800', fontSize: 24 },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.subText,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      tabBarStyle: {
        backgroundColor: colors.card,
        borderTopColor: colors.border,
      },
      tabBarIcon: ({ focused, color, size }) => {
        // This is the part where the icon is filled when the tab is selected and outlined when it is not
        let iconName = TAB_ICONS[route.name] + '-outline';
        if (focused) {
          iconName = TAB_ICONS[route.name];
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
    };
  };

  return (
    <Tab.Navigator screenOptions={options}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
