# Changelog

All notable changes to VocaDo are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Added
- Initial project scaffold with React Native 0.73 + TypeScript
- Google Cloud Text-to-Speech integration with local MP3 caching
- Personalized message templates with `{name}` and `{task}` variables
- Notifee alarm scheduling with exact timing
- iOS Critical Alerts support (bypasses silent mode)
- Android high-priority notification channel with full-screen intent
- Boot persistence — alarms re-schedule after device restart
- Voice recording with `react-native-audio-recorder-player`
- Redux Toolkit state management with async thunks
- Home screen with alarm list, stats, and FAB
- Add/Edit alarm screen with time picker, day selector, voice picker
- Voice Studio screen with AI voice preview and recording
- Full-screen AlarmRing screen with pulse animation and snooze
- WaveformAnimation component with Animated API
- AlarmCard component with day pills and voice badge
- DaySelector component with preset buttons
- LogoIcon SVG component (checkmark → soundwave)
- GitHub Actions CI pipeline (lint, test, build)
- Jest unit tests for phraseUtils and alarmUtils
- Comprehensive README with setup guide

---

## [1.0.0] — TBD

First public release.
