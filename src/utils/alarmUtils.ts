// src/utils/alarmUtils.ts

import { DayOfWeek, AlarmTime, Alarm } from '../types';

const DAY_ORDER: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DAY_LABELS: Record<DayOfWeek, string> = {
  MON: 'Mon',
  TUE: 'Tue',
  WED: 'Wed',
  THU: 'Thu',
  FRI: 'Fri',
  SAT: 'Sat',
  SUN: 'Sun',
};
const DAY_FULL: Record<DayOfWeek, string> = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday',
};
const JS_DAY_INDEX: Record<number, DayOfWeek> = {
  0: 'SUN', 1: 'MON', 2: 'TUE', 3: 'WED', 4: 'THU', 5: 'FRI', 6: 'SAT',
};

/**
 * Formats AlarmTime to a display string like "07:30" or "11:05 PM"
 */
export function formatTime(time: AlarmTime, use24Hour = false): string {
  const { hour, minute } = time;
  const paddedMinute = String(minute).padStart(2, '0');

  if (use24Hour) {
    return `${String(hour).padStart(2, '0')}:${paddedMinute}`;
  }

  const ampm = hour < 12 ? 'AM' : 'PM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${paddedMinute} ${ampm}`;
}

/**
 * Returns separate hour and ampm for display in the large time picker UI.
 */
export function splitTimeForDisplay(time: AlarmTime): {
  hourStr: string;
  minuteStr: string;
  ampm: 'AM' | 'PM';
} {
  const ampm = time.hour < 12 ? 'AM' : 'PM';
  const displayHour = time.hour === 0 ? 12 : time.hour > 12 ? time.hour - 12 : time.hour;
  return {
    hourStr: String(displayHour).padStart(2, '0'),
    minuteStr: String(time.minute).padStart(2, '0'),
    ampm,
  };
}

/**
 * Converts 12-hour display values back to an AlarmTime.
 */
export function buildAlarmTime(
  displayHour: number,
  minute: number,
  ampm: 'AM' | 'PM',
): AlarmTime {
  let hour = displayHour;
  if (ampm === 'AM' && hour === 12) hour = 0;
  if (ampm === 'PM' && hour !== 12) hour += 12;
  return { hour, minute };
}

/**
 * Calculates the next Date at which an alarm should fire.
 * Returns null if the alarm has no repeat days and is in the past.
 */
export function getNextFireDate(alarm: Alarm): Date | null {
  const now = new Date();
  const { hour, minute } = alarm.time;

  if (alarm.repeatDays.length === 0) {
    // One-time alarm
    const target = new Date(now);
    target.setHours(hour, minute, 0, 0);
    if (target > now) return target;
    // Already past today → schedule for tomorrow
    target.setDate(target.getDate() + 1);
    return target;
  }

  // Repeating alarm: find the next matching day
  for (let daysAhead = 0; daysAhead < 8; daysAhead++) {
    const candidate = new Date(now);
    candidate.setDate(candidate.getDate() + daysAhead);
    candidate.setHours(hour, minute, 0, 0);

    const jsDay = candidate.getDay();
    const dayKey = JS_DAY_INDEX[jsDay];

    if (!alarm.repeatDays.includes(dayKey)) continue;

    if (candidate > now) return candidate;
  }

  return null;
}

/**
 * Returns a human-readable schedule description.
 * e.g. "Every weekday" / "Mon, Wed, Fri" / "Tomorrow" / "Today"
 */
export function describeSchedule(alarm: Alarm): string {
  const days = alarm.repeatDays;

  if (days.length === 0) {
    const next = getNextFireDate(alarm);
    if (!next) return 'One-time (expired)';
    const now = new Date();
    const diffDays = Math.floor(
      (next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `In ${diffDays} days`;
  }

  const allWeekdays: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const allWeekend: DayOfWeek[] = ['SAT', 'SUN'];

  const hasAllWeekdays = allWeekdays.every(d => days.includes(d));
  const hasAllWeekend = allWeekend.every(d => days.includes(d));

  if (days.length === 7) return 'Every day';
  if (hasAllWeekdays && days.length === 5) return 'Every weekday';
  if (hasAllWeekend && days.length === 2) return 'Weekends only';

  return days
    .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
    .map(d => DAY_LABELS[d])
    .join(', ');
}

/**
 * Returns label abbreviations sorted in Mon–Sun order.
 */
export function sortedDays(days: DayOfWeek[]): DayOfWeek[] {
  return [...days].sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b));
}

export { DAY_ORDER, DAY_LABELS, DAY_FULL };
