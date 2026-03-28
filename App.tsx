// App.tsx — VocaDo root component

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, useAppDispatch } from './src/store';
import { loadAlarms } from './src/store/alarmSlice';
import { loadSettings } from './src/store/settingsSlice';
import AlarmService from './src/services/AlarmService';
import AppNavigator from './src/navigation/AppNavigator';

// ── Inner component that has access to Redux dispatch ─────────────────────────

function AppInner() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // 1. Initialize notification channels + background event handler
    AlarmService.initialize();

    // 2. Request permissions (runs once on first launch)
    AlarmService.requestPermissions();

    // 3. Load persisted data
    dispatch(loadSettings());
    dispatch(loadAlarms());

    // 4. Register foreground alarm event listener
    const unsubscribe = AlarmService.registerForegroundListener(
      (alarmId, audioPath) => {
        // You can navigate to AlarmRingScreen here using a navigation ref
        // For now the OS notification handles the UI trigger
        console.log('[VocaDo] Alarm fired:', alarmId, audioPath);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [dispatch]);

  return <AppNavigator />;
}

// ── Root with all providers ───────────────────────────────────────────────────

export default function App() {
  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AppInner />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}
