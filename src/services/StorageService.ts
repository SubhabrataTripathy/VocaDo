// src/services/StorageService.ts
//
// Typed AsyncStorage wrapper for alarms and settings persistence.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alarm, UserSettings } from '../types';

const KEYS = {
  ALARMS: '@vocado/alarms',
  SETTINGS: '@vocado/settings',
  SAVED_VOICES: '@vocado/saved_voices',
} as const;

const DEFAULT_SETTINGS: UserSettings = {
  userName: '',
  defaultVoiceId: 'en-US-Neural2-F',
  defaultSpeakingRate: 1.0,
  criticalAlertsEnabled: false,
  hapticFeedback: true,
  snoozeEnabled: true,
  snoozeDurationMinutes: 5,
  theme: 'system',
};

const StorageService = {
  // ─── Alarms ────────────────────────────────────────────────────────────────

  async loadAlarms(): Promise<Alarm[]> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.ALARMS);
      if (!raw) return [];
      return JSON.parse(raw) as Alarm[];
    } catch {
      return [];
    }
  },

  async saveAlarms(alarms: Alarm[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.ALARMS, JSON.stringify(alarms));
  },

  async addAlarm(alarm: Alarm): Promise<void> {
    const alarms = await StorageService.loadAlarms();
    const existing = alarms.findIndex(a => a.id === alarm.id);
    if (existing >= 0) {
      alarms[existing] = alarm;
    } else {
      alarms.push(alarm);
    }
    await StorageService.saveAlarms(alarms);
  },

  async updateAlarm(alarm: Alarm): Promise<void> {
    const alarms = await StorageService.loadAlarms();
    const idx = alarms.findIndex(a => a.id === alarm.id);
    if (idx < 0) throw new Error(`Alarm ${alarm.id} not found.`);
    alarms[idx] = { ...alarm, updatedAt: new Date().toISOString() };
    await StorageService.saveAlarms(alarms);
  },

  async deleteAlarm(alarmId: string): Promise<void> {
    const alarms = await StorageService.loadAlarms();
    await StorageService.saveAlarms(alarms.filter(a => a.id !== alarmId));
  },

  async toggleAlarm(alarmId: string): Promise<Alarm | null> {
    const alarms = await StorageService.loadAlarms();
    const idx = alarms.findIndex(a => a.id === alarmId);
    if (idx < 0) return null;
    alarms[idx] = {
      ...alarms[idx],
      isEnabled: !alarms[idx].isEnabled,
      updatedAt: new Date().toISOString(),
    };
    await StorageService.saveAlarms(alarms);
    return alarms[idx];
  },

  // ─── Settings ──────────────────────────────────────────────────────────────

  async loadSettings(): Promise<UserSettings> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
      if (!raw) return DEFAULT_SETTINGS;
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: Partial<UserSettings>): Promise<void> {
    const current = await StorageService.loadSettings();
    await AsyncStorage.setItem(
      KEYS.SETTINGS,
      JSON.stringify({ ...current, ...settings }),
    );
  },

  async resetSettings(): Promise<void> {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  },

  // ─── Full Reset ─────────────────────────────────────────────────────────────

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  },
};

export { DEFAULT_SETTINGS };
export default StorageService;
