// src/screens/AlarmRingScreen.tsx
// Full-screen alarm UI shown when an alarm fires.
// Plays TTS audio and allows dismiss / snooze.

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useAppSelector } from '../store';
import AudioService from '../services/AudioService';
import AlarmService from '../services/AlarmService';
import WaveformAnimation from '../components/WaveformAnimation';
import { RootStackParamList } from '../types';
import { Colors, FontSize, Spacing, BorderRadius } from '../theme';
import { formatTime } from '../utils/alarmUtils';

type AlarmRingRouteProp = RouteProp<RootStackParamList, 'AlarmRing'>;

const AlarmRingScreen: React.FC = () => {
  const route = useRoute<AlarmRingRouteProp>();
  const navigation = useNavigation();
  const { alarmId } = route.params;
  const { alarms } = useAppSelector(s => s.alarms);
  const alarm = alarms.find(a => a.id === alarmId);

  const [isPlaying, setIsPlaying] = useState(false);
  const [snoozed, setSnoozed] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Start pulsing ring animation
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // Auto-play audio when screen mounts
  useEffect(() => {
    if (!alarm?.cachedAudioPath) return;
    let cancelled = false;

    const playAudio = async () => {
      setIsPlaying(true);
      try {
        for (let i = 0; i < 3; i++) {
          if (cancelled) break;
          await AudioService.play(alarm.cachedAudioPath!);
          // Brief pause between repeats
          await new Promise<void>(r => setTimeout(r, 1500));
        }
      } finally {
        if (!cancelled) setIsPlaying(false);
      }
    };

    playAudio();
    return () => {
      cancelled = true;
      AudioService.stop();
    };
  }, [alarm]);

  const handleDismiss = async () => {
    await AudioService.stop();
    navigation.goBack();
  };

  const handleSnooze = async () => {
    await AudioService.stop();
    if (alarm) {
      await AlarmService.snooze(alarm.id, 5);
    }
    setSnoozed(true);
    setTimeout(() => navigation.goBack(), 1500);
  };

  const now = new Date();
  const timeStr = formatTime(
    { hour: now.getHours(), minute: now.getMinutes() },
    false,
  );
  const [timeMain, ampm] = timeStr.split(' ');

  if (!alarm) return null;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.purple[900]} />

      {/* Animated background circles */}
      <Animated.View
        style={[styles.pulseRing, styles.pulseRingOuter, { transform: [{ scale: pulseAnim }] }]}
      />
      <Animated.View
        style={[styles.pulseRing, styles.pulseRingInner, { transform: [{ scale: pulseAnim }] }]}
      />

      <View style={styles.content}>
        {/* App name */}
        <Text style={styles.appName}>VocaDo</Text>

        {/* Current time */}
        <Text style={styles.clock}>
          {timeMain}
          <Text style={styles.clockAmPm}> {ampm}</Text>
        </Text>

        {/* Alarm label */}
        <Text style={styles.label}>{alarm.label}</Text>

        {/* Waveform — animated while playing */}
        <WaveformAnimation
          isActive={isPlaying}
          barCount={11}
          height={48}
          color={Colors.yellow[400]}
          style={styles.waveform}
        />

        {/* Snooze confirmation */}
        {snoozed && (
          <View style={styles.snoozedBanner}>
            <Text style={styles.snoozedText}>⏰ Snoozed for 5 minutes</Text>
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.snoozeBtn}
            onPress={handleSnooze}
            activeOpacity={0.8}
          >
            <Text style={styles.snoozeBtnText}>Snooze 5 min</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dismissBtn}
            onPress={handleDismiss}
            activeOpacity={0.85}
          >
            <Text style={styles.dismissBtnText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.purple[900],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,107,53,0.15)',
  },
  pulseRingOuter: { width: 340, height: 340 },
  pulseRingInner: { width: 240, height: 240, borderColor: 'rgba(255,107,53,0.25)' },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
    zIndex: 2,
  },
  appName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.orange[400],
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: Spacing.xxl,
  },
  clock: {
    fontSize: 80,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -4,
    lineHeight: 88,
  },
  clockAmPm: {
    fontSize: FontSize.hero,
    fontWeight: '500',
    color: Colors.purple[300],
    letterSpacing: 0,
  },
  label: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.yellow[400],
    marginTop: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  waveform: { marginBottom: Spacing.xxl },
  snoozedBanner: {
    backgroundColor: 'rgba(255,209,102,0.15)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  snoozedText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.yellow[400] },
  actions: { gap: Spacing.md, width: '100%', maxWidth: 300 },
  snoozeBtn: {
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  snoozeBtnText: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.white },
  dismissBtn: {
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.orange[500],
    alignItems: 'center',
    shadowColor: Colors.orange[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  dismissBtnText: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
});

export default AlarmRingScreen;
