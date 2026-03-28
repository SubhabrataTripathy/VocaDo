# VocaDo 🔔

> **The alarm app that speaks your language — literally.**

[![React Native](https://img.shields.io/badge/React%20Native-0.73-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Platform: iOS & Android](https://img.shields.io/badge/Platform-iOS%20%7C%20Android-green.svg)](https://reactnative.dev/)

VocaDo is a cross-platform alarm and reminder app that replaces cold buzzer tones with personalized, natural-language audio. Tell it your name, give it a task — it'll speak a full sentence to wake you up. Supports Google Cloud Text-to-Speech (AI voices), custom voice recordings, and Critical Alerts that bypass silent mode.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🗣️ **Personalized TTS** | Google Cloud TTS with `{name}` & `{task}` variable interpolation |
| 🎙️ **Voice Recording** | Record your own voice or a loved one's for playback |
| 🔕 **Bypass Silent Mode** | iOS Critical Alerts + Android high-priority channels |
| 🔁 **Repeating Alarms** | Per-day scheduling (Mon–Sun) |
| 🤖 **AI Voices** | Multiple premium Google Cloud voices |
| 💾 **Offline Caching** | TTS audio files cached locally for offline playback |
| 🌙 **Dark Mode** | Full system dark mode support |
| 🌍 **Multi-language** | Google Cloud TTS supports 40+ languages |

---

## 📋 Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Google Cloud TTS Setup](#google-cloud-tts-setup)
- [iOS Critical Alerts Setup](#ios-critical-alerts-setup)
- [Android Setup](#android-setup)
- [Running the App](#running-the-app)
- [Project Structure](#project-structure)
- [Key Services](#key-services)
- [Contributing](#contributing)
- [License](#license)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Native App                   │
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Screens    │  │  Components  │  │   Redux   │ │
│  │  Home        │  │  AlarmCard   │  │  Store    │ │
│  │  AddAlarm    │  │  Waveform    │  │  Slices   │ │
│  │  VoiceStudio │  │  DaySelector │  │           │ │
│  │  AlarmRing   │  │  LogoIcon    │  │           │ │
│  └──────┬───────┘  └──────────────┘  └───────────┘ │
│         │                                           │
│  ┌──────▼─────────────────────────────────────────┐ │
│  │                   Services                      │ │
│  │  TTSService  │  AlarmService  │  AudioService  │ │
│  │  StorageService              │                 │ │
│  └──────┬──────────────┬────────┘                 │
│         │              │                           │
└─────────┼──────────────┼───────────────────────────┘
          │              │
    ┌─────▼──────┐  ┌────▼──────────────────┐
    │ Google     │  │  Notifee / FCM        │
    │ Cloud TTS  │  │  Background Tasks     │
    │ REST API   │  │  Critical Alerts      │
    └────────────┘  └───────────────────────┘
```

---

## 🔧 Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x or **Yarn** ≥ 1.22
- **React Native CLI** (`npm install -g @react-native-community/cli`)
- **Xcode** ≥ 15 (for iOS)
- **Android Studio** + JDK 17 (for Android)
- **CocoaPods** (`sudo gem install cocoapods`)
- **Google Cloud account** (for TTS API)

---

## 🚀 Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/VocaDo.git
cd VocaDo

# 2. Install dependencies
npm install

# 3. Install iOS pods
cd ios && pod install && cd ..

# 4. Copy environment file
cp .env.example .env
# → Fill in your keys (see Environment Setup below)
```

---

## 🔐 Environment Setup

Create a `.env` file in the project root (never commit this):

```env
# Google Cloud Text-to-Speech
GOOGLE_CLOUD_TTS_API_KEY=your_google_cloud_api_key_here

# App Config
APP_ENV=development
TTS_CACHE_DIR=vocado_tts_cache

# Optional: Backend URL if you add a server proxy
# API_BASE_URL=https://your-backend.com/api
```

> **Security Note:** For production, route TTS requests through your own backend server to keep the API key off the device. See `src/services/TTSService.ts` for the proxy-ready implementation.

---

## ☁️ Google Cloud TTS Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the **Cloud Text-to-Speech API**
4. Go to **APIs & Services → Credentials**
5. Click **Create Credentials → API Key**
6. Restrict the key to **Cloud Text-to-Speech API** only
7. Copy the key into your `.env` file

### Available Voices
VocaDo ships with 3 curated voices but supports all Google Cloud TTS voices:

| Voice ID | Name | Language | Style |
|---|---|---|---|
| `en-US-Neural2-F` | Aria | English US | Warm, friendly |
| `en-US-Neural2-D` | Nova | English US | Clear, calm |
| `en-IN-Neural2-B` | Rohan | English IN | Cheerful, energetic |

See [Google Cloud TTS Voice List](https://cloud.google.com/text-to-speech/docs/voices) for all options.

---

## 🍎 iOS Critical Alerts Setup

Critical Alerts allow VocaDo to sound alarms even when the phone is on silent or Do Not Disturb.

### 1. Request the Entitlement from Apple

You must submit a request to Apple: [Request Critical Alerts Entitlement](https://developer.apple.com/contact/request/notifications-critical-alerts-entitlement/)

### 2. Add Entitlement to Xcode

In Xcode → your target → **Signing & Capabilities** → **+ Capability** → **Critical Alerts**

This adds to `ios/VocaDo/VocaDo.entitlements`:
```xml
<key>com.apple.developer.usernotifications.critical-alerts</key>
<true/>
```

### 3. Notifee Configuration

Already handled in `src/services/AlarmService.ts` — the `criticalVolume` and `critical: true` flags are set automatically.

---

## 🤖 Android Setup

### Notification Channels

Handled automatically in `src/services/AlarmService.ts` via Notifee. The app creates:
- `vocado_alarms` — HIGH importance channel with sound + vibration
- `vocado_reminders` — DEFAULT importance channel

### `AndroidManifest.xml` Permissions

The following are already added in `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
<uses-permission android:name="android.permission.VIBRATE"/>
<uses-permission android:name="android.permission.WAKE_LOCK"/>
<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"/>
```

---

## ▶️ Running the App

```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android

# Start Metro bundler separately
npx react-native start

# Run on specific iOS simulator
npx react-native run-ios --simulator="iPhone 15 Pro"

# Build release (Android)
cd android && ./gradlew assembleRelease

# Build release (iOS) — use Xcode or:
npx react-native build-ios --mode=Release
```

---

## 📁 Project Structure

```
VocaDo/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AlarmCard.tsx
│   │   ├── WaveformAnimation.tsx
│   │   ├── LogoIcon.tsx
│   │   └── DaySelector.tsx
│   │
│   ├── screens/             # Full screens
│   │   ├── HomeScreen.tsx       # Alarm list + stats
│   │   ├── AddAlarmScreen.tsx   # Create/edit alarm
│   │   ├── VoiceStudioScreen.tsx # AI voices + recording
│   │   └── AlarmRingScreen.tsx  # Full-screen alarm firing UI
│   │
│   ├── navigation/
│   │   └── AppNavigator.tsx     # Bottom tabs + stack navigator
│   │
│   ├── services/
│   │   ├── TTSService.ts        # Google Cloud TTS integration
│   │   ├── AlarmService.ts      # Notifee scheduling engine
│   │   ├── AudioService.ts      # Playback + recording
│   │   └── StorageService.ts    # AsyncStorage CRUD
│   │
│   ├── store/
│   │   ├── index.ts             # Redux store configuration
│   │   ├── alarmSlice.ts        # Alarm state management
│   │   └── settingsSlice.ts     # User preferences
│   │
│   ├── types/
│   │   └── index.ts             # All TypeScript interfaces
│   │
│   ├── utils/
│   │   ├── phraseUtils.ts       # {name}/{task} interpolation
│   │   └── alarmUtils.ts        # Scheduling helpers
│   │
│   ├── hooks/
│   │   ├── useAlarms.ts         # Alarm CRUD + scheduling
│   │   └── useTTS.ts            # TTS generation + caching
│   │
│   └── theme/
│       └── index.ts             # Colors, fonts, spacing
│
├── android/                 # Android native project
├── ios/                     # iOS native project
├── __tests__/               # Jest test files
├── .env.example             # Environment template
├── .gitignore
├── babel.config.js
├── index.js                 # App entry point
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔑 Key Services

### TTSService
Converts text to speech using Google Cloud TTS. Caches `.mp3` files locally by content hash so repeated phrases don't re-fetch.

```ts
import TTSService from './src/services/TTSService';

const audioPath = await TTSService.synthesize(
  "Ayan, now it's your breakfast time!",
  { voiceId: 'en-US-Neural2-F', speakingRate: 1.0, pitch: 0 }
);
```

### AlarmService
Schedules alarms using Notifee with exact timing. Handles boot persistence, repeat scheduling, and Critical Alerts on iOS.

```ts
import AlarmService from './src/services/AlarmService';

await AlarmService.scheduleAlarm({
  id: 'alarm_123',
  time: { hour: 7, minute: 30 },
  repeatDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
  audioPath: '/path/to/cached/audio.mp3',
  label: 'Breakfast Time',
});
```

### AudioService
Wraps `react-native-audio-recorder-player` for recording and `react-native-sound` for playback.

### StorageService
AsyncStorage wrapper with typed CRUD operations for alarms and user settings.

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feat/amazing-feature`
3. Commit using conventional commits: `git commit -m 'feat: add multilingual TTS'`
4. Push: `git push origin feat/amazing-feature`
5. Open a Pull Request

### Commit Convention
```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Formatting, no logic change
refactor: Code restructure
test:     Adding tests
chore:    Build / config changes
```

---

## 📄 License

MIT © 2024 VocaDo Contributors — see [LICENSE](./LICENSE) for details.

---

## 🙏 Acknowledgements

- [Google Cloud Text-to-Speech](https://cloud.google.com/text-to-speech)
- [Notifee](https://notifee.app/) — Advanced React Native notifications
- [React Navigation](https://reactnavigation.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
