import React from 'react';
import { Image } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

const TRACY_TAB_ICON = require('../../assets/Tracy/tracy-icon.png');

import { RootStackParamList, TabParamList } from './types';
import MapScreen            from '../screens/MapScreen';
import DiscoverScreen       from '../screens/DiscoverScreen';
import ConfessionsListScreen from '../screens/ConfessionsListScreen';
import AskScreen            from '../screens/AskScreen';
import ProfileScreen        from '../screens/ProfileScreen';
import ChurchProfileScreen   from '../screens/ChurchProfileScreen';
import DenominationScreen     from '../screens/DenominationScreen';
import ConfessionReaderScreen from '../screens/ConfessionReaderScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab   = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<string, { outline: string; filled: string }> = {
  Map:      { outline: 'map-outline',     filled: 'map' },
  Discover: { outline: 'compass-outline', filled: 'compass' },
  Read:     { outline: 'book-outline',    filled: 'book' },
  Profile:  { outline: 'person-outline',  filled: 'person' },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#04131a',
          borderTopColor: 'rgba(254,241,205,0.12)',
        },
        tabBarActiveTintColor: '#fef1cd',
        tabBarInactiveTintColor: 'rgba(254,241,205,0.35)',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ size, focused }) => {
          if (route.name === 'Ask') {
            return (
              <Image
                source={TRACY_TAB_ICON}
                style={{ width: size, height: size, opacity: focused ? 1 : 0.4 }}
                resizeMode="contain"
              />
            );
          }
          const icons = TAB_ICONS[route.name];
          const name  = focused ? icons.filled : icons.outline;
          return <Ionicons name={name as any} size={size} color={focused ? '#fef1cd' : 'rgba(254,241,205,0.35)'} />;
        },
      })}
    >
      <Tab.Screen name="Map"      component={MapScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Read"     component={ConfessionsListScreen} />
      <Tab.Screen name="Ask"      component={AskScreen} options={{ tabBarLabel: 'Tracy' }} />
      <Tab.Screen name="Profile"  component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChurchProfile"
          component={ChurchProfileScreen}
          options={{
            headerStyle: { backgroundColor: '#04131a' },
            headerTintColor: '#fef1cd',
            headerTitleStyle: { fontWeight: '700' },
            headerTitle: '',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="Denomination"
          component={DenominationScreen}
          options={{
            headerStyle: { backgroundColor: '#04131a' },
            headerTintColor: '#fef1cd',
            headerTitle: '',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="ConfessionReader"
          component={ConfessionReaderScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
