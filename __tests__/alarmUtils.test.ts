// __tests__/alarmUtils.test.ts

import {
  formatTime,
  splitTimeForDisplay,
  buildAlarmTime,
  describeSchedule,
  sortedDays,
} from '../src/utils/alarmUtils';
import { Alarm } from '../src/types';

const baseAlarm: Alarm = {
  id: 'test-1',
  label: 'Wake Up',
  time: { hour: 7, minute: 30 },
  isEnabled: true,
  repeatDays: [],
  voiceType: 'ai',
  messageTemplate: "{name}, wake up!",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('formatTime', () => {
  it('formats 7:30 AM correctly (12-hour)', () => {
    expect(formatTime({ hour: 7, minute: 30 })).toBe('7:30 AM');
  });

  it('formats 14:05 PM correctly', () => {
    expect(formatTime({ hour: 14, minute: 5 })).toBe('2:05 PM');
  });

  it('formats midnight (0:00)', () => {
    expect(formatTime({ hour: 0, minute: 0 })).toBe('12:00 AM');
  });

  it('formats noon (12:00)', () => {
    expect(formatTime({ hour: 12, minute: 0 })).toBe('12:00 PM');
  });

  it('formats 24-hour when use24Hour=true', () => {
    expect(formatTime({ hour: 14, minute: 5 }, true)).toBe('14:05');
  });
});

describe('buildAlarmTime', () => {
  it('converts 12 AM to hour 0', () => {
    expect(buildAlarmTime(12, 0, 'AM')).toEqual({ hour: 0, minute: 0 });
  });

  it('converts 12 PM to hour 12', () => {
    expect(buildAlarmTime(12, 0, 'PM')).toEqual({ hour: 12, minute: 0 });
  });

  it('converts 7 AM correctly', () => {
    expect(buildAlarmTime(7, 30, 'AM')).toEqual({ hour: 7, minute: 30 });
  });

  it('converts 2 PM to hour 14', () => {
    expect(buildAlarmTime(2, 15, 'PM')).toEqual({ hour: 14, minute: 15 });
  });
});

describe('describeSchedule', () => {
  it('returns "Every day" for all 7 days', () => {
    const alarm = { ...baseAlarm, repeatDays: ['MON','TUE','WED','THU','FRI','SAT','SUN'] as any };
    expect(describeSchedule(alarm)).toBe('Every day');
  });

  it('returns "Every weekday" for Mon–Fri', () => {
    const alarm = { ...baseAlarm, repeatDays: ['MON','TUE','WED','THU','FRI'] as any };
    expect(describeSchedule(alarm)).toBe('Every weekday');
  });

  it('returns "Weekends only" for Sat–Sun', () => {
    const alarm = { ...baseAlarm, repeatDays: ['SAT','SUN'] as any };
    expect(describeSchedule(alarm)).toBe('Weekends only');
  });

  it('lists days for partial selections', () => {
    const alarm = { ...baseAlarm, repeatDays: ['MON','WED','FRI'] as any };
    expect(describeSchedule(alarm)).toBe('Mon, Wed, Fri');
  });
});

describe('sortedDays', () => {
  it('sorts days in Mon–Sun order', () => {
    const sorted = sortedDays(['FRI', 'MON', 'WED'] as any);
    expect(sorted).toEqual(['MON', 'WED', 'FRI']);
  });
});
