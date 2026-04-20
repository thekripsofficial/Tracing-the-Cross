import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { RootStackParamList, TabParamList } from './types';
import MapScreen from '../screens/MapScreen';
import ListScreen from '../screens/ListScreen';
import ChurchProfileScreen from '../screens/ChurchProfileScreen';
import ConfessionReaderScreen from '../screens/ConfessionReaderScreen';
import ConfessionsListScreen from '../screens/ConfessionsListScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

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
        tabBarInactiveTintColor: 'rgba(254,241,205,0.4)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icon =
            route.name === 'Map'
              ? 'map-outline'
              : 'list-outline';
          return <Ionicons name={icon as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="List" component={ListScreen} />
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
          name="ConfessionsList"
          component={ConfessionsListScreen}
          options={{ headerShown: false }}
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
