// src/navigation/AppNavigator.tsx

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import AddAlarmScreen from '../screens/AddAlarmScreen';
import VoiceStudioScreen from '../screens/VoiceStudioScreen';
import AlarmRingScreen from '../screens/AlarmRingScreen';
import LogoIcon from '../components/LogoIcon';
import { RootStackParamList, MainTabParamList } from '../types';
import { Colors, FontSize } from '../theme';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ── Bottom tab icons ──────────────────────────────────────────────────────────

function TabIcon({
  icon,
  label,
  focused,
}: {
  icon: string;
  label: string;
  focused: boolean;
}) {
  return (
    <View style={tabStyles.container}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>{icon}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  container: { alignItems: 'center', gap: 2 },
  icon: { fontSize: 20, color: '#9B8BB4' },
  iconActive: { color: Colors.orange[500] },
  label: { fontSize: FontSize.xs, fontWeight: '500', color: '#9B8BB4' },
  labelActive: { color: Colors.orange[500] },
});

// ── Main tab navigator ────────────────────────────────────────────────────────

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: 'rgba(75,46,158,0.08)',
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🔔" label="Alarms" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="VoiceStudio"
        component={VoiceStudioScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🎙" label="Voices" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ── Root stack navigator ──────────────────────────────────────────────────────

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="AddAlarm"
          component={AddAlarmScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="AlarmRing"
          component={AlarmRingScreen}
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
