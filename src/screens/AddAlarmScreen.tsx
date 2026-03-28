// src/screens/AddAlarmScreen.tsx

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAlarms } from '../hooks/useAlarms';
import { useTTS } from '../hooks/useTTS';
import { useAppSelector } from '../store';
import DaySelector from '../components/DaySelector';
import WaveformAnimation from '../components/WaveformAnimation';
import { RootStackParamList, DayOfWeek, VoiceType } from '../types';
import TTSService, { BUNDLED_VOICES } from '../services/TTSService';
import { buildPreviewPhrase, PHRASE_TEMPLATES, validatePhraseLength } from '../utils/phraseUtils';
import { buildAlarmTime, splitTimeForDisplay } from '../utils/alarmUtils';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../theme';

type AddAlarmRouteProp = RouteProp<RootStackParamList, 'AddAlarm'>;

const AddAlarmScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<AddAlarmRouteProp>();
  const { alarms, add, update, isLoading } = useAlarms();
  const { settings } = useAppSelector(s => s.settings);
  const { synthesizeAndPlay, stopPlayback, isPlaying, isLoading: ttsLoading } = useTTS();

  const editingAlarm = route.params?.alarmId
    ? alarms.find(a => a.id === route.params?.alarmId)
    : undefined;

  // ── Form state ─────────────────────────────────────────────────────────────
  const [displayHour, setDisplayHour] = useState(editingAlarm?.time.hour ?? 7);
  const [minute, setMinute] = useState(editingAlarm?.time.minute ?? 0);
  const [ampm, setAmPm] = useState<'AM' | 'PM'>(
    (editingAlarm?.time.hour ?? 7) >= 12 ? 'PM' : 'AM',
  );
  const [label, setLabel] = useState(editingAlarm?.label ?? '');
  const [messageTemplate, setMessageTemplate] = useState(
    editingAlarm?.messageTemplate ?? "{name}, it's time for your {task}.",
  );
  const [repeatDays, setRepeatDays] = useState<DayOfWeek[]>(
    editingAlarm?.repeatDays ?? ['MON', 'TUE', 'WED', 'THU', 'FRI'],
  );
  const [voiceType, setVoiceType] = useState<VoiceType>(editingAlarm?.voiceType ?? 'ai');
  const [selectedVoiceId, setSelectedVoiceId] = useState(
    editingAlarm?.ttsConfig?.voiceId ?? settings.defaultVoiceId ?? BUNDLED_VOICES[0].id,
  );
  const [showTemplates, setShowTemplates] = useState(false);

  // Derived display values
  const displayHour12 = displayHour > 12 ? displayHour - 12 : displayHour === 0 ? 12 : displayHour;
  const minuteStr = String(minute).padStart(2, '0');
  const previewPhrase = buildPreviewPhrase(messageTemplate, settings.userName || 'You', label || 'task');

  // ── Handlers ───────────────────────────────────────────────────────────────

  const cycleHour = (dir: 1 | -1) => {
    setDisplayHour(h => {
      let next = h + dir;
      if (next > 23) next = 0;
      if (next < 0) next = 23;
      setAmPm(next >= 12 ? 'PM' : 'AM');
      return next;
    });
  };

  const cycleMinute = (dir: 1 | -1) => {
    setMinute(m => {
      let next = m + dir * 5; // step by 5
      if (next >= 60) next = 0;
      if (next < 0) next = 55;
      return next;
    });
  };

  const handlePreview = async () => {
    if (isPlaying) { stopPlayback(); return; }
    const validation = validatePhraseLength(previewPhrase);
    if (!validation.valid) { Alert.alert('Message too long', validation.error); return; }
    const config = TTSService.defaultConfig(selectedVoiceId);
    await synthesizeAndPlay(previewPhrase, config);
  };

  const handleSave = async () => {
    if (!label.trim()) { Alert.alert('Missing label', 'Please give your alarm a name.'); return; }
    const validation = validatePhraseLength(previewPhrase);
    if (!validation.valid) { Alert.alert('Message error', validation.error); return; }

    const alarmTime = buildAlarmTime(displayHour12, minute, ampm);
    const ttsConfig = TTSService.defaultConfig(selectedVoiceId);

    if (editingAlarm) {
      await update({
        ...editingAlarm,
        label: label.trim(),
        time: alarmTime,
        repeatDays,
        voiceType,
        messageTemplate,
        ttsConfig,
      });
    } else {
      await add({
        label: label.trim(),
        time: alarmTime,
        repeatDays,
        voiceType,
        messageTemplate,
        ttsConfig,
      });
    }

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.purple[800]} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editingAlarm ? 'Edit Alarm' : 'New Alarm'}</Text>
        <Text style={styles.headerSub}>Personalize your wake-up call</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Time Picker ── */}
        <View style={styles.card}>
          <View style={styles.timePicker}>
            {/* Hour column */}
            <View style={styles.timeColumn}>
              <TouchableOpacity style={styles.timeArrow} onPress={() => cycleHour(1)}>
                <Text style={styles.arrowText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.bigTime}>{String(displayHour12).padStart(2, '0')}</Text>
              <TouchableOpacity style={styles.timeArrow} onPress={() => cycleHour(-1)}>
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.timeSep}>:</Text>
            {/* Minute column */}
            <View style={styles.timeColumn}>
              <TouchableOpacity style={styles.timeArrow} onPress={() => cycleMinute(1)}>
                <Text style={styles.arrowText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.bigTime}>{minuteStr}</Text>
              <TouchableOpacity style={styles.timeArrow} onPress={() => cycleMinute(-1)}>
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
            {/* AM/PM */}
            <View style={styles.ampmColumn}>
              {(['AM', 'PM'] as const).map(val => (
                <TouchableOpacity
                  key={val}
                  style={[styles.ampmBtn, ampm === val && styles.ampmBtnActive]}
                  onPress={() => setAmPm(val)}
                >
                  <Text style={[styles.ampmText, ampm === val && styles.ampmTextActive]}>
                    {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* ── Label ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>ALARM LABEL</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Breakfast Time, Morning Run…"
            placeholderTextColor="#9B8BB4"
            value={label}
            onChangeText={setLabel}
            maxLength={50}
          />
        </View>

        {/* ── Message Template ── */}
        <View style={styles.card}>
          <View style={styles.cardLabelRow}>
            <Text style={styles.cardLabel}>SPOKEN MESSAGE</Text>
            <TouchableOpacity onPress={() => setShowTemplates(v => !v)}>
              <Text style={styles.linkText}>Templates</Text>
            </TouchableOpacity>
          </View>

          {showTemplates && (
            <View style={styles.templateGrid}>
              {PHRASE_TEMPLATES.map(t => (
                <TouchableOpacity
                  key={t.id}
                  style={styles.templateChip}
                  onPress={() => { setMessageTemplate(t.template); setShowTemplates(false); }}
                >
                  <Text style={styles.templateChipText}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="{name}, it's time for your {task}."
            placeholderTextColor="#9B8BB4"
            value={messageTemplate}
            onChangeText={setMessageTemplate}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={300}
          />
          <Text style={styles.hint}>Use {'{name}'} and {'{task}'} as variables</Text>

          {/* Preview bubble */}
          <View style={styles.previewBubble}>
            <Text style={styles.previewWave}>〜 </Text>
            <Text style={styles.previewText}>"{previewPhrase}"</Text>
          </View>
        </View>

        {/* ── Voice Type ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>VOICE TYPE</Text>
          <View style={styles.voiceRow}>
            {(
              [
                { type: 'ai', emoji: '🤖', label: 'AI Voice' },
                { type: 'recorded', emoji: '🎙', label: 'My Voice' },
                { type: 'saved', emoji: '💛', label: 'Saved' },
              ] as const
            ).map(opt => (
              <TouchableOpacity
                key={opt.type}
                style={[styles.voiceOption, voiceType === opt.type && styles.voiceOptionActive]}
                onPress={() => setVoiceType(opt.type)}
              >
                <Text style={styles.voiceEmoji}>{opt.emoji}</Text>
                <Text
                  style={[
                    styles.voiceLabel,
                    voiceType === opt.type && styles.voiceLabelActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* AI voice picker */}
          {voiceType === 'ai' && (
            <View style={styles.voicePickerList}>
              {BUNDLED_VOICES.map(v => (
                <TouchableOpacity
                  key={v.id}
                  style={[
                    styles.voicePickerItem,
                    selectedVoiceId === v.id && styles.voicePickerItemActive,
                  ]}
                  onPress={() => setSelectedVoiceId(v.id)}
                >
                  <Text style={styles.voicePickerEmoji}>{v.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.voicePickerName}>{v.name}</Text>
                    <Text style={styles.voicePickerDesc}>{v.description}</Text>
                  </View>
                  {selectedVoiceId === v.id && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* ── Repeat Days ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>REPEAT DAYS</Text>
          <DaySelector selected={repeatDays} onChange={setRepeatDays} />
        </View>

        {/* ── Preview Button ── */}
        <TouchableOpacity
          style={[styles.previewBtn, (ttsLoading || isPlaying) && styles.previewBtnActive]}
          onPress={handlePreview}
          activeOpacity={0.8}
          disabled={ttsLoading}
        >
          {ttsLoading ? (
            <ActivityIndicator color={Colors.orange[500]} />
          ) : isPlaying ? (
            <>
              <WaveformAnimation isActive height={20} barCount={7} />
              <Text style={styles.previewBtnText}>Playing… (tap to stop)</Text>
            </>
          ) : (
            <Text style={styles.previewBtnText}>▶  Preview alarm voice</Text>
          )}
        </TouchableOpacity>

        {/* ── Save ── */}
        <TouchableOpacity
          style={[styles.saveBtn, isLoading && styles.saveBtnLoading]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.saveBtnText}>
              {editingAlarm ? 'Save Changes' : 'Save Alarm'}
            </Text>
          )}
        </TouchableOpacity>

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
  backBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: Spacing.md,
  },
  backText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.white },
  headerTitle: { fontSize: FontSize.xl + 2, fontWeight: '700', color: Colors.white },
  headerSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.5)', marginTop: 3 },
  scroll: { flex: 1, backgroundColor: Colors.purple[50], borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  scrollContent: { padding: Spacing.lg },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.08)',
    ...Shadows.sm,
  },
  cardLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: '#9B8BB4',
    letterSpacing: 1.2,
    marginBottom: Spacing.sm,
  },
  cardLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  linkText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.orange[500] },
  input: {
    borderWidth: 1.5,
    borderColor: 'rgba(75,46,158,0.12)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: FontSize.md,
    color: Colors.purple[900],
    backgroundColor: Colors.purple[50],
  },
  inputMultiline: { height: 80, paddingTop: 10 },
  hint: { fontSize: FontSize.xs, color: '#9B8BB4', marginTop: 5 },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  templateChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.2)',
  },
  templateChipText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.purple[600] },
  previewBubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
    padding: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.yellow[50],
    borderWidth: 1,
    borderColor: 'rgba(255,209,102,0.3)',
  },
  previewWave: { fontSize: FontSize.md, color: Colors.orange[500] },
  previewText: { flex: 1, fontSize: FontSize.sm, color: '#8B5E00', fontStyle: 'italic', lineHeight: 18 },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  timeColumn: { alignItems: 'center', gap: 8 },
  timeArrow: { padding: 8 },
  arrowText: { fontSize: FontSize.md, color: Colors.purple[400] },
  bigTime: {
    fontSize: 52,
    fontWeight: '700',
    color: Colors.purple[800],
    letterSpacing: -2,
    lineHeight: 60,
  },
  timeSep: { fontSize: 40, fontWeight: '700', color: Colors.purple[400], marginBottom: 8 },
  ampmColumn: { gap: 8, marginLeft: 8 },
  ampmBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(75,46,158,0.12)',
  },
  ampmBtnActive: { backgroundColor: Colors.purple[800], borderColor: Colors.purple[800] },
  ampmText: { fontSize: FontSize.sm, fontWeight: '700', color: '#9B8BB4' },
  ampmTextActive: { color: Colors.white },
  voiceRow: { flexDirection: 'row', gap: 8 },
  voiceOption: {
    flex: 1,
    padding: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(75,46,158,0.12)',
    alignItems: 'center',
  },
  voiceOptionActive: { borderColor: Colors.orange[500], backgroundColor: Colors.orange[50] },
  voiceEmoji: { fontSize: 20, marginBottom: 4 },
  voiceLabel: { fontSize: FontSize.xs, fontWeight: '600', color: '#9B8BB4' },
  voiceLabelActive: { color: Colors.orange[600] },
  voicePickerList: { marginTop: Spacing.md, gap: 8 },
  voicePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.1)',
  },
  voicePickerItemActive: { borderColor: Colors.orange[500] },
  voicePickerEmoji: { fontSize: 24, width: 36, textAlign: 'center' },
  voicePickerName: { fontSize: FontSize.base, fontWeight: '600', color: Colors.purple[900] },
  voicePickerDesc: { fontSize: FontSize.xs, color: '#9B8BB4', marginTop: 1 },
  checkMark: { fontSize: FontSize.lg, color: Colors.orange[500], fontWeight: '700' },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 14,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.orange[500],
    marginBottom: Spacing.md,
  },
  previewBtnActive: { backgroundColor: Colors.orange[50] },
  previewBtnText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.orange[500] },
  saveBtn: {
    backgroundColor: Colors.purple[800],
    borderRadius: BorderRadius.md,
    padding: 16,
    alignItems: 'center',
  },
  saveBtnLoading: { backgroundColor: Colors.purple[400] },
  saveBtnText: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
});

export default AddAlarmScreen;
