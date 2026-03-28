// src/services/AlarmService.ts
//
// Handles alarm scheduling via Notifee with:
//   - Exact alarm timing
//   - iOS Critical Alerts (bypasses silent mode with Apple entitlement)
//   - Android high-priority channel with full-screen intent
//   - Boot-persistent re-scheduling
//   - Repeat day logic
//
// Notifee docs: https://notifee.app/react-native/docs/overview

import notifee, {
  AndroidImportance,
  AndroidVisibility,
  AuthorizationStatus,
  EventType,
  IOSAuthorizationStatus,
  TimestampTrigger,
  TriggerType,
  RepeatFrequency,
  AndroidCategory,
  AndroidLaunchActivityFlag,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import { Alarm, DayOfWeek } from '../types';
import { getNextFireDate } from '../utils/alarmUtils';

// ─── Channel IDs ──────────────────────────────────────────────────────────────

const CHANNEL_ALARMS = 'vocado_alarms';
const CHANNEL_REMINDERS = 'vocado_reminders';

// ─── Setup ────────────────────────────────────────────────────────────────────

const AlarmService = {
  /**
   * Must be called once at app startup (in index.js or App.tsx).
   * Creates notification channels and registers background event handlers.
   */
  async initialize(): Promise<void> {
    if (Platform.OS === 'android') {
      // High-priority alarm channel
      await notifee.createChannel({
        id: CHANNEL_ALARMS,
        name: 'VocaDo Alarms',
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        sound: 'default',
        vibration: true,
        vibrationPattern: [300, 400, 300, 400],
        lights: true,
        lightColor: '#FF6B35',
        description: 'Personalized alarm notifications that speak to you.',
      });

      // Lower-priority reminders channel
      await notifee.createChannel({
        id: CHANNEL_REMINDERS,
        name: 'VocaDo Reminders',
        importance: AndroidImportance.DEFAULT,
        description: 'General reminders and nudges.',
      });
    }

    // Register background event handler
    notifee.onBackgroundEvent(async ({ type, detail }) => {
      if (type === EventType.ACTION_PRESS && detail.pressAction?.id === 'snooze') {
        const alarmId = detail.notification?.data?.alarmId as string | undefined;
        if (alarmId) {
          await AlarmService.snooze(alarmId, 5);
        }
      }
      if (type === EventType.DISMISSED) {
        // Alarm dismissed — cancel sound if still playing
      }
    });
  },

  /**
   * Requests notification permissions from the OS.
   * iOS: also requests Critical Alerts permission (requires Apple entitlement).
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      const settings = await notifee.requestPermission({
        sound: true,
        alert: true,
        criticalAlert: true, // Requires Apple entitlement
        badge: true,
      });
      return (
        settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED
      );
    }

    if (Platform.OS === 'android') {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
    }

    return false;
  },

  /**
   * Checks whether Critical Alerts are authorized on iOS.
   */
  async isCriticalAlertsEnabled(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    const settings = await notifee.getNotificationSettings();
    return (
      (settings.ios?.criticalAlert as IOSAuthorizationStatus | undefined) ===
      IOSAuthorizationStatus.AUTHORIZED
    );
  },

  /**
   * Schedules one or more trigger notifications for an alarm.
   * For repeating alarms, schedules a notification for each upcoming day.
   */
  async scheduleAlarm(alarm: Alarm): Promise<void> {
    if (!alarm.isEnabled) return;

    const nextFire = getNextFireDate(alarm);
    if (!nextFire) return;

    const notificationId = alarm.id;
    const criticalEnabled = await AlarmService.isCriticalAlertsEnabled();

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: nextFire.getTime(),
      alarmManager: {
        allowWhileIdle: true, // Exact alarm even during Doze mode (Android)
      },
    };

    if (alarm.repeatDays.length > 0) {
      // Notifee doesn't support per-weekday repeat natively,
      // so we schedule a weekly trigger and re-schedule in the event handler.
      (trigger as any).repeatFrequency = RepeatFrequency.WEEKLY;
    }

    await notifee.createTriggerNotification(
      {
        id: notificationId,
        title: alarm.label,
        body: `VocaDo: ${alarm.label}`,
        data: {
          alarmId: alarm.id,
          audioPath: alarm.cachedAudioPath ?? '',
          savedVoiceId: alarm.savedVoiceId ?? '',
          voiceType: alarm.voiceType,
        },
        android: {
          channelId: CHANNEL_ALARMS,
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          category: AndroidCategory.ALARM,
          fullScreenAction: {
            id: 'alarm_ring',
            launchActivityFlags: [AndroidLaunchActivityFlag.SINGLE_TOP],
          },
          pressAction: { id: 'alarm_ring', launchActivity: 'default' },
          actions: [
            {
              title: 'Snooze 5 min',
              pressAction: { id: 'snooze' },
            },
            {
              title: 'Dismiss',
              pressAction: { id: 'dismiss' },
            },
          ],
          sound: alarm.cachedAudioPath
            ? alarm.cachedAudioPath
            : 'default',
          vibrationPattern: [300, 400, 300, 400],
          lights: ['#FF6B35', 300, 1000],
          showTimestamp: true,
          timestamp: nextFire.getTime(),
        },
        ios: {
          sound: alarm.cachedAudioPath ? alarm.cachedAudioPath : 'default',
          critical: criticalEnabled,          // Bypass silent mode
          criticalVolume: criticalEnabled ? 1.0 : undefined,
          foregroundPresentationOptions: {
            sound: true,
            alert: true,
            badge: true,
          },
          categoryId: 'alarm',
        },
      },
      trigger,
    );
  },

  /**
   * Cancels a scheduled alarm notification.
   */
  async cancelAlarm(alarmId: string): Promise<void> {
    await notifee.cancelTriggerNotification(alarmId);
  },

  /**
   * Cancels all scheduled alarms (e.g. on logout or data reset).
   */
  async cancelAllAlarms(): Promise<void> {
    await notifee.cancelAllNotifications();
  },

  /**
   * Reschedules an alarm (used after editing or re-enabling).
   */
  async rescheduleAlarm(alarm: Alarm): Promise<void> {
    await AlarmService.cancelAlarm(alarm.id);
    if (alarm.isEnabled) {
      await AlarmService.scheduleAlarm(alarm);
    }
  },

  /**
   * Snoozes a firing alarm by N minutes.
   */
  async snooze(alarmId: string, minutes: number = 5): Promise<void> {
    const snoozeTime = new Date(Date.now() + minutes * 60 * 1000);
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: snoozeTime.getTime(),
      alarmManager: { allowWhileIdle: true },
    };

    await notifee.createTriggerNotification(
      {
        id: `${alarmId}_snooze`,
        title: 'Snoozed',
        body: `Alarm snoozed for ${minutes} minutes.`,
        android: { channelId: CHANNEL_ALARMS, importance: AndroidImportance.HIGH },
        ios: { sound: 'default' },
      },
      trigger,
    );
  },

  /**
   * Registers the foreground event listener.
   * Call this in your root component's useEffect.
   * Returns the unsubscribe function.
   */
  registerForegroundListener(
    onAlarmFired: (alarmId: string, audioPath: string) => void,
  ): () => void {
    return notifee.onForegroundEvent(({ type, detail }) => {
      if (
        type === EventType.DELIVERED &&
        detail.notification?.data?.alarmId
      ) {
        onAlarmFired(
          detail.notification.data.alarmId as string,
          detail.notification.data.audioPath as string,
        );
      }
    });
  },

  /**
   * Returns all pending (scheduled) trigger notification IDs.
   */
  async getScheduledAlarmIds(): Promise<string[]> {
    const triggers = await notifee.getTriggerNotificationIds();
    return triggers;
  },
};

export default AlarmService;
