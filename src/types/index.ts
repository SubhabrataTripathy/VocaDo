// src/types/index.ts

export type DayOfWeek =
  | 'MON'
  | 'TUE'
  | 'WED'
  | 'THU'
  | 'FRI'
  | 'SAT'
  | 'SUN';

export type VoiceType = 'ai' | 'recorded' | 'saved';

export interface AlarmTime {
  hour: number;   // 0–23
  minute: number; // 0–59
}

export interface TTSVoiceConfig {
  voiceId: string;           // e.g. 'en-US-Neural2-F'
  languageCode: string;      // e.g. 'en-US'
  speakingRate: number;      // 0.25–4.0, default 1.0
  pitch: number;             // -20.0–20.0, default 0
  volumeGainDb: number;      // -96–16, default 0
}

export interface SavedVoice {
  id: string;
  name: string;              // e.g. "Mom's Voice"
  filePath: string;          // local file path
  durationSeconds: number;
  createdAt: string;         // ISO date string
}

export interface Alarm {
  id: string;
  label: string;             // e.g. "Breakfast Time"
  time: AlarmTime;
  isEnabled: boolean;
  repeatDays: DayOfWeek[];   // empty = one-time alarm
  voiceType: VoiceType;
  // AI voice fields
  ttsConfig?: TTSVoiceConfig;
  messageTemplate: string;   // e.g. "{name}, now it's your {task} time!"
  cachedAudioPath?: string;  // locally cached TTS output
  // Recorded voice fields
  savedVoiceId?: string;
  // Metadata
  createdAt: string;
  updatedAt: string;
  lastTriggeredAt?: string;
}

export interface UserSettings {
  userName: string;          // e.g. "Ayan"
  defaultVoiceId: string;    // default Google TTS voice
  defaultSpeakingRate: number;
  criticalAlertsEnabled: boolean;
  hapticFeedback: boolean;
  snoozeEnabled: boolean;
  snoozeDurationMinutes: number;
  theme: 'light' | 'dark' | 'system';
}

export interface AlarmState {
  alarms: Alarm[];
  isLoading: boolean;
  error: string | null;
}

export interface SettingsState {
  settings: UserSettings;
  isLoading: boolean;
}

// Navigation types
export type RootStackParamList = {
  Main: undefined;
  AddAlarm: { alarmId?: string };
  AlarmRing: { alarmId: string };
};

export type MainTabParamList = {
  Home: undefined;
  VoiceStudio: undefined;
  Profile: undefined;
};

// TTS API
export interface TTSSynthesisRequest {
  text: string;
  voiceConfig: TTSVoiceConfig;
}

export interface TTSSynthesisResult {
  audioPath: string;
  cacheKey: string;
  fromCache: boolean;
}

// Audio recording
export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  durationMs: number;
  filePath: string | null;
}
