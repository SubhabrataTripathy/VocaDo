// src/hooks/useAlarms.ts

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import {
  loadAlarms,
  addAlarm,
  updateAlarm,
  deleteAlarm,
  toggleAlarm,
  clearError,
} from '../store/alarmSlice';
import { Alarm, DayOfWeek, VoiceType, TTSVoiceConfig } from '../types';

export function useAlarms() {
  const dispatch = useAppDispatch();
  const { alarms, isLoading, error } = useAppSelector(s => s.alarms);
  const { settings } = useAppSelector(s => s.settings);

  const load = useCallback(() => {
    dispatch(loadAlarms());
  }, [dispatch]);

  const add = useCallback(
    (payload: {
      label: string;
      time: { hour: number; minute: number };
      repeatDays: DayOfWeek[];
      voiceType: VoiceType;
      messageTemplate: string;
      ttsConfig?: TTSVoiceConfig;
      savedVoiceId?: string;
    }) => {
      return dispatch(
        addAlarm({ ...payload, userName: settings.userName }),
      );
    },
    [dispatch, settings.userName],
  );

  const update = useCallback(
    (alarm: Alarm) => {
      return dispatch(updateAlarm({ alarm, userName: settings.userName }));
    },
    [dispatch, settings.userName],
  );

  const remove = useCallback(
    (alarmId: string) => {
      return dispatch(deleteAlarm(alarmId));
    },
    [dispatch],
  );

  const toggle = useCallback(
    (alarmId: string) => {
      return dispatch(toggleAlarm(alarmId));
    },
    [dispatch],
  );

  const dismissError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Derived selectors
  const enabledAlarms = alarms.filter(a => a.isEnabled);
  const todayAlarms = alarms.filter(a => {
    const dayMap = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const today = dayMap[new Date().getDay()];
    return a.isEnabled && (a.repeatDays.length === 0 || a.repeatDays.includes(today as DayOfWeek));
  });

  return {
    alarms,
    enabledAlarms,
    todayAlarms,
    isLoading,
    error,
    load,
    add,
    update,
    remove,
    toggle,
    dismissError,
  };
}
