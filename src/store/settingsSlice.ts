// src/store/settingsSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { SettingsState, UserSettings } from '../types';
import StorageService, { DEFAULT_SETTINGS } from '../services/StorageService';

export const loadSettings = createAsyncThunk('settings/load', async () => {
  return StorageService.loadSettings();
});

export const updateSettings = createAsyncThunk(
  'settings/update',
  async (partial: Partial<UserSettings>) => {
    await StorageService.saveSettings(partial);
    return partial;
  },
);

const initialState: SettingsState = {
  settings: DEFAULT_SETTINGS,
  isLoading: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(loadSettings.fulfilled, (state, action) => {
      state.settings = action.payload;
    });
    builder.addCase(updateSettings.fulfilled, (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    });
  },
});

export default settingsSlice.reducer;
