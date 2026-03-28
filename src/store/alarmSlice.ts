// src/store/alarmSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';
import { Alarm, AlarmState, DayOfWeek, VoiceType, TTSVoiceConfig } from '../types';
import StorageService from '../services/StorageService';
import AlarmService from '../services/AlarmService';
import TTSService from '../services/TTSService';
import { interpolatePhrase } from '../utils/phraseUtils';

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const loadAlarms = createAsyncThunk('alarms/load', async () => {
  return StorageService.loadAlarms();
});

export const addAlarm = createAsyncThunk(
  'alarms/add',
  async (
    payload: {
      label: string;
      time: { hour: number; minute: number };
      repeatDays: DayOfWeek[];
      voiceType: VoiceType;
      messageTemplate: string;
      ttsConfig?: TTSVoiceConfig;
      savedVoiceId?: string;
      userName: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const now = new Date().toISOString();
      const alarm: Alarm = {
        id: uuidv4(),
        label: payload.label,
        time: payload.time,
        isEnabled: true,
        repeatDays: payload.repeatDays,
        voiceType: payload.voiceType,
        messageTemplate: payload.messageTemplate,
        ttsConfig: payload.ttsConfig,
        savedVoiceId: payload.savedVoiceId,
        createdAt: now,
        updatedAt: now,
      };

      // Pre-generate TTS audio and cache it
      if (payload.voiceType === 'ai' && payload.ttsConfig) {
        const text = interpolatePhrase(
          payload.messageTemplate,
          payload.userName,
          payload.label,
        );
        const result = await TTSService.synthesize(text, payload.ttsConfig);
        alarm.cachedAudioPath = result.audioPath;
      }

      await StorageService.addAlarm(alarm);
      await AlarmService.scheduleAlarm(alarm);

      return alarm;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to add alarm.');
    }
  },
);

export const updateAlarm = createAsyncThunk(
  'alarms/update',
  async (
    payload: { alarm: Alarm; userName: string },
    { rejectWithValue },
  ) => {
    try {
      let updated = { ...payload.alarm, updatedAt: new Date().toISOString() };

      // Re-generate TTS if config/template changed
      if (updated.voiceType === 'ai' && updated.ttsConfig) {
        const text = interpolatePhrase(
          updated.messageTemplate,
          payload.userName,
          updated.label,
        );
        const result = await TTSService.synthesize(text, updated.ttsConfig);
        updated.cachedAudioPath = result.audioPath;
      }

      await StorageService.updateAlarm(updated);
      await AlarmService.rescheduleAlarm(updated);

      return updated;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to update alarm.');
    }
  },
);

export const deleteAlarm = createAsyncThunk(
  'alarms/delete',
  async (alarmId: string, { rejectWithValue }) => {
    try {
      await AlarmService.cancelAlarm(alarmId);
      await StorageService.deleteAlarm(alarmId);
      return alarmId;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to delete alarm.');
    }
  },
);

export const toggleAlarm = createAsyncThunk(
  'alarms/toggle',
  async (alarmId: string, { getState, rejectWithValue }) => {
    try {
      const updated = await StorageService.toggleAlarm(alarmId);
      if (!updated) throw new Error('Alarm not found.');
      await AlarmService.rescheduleAlarm(updated);
      return updated;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to toggle alarm.');
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState: AlarmState = {
  alarms: [],
  isLoading: false,
  error: null,
};

const alarmSlice = createSlice({
  name: 'alarms',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    // Load
    builder.addCase(loadAlarms.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(loadAlarms.fulfilled, (state, action) => {
      state.alarms = action.payload;
      state.isLoading = false;
    });
    builder.addCase(loadAlarms.rejected, state => {
      state.isLoading = false;
    });

    // Add
    builder.addCase(addAlarm.pending, state => { state.isLoading = true; });
    builder.addCase(addAlarm.fulfilled, (state, action) => {
      state.alarms.push(action.payload);
      state.isLoading = false;
    });
    builder.addCase(addAlarm.rejected, (state, action) => {
      state.error = action.payload as string;
      state.isLoading = false;
    });

    // Update
    builder.addCase(updateAlarm.fulfilled, (state, action) => {
      const idx = state.alarms.findIndex(a => a.id === action.payload.id);
      if (idx >= 0) state.alarms[idx] = action.payload;
    });
    builder.addCase(updateAlarm.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    // Delete
    builder.addCase(deleteAlarm.fulfilled, (state, action) => {
      state.alarms = state.alarms.filter(a => a.id !== action.payload);
    });

    // Toggle
    builder.addCase(toggleAlarm.fulfilled, (state, action) => {
      const idx = state.alarms.findIndex(a => a.id === action.payload.id);
      if (idx >= 0) state.alarms[idx] = action.payload;
    });
  },
});

export const { clearError } = alarmSlice.actions;
export default alarmSlice.reducer;
