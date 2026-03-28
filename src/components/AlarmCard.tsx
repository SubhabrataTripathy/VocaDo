// src/components/AlarmCard.tsx

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { Alarm } from '../types';
import { formatTime, describeSchedule, sortedDays, DAY_LABELS } from '../utils/alarmUtils';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../theme';

interface AlarmCardProps {
  alarm: Alarm;
  onPress: () => void;
  onToggle: () => void;
}

const AlarmCard: React.FC<AlarmCardProps> = ({ alarm, onPress, onToggle }) => {
  const timeString = formatTime(alarm.time);
  const [timeMain, ampm] = timeString.split(' ');
  const scheduleDesc = describeSchedule(alarm);
  const days = sortedDays(alarm.repeatDays);
  const ALL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

  const voiceBadgeText =
    alarm.voiceType === 'ai'
      ? 'AI Voice'
      : alarm.voiceType === 'recorded'
      ? 'My Voice'
      : 'Saved Voice';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        alarm.isEnabled ? styles.cardEnabled : styles.cardDisabled,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Top row: time + toggle */}
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.time, !alarm.isEnabled && styles.dimText]}>
            {timeMain}
            <Text style={styles.ampm}> {ampm}</Text>
          </Text>
          <Text style={styles.label}>{alarm.label}</Text>
        </View>
        <Switch
          value={alarm.isEnabled}
          onValueChange={onToggle}
          trackColor={{
            false: Colors.purple[200],
            true: Colors.purple[600],
          }}
          thumbColor={Colors.white}
        />
      </View>

      {/* Phrase preview */}
      {alarm.messageTemplate ? (
        <View style={styles.phraseRow}>
          <Text style={styles.phraseIcon}>〜</Text>
          <Text style={styles.phraseText} numberOfLines={2}>
            "{alarm.messageTemplate}"
          </Text>
        </View>
      ) : null}

      {/* Footer: days + voice badge */}
      <View style={styles.footer}>
        <View style={styles.daysRow}>
          {ALL_DAYS.map(day => (
            <View
              key={day}
              style={[
                styles.dayPill,
                alarm.repeatDays.includes(day) && styles.dayPillActive,
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  alarm.repeatDays.includes(day) && styles.dayTextActive,
                ]}
              >
                {DAY_LABELS[day][0]}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.voiceBadge}>
          <Text style={styles.voiceBadgeText}>{voiceBadgeText}</Text>
        </View>
      </View>

      <Text style={styles.scheduleText}>{scheduleDesc}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    ...Shadows.sm,
  },
  cardEnabled: {
    backgroundColor: Colors.white,
    borderColor: 'rgba(75,46,158,0.12)',
    borderLeftWidth: 3,
    borderLeftColor: Colors.orange[500],
  },
  cardDisabled: {
    backgroundColor: '#F8F4FF',
    borderColor: 'rgba(75,46,158,0.06)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  time: {
    fontSize: FontSize.jumbo - 20,
    fontWeight: '700',
    color: Colors.purple[900],
    letterSpacing: -1,
    lineHeight: 36,
  },
  ampm: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.purple[600],
  },
  dimText: {
    color: Colors.gray[400],
  },
  label: {
    fontSize: FontSize.base,
    fontWeight: '600',
    color: Colors.purple[600],
    marginTop: 2,
  },
  phraseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
    gap: 5,
  },
  phraseIcon: {
    fontSize: FontSize.md,
    color: Colors.orange[400],
    marginTop: 1,
  },
  phraseText: {
    flex: 1,
    fontSize: FontSize.base,
    color: '#9B8BB4',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 3,
  },
  dayPill: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0EBF8',
  },
  dayPillActive: {
    backgroundColor: Colors.yellow[100],
  },
  dayText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#9B8BB4',
  },
  dayTextActive: {
    color: Colors.orange[700],
  },
  voiceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#F0EBF8',
  },
  voiceBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.purple[600],
  },
  scheduleText: {
    fontSize: FontSize.xs,
    color: '#9B8BB4',
    marginTop: 6,
    fontWeight: '500',
  },
});

export default AlarmCard;
