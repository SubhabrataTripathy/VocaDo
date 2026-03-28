// src/components/DaySelector.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DayOfWeek } from '../types';
import { DAY_ORDER, DAY_LABELS } from '../utils/alarmUtils';
import { Colors, FontSize, BorderRadius } from '../theme';

interface DaySelectorProps {
  selected: DayOfWeek[];
  onChange: (days: DayOfWeek[]) => void;
}

const DaySelector: React.FC<DaySelectorProps> = ({ selected, onChange }) => {
  const toggle = (day: DayOfWeek) => {
    if (selected.includes(day)) {
      onChange(selected.filter(d => d !== day));
    } else {
      onChange([...selected, day]);
    }
  };

  const selectAll = () => onChange([...DAY_ORDER]);
  const selectWeekdays = () =>
    onChange(['MON', 'TUE', 'WED', 'THU', 'FRI']);
  const clearAll = () => onChange([]);

  return (
    <View>
      {/* Quick presets */}
      <View style={styles.presets}>
        <TouchableOpacity
          style={styles.preset}
          onPress={selectAll}
          activeOpacity={0.7}
        >
          <Text style={styles.presetText}>Every day</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.preset}
          onPress={selectWeekdays}
          activeOpacity={0.7}
        >
          <Text style={styles.presetText}>Weekdays</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.preset, styles.presetDanger]}
          onPress={clearAll}
          activeOpacity={0.7}
        >
          <Text style={[styles.presetText, styles.presetDangerText]}>Once</Text>
        </TouchableOpacity>
      </View>

      {/* Day pills */}
      <View style={styles.row}>
        {DAY_ORDER.map(day => {
          const active = selected.includes(day);
          return (
            <TouchableOpacity
              key={day}
              style={[styles.dayBtn, active && styles.dayBtnActive]}
              onPress={() => toggle(day)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.dayLabel, active && styles.dayLabelActive]}
              >
                {DAY_LABELS[day]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  presets: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  preset: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.2)',
    backgroundColor: 'transparent',
  },
  presetText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.purple[600],
  },
  presetDanger: {
    borderColor: 'rgba(255,107,53,0.2)',
  },
  presetDangerText: {
    color: Colors.orange[600],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(75,46,158,0.12)',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  dayBtnActive: {
    backgroundColor: Colors.purple[800],
    borderColor: Colors.purple[800],
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9B8BB4',
  },
  dayLabelActive: {
    color: Colors.white,
  },
});

export default DaySelector;
