// src/screens/VoiceStudioScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { BUNDLED_VOICES } from '../services/TTSService';
import AudioService from '../services/AudioService';
import { useTTS } from '../hooks/useTTS';
import { useAppSelector } from '../store';
import WaveformAnimation from '../components/WaveformAnimation';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../theme';

type Tab = 'ai' | 'record' | 'saved';

const VoiceStudioScreen: React.FC = () => {
  const { settings } = useAppSelector(s => s.settings);
  const { synthesizeAndPlay, stopPlayback, isPlaying, isLoading: ttsLoading } = useTTS();

  const [activeTab, setActiveTab] = useState<Tab>('ai');
  const [selectedVoice, setSelectedVoice] = useState(BUNDLED_VOICES[0].id);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [lastRecordingPath, setLastRecordingPath] = useState<string | null>(null);
  const durationRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (durationRef.current) clearInterval(durationRef.current);
    };
  }, []);

  const handlePreviewVoice = async (voiceId: string) => {
    if (playingVoiceId === voiceId) {
      await stopPlayback();
      setPlayingVoiceId(null);
      return;
    }

    const voice = BUNDLED_VOICES.find(v => v.id === voiceId);
    if (!voice) return;

    const sampleText = `Hi ${settings.userName || 'there'}! I'm your VocaDo voice. I'll speak your personalized alarm messages every morning.`;

    setPlayingVoiceId(voiceId);
    await synthesizeAndPlay(sampleText, {
      voiceId,
      languageCode: voice.languageCode,
      speakingRate: 1.0,
      pitch: 0,
      volumeGainDb: 0,
    });
    setPlayingVoiceId(null);
  };

  const handleStartRecording = async () => {
    try {
      await AudioService.startRecording(ms => setRecordDuration(ms));
      setIsRecording(true);
      setRecordDuration(0);
    } catch (err: any) {
      Alert.alert('Recording Error', err.message ?? 'Could not start recording.');
    }
  };

  const handleStopRecording = async () => {
    try {
      const { filePath, durationMs } = await AudioService.stopRecording();
      setIsRecording(false);
      setLastRecordingPath(filePath);
      Alert.alert(
        'Recording saved!',
        `Your ${Math.round(durationMs / 1000)}s recording is ready to use as an alarm voice.`,
        [{ text: 'Great!' }],
      );
    } catch (err: any) {
      setIsRecording(false);
      Alert.alert('Error', err.message ?? 'Failed to save recording.');
    }
  };

  const formatDuration = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const TABS: Array<{ id: Tab; label: string }> = [
    { id: 'ai', label: 'AI Voices' },
    { id: 'record', label: 'Record' },
    { id: 'saved', label: 'Saved' },
  ];

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.purple[800]} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Voice Studio</Text>
            <Text style={styles.headerSub}>Choose how VocaDo speaks to you</Text>
          </View>
          <View style={styles.betaBadge}>
            <Text style={styles.betaText}>BETA</Text>
          </View>
        </View>
        {/* Animated waveform decoration */}
        <WaveformAnimation
          isActive
          barCount={13}
          height={36}
          color={Colors.orange[500]}
          style={styles.headerWave}
        />
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── AI Voices tab ── */}
        {activeTab === 'ai' && (
          <View>
            <Text style={styles.sectionLabel}>PREMIUM AI VOICES</Text>
            {BUNDLED_VOICES.map(voice => {
              const active = selectedVoice === voice.id;
              const playing = playingVoiceId === voice.id;
              return (
                <TouchableOpacity
                  key={voice.id}
                  style={[styles.voiceCard, active && styles.voiceCardActive]}
                  onPress={() => setSelectedVoice(voice.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.voiceAvatar}>
                    <Text style={styles.voiceAvatarEmoji}>{voice.emoji}</Text>
                  </View>
                  <View style={styles.voiceInfo}>
                    <Text style={styles.voiceName}>{voice.name}</Text>
                    <Text style={styles.voiceDesc}>{voice.description}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.playBtn, playing && styles.playBtnActive]}
                    onPress={() => handlePreviewVoice(voice.id)}
                  >
                    {(ttsLoading && playingVoiceId === voice.id) ? (
                      <ActivityIndicator size="small" color={Colors.white} />
                    ) : playing ? (
                      <Text style={styles.playBtnIcon}>■</Text>
                    ) : (
                      <Text style={styles.playBtnIcon}>▶</Text>
                    )}
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
            <Text style={styles.moreVoicesNote}>
              40+ languages available via Google Cloud TTS.{'\n'}
              Contact support to request a specific voice.
            </Text>
          </View>
        )}

        {/* ── Record tab ── */}
        {activeTab === 'record' && (
          <View style={styles.recordContainer}>
            <Text style={styles.sectionLabel}>RECORD YOUR VOICE</Text>
            <Text style={styles.recordInstructions}>
              Record yourself or a loved one saying a wake-up message. VocaDo will use it as your alarm sound.
            </Text>

            <View style={styles.samplePhraseCard}>
              <Text style={styles.samplePhraseLabel}>Try saying:</Text>
              <Text style={styles.samplePhrase}>
                "{settings.userName || 'Ayan'}, good morning! Rise and shine, it's time to start your day!"
              </Text>
            </View>

            {/* Recording visual */}
            <View style={styles.recordVisual}>
              <WaveformAnimation
                isActive={isRecording}
                barCount={13}
                height={50}
                color={isRecording ? Colors.error : Colors.purple[300]}
                style={styles.recordWave}
              />
              {isRecording && (
                <Text style={styles.recordTimer}>{formatDuration(recordDuration)}</Text>
              )}
            </View>

            {/* Record button */}
            <TouchableOpacity
              style={[styles.micBtn, isRecording && styles.micBtnRecording]}
              onPress={isRecording ? handleStopRecording : handleStartRecording}
              activeOpacity={0.8}
            >
              <Text style={styles.micIcon}>{isRecording ? '⏹' : '🎙'}</Text>
            </TouchableOpacity>
            <Text style={styles.micLabel}>
              {isRecording ? 'Tap to stop' : 'Tap to start recording'}
            </Text>

            {lastRecordingPath && (
              <View style={styles.savedRecordingBanner}>
                <Text style={styles.savedRecordingText}>✓ Recording saved and ready to use</Text>
              </View>
            )}
          </View>
        )}

        {/* ── Saved tab ── */}
        {activeTab === 'saved' && (
          <View>
            <Text style={styles.sectionLabel}>SAVED VOICES</Text>
            {/* Placeholder saved voice */}
            <View style={[styles.voiceCard, styles.voiceCardActive]}>
              <View style={[styles.voiceAvatar, { backgroundColor: '#FFECD2' }]}>
                <Text style={styles.voiceAvatarEmoji}>💛</Text>
              </View>
              <View style={styles.voiceInfo}>
                <Text style={styles.voiceName}>Mom's Voice</Text>
                <Text style={styles.voiceDesc}>Recorded · 0:08 · Added March 2025</Text>
              </View>
              <TouchableOpacity style={styles.playBtn}>
                <Text style={styles.playBtnIcon}>▶</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.addRecordingBtn}
              onPress={() => setActiveTab('record')}
            >
              <Text style={styles.addRecordingText}>+ Record a new voice</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.purple[800] },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  headerTitle: { fontSize: FontSize.xl + 2, fontWeight: '700', color: Colors.white },
  headerSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.5)', marginTop: 3 },
  betaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255,209,102,0.2)',
  },
  betaText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.yellow[400], letterSpacing: 1 },
  headerWave: { marginTop: 4 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.1)',
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabActive: { backgroundColor: Colors.purple[800] },
  tabText: { fontSize: FontSize.sm, fontWeight: '700', color: '#9B8BB4' },
  tabTextActive: { color: Colors.white },
  scroll: {
    flex: 1,
    backgroundColor: Colors.purple[50],
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: Spacing.md,
  },
  scrollContent: { padding: Spacing.lg },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: '#9B8BB4',
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },
  voiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.08)',
    gap: 12,
    ...Shadows.sm,
  },
  voiceCardActive: { borderColor: Colors.orange[500] },
  voiceAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.purple[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceAvatarEmoji: { fontSize: 22 },
  voiceInfo: { flex: 1 },
  voiceName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.purple[900] },
  voiceDesc: { fontSize: FontSize.xs, color: '#9B8BB4', marginTop: 2 },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.purple[800],
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnActive: { backgroundColor: Colors.orange[500] },
  playBtnIcon: { fontSize: 12, color: Colors.white },
  moreVoicesNote: {
    fontSize: FontSize.xs,
    color: '#9B8BB4',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.md,
  },
  recordContainer: { alignItems: 'center' },
  recordInstructions: {
    fontSize: FontSize.md,
    color: '#9B8BB4',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  samplePhraseCard: {
    backgroundColor: Colors.yellow[50],
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,209,102,0.3)',
    width: '100%',
  },
  samplePhraseLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: '#9B8BB4',
    marginBottom: 4,
    letterSpacing: 1,
  },
  samplePhrase: {
    fontSize: FontSize.md,
    color: '#8B5E00',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  recordVisual: { height: 70, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  recordWave: {},
  recordTimer: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.error,
    marginTop: 8,
  },
  micBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.orange[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    ...Shadows.accent,
  },
  micBtnRecording: { backgroundColor: Colors.error },
  micIcon: { fontSize: 36 },
  micLabel: { fontSize: FontSize.sm, color: '#9B8BB4', fontWeight: '500' },
  savedRecordingBanner: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: '#E8F8F0',
  },
  savedRecordingText: { fontSize: FontSize.md, color: '#1A7A45', fontWeight: '600' },
  addRecordingBtn: {
    marginTop: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(75,46,158,0.2)',
    alignItems: 'center',
  },
  addRecordingText: { fontSize: FontSize.md, color: Colors.purple[600], fontWeight: '600' },
});

export default VoiceStudioScreen;
