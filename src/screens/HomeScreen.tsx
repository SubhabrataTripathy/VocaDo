// src/screens/HomeScreen.tsx

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAlarms } from '../hooks/useAlarms';
import { useAppSelector } from '../store';
import AlarmCard from '../components/AlarmCard';
import LogoIcon from '../components/LogoIcon';
import { RootStackParamList, Alarm } from '../types';
import { Colors, Spacing, FontSize, BorderRadius } from '../theme';

type HomeNavProp = StackNavigationProp<RootStackParamList, 'Main'>;

// Greeting based on hour of day
function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getDayEmoji(hour: number): string {
  if (hour < 6) return '🌙';
  if (hour < 12) return '🌅';
  if (hour < 18) return '☀️';
  return '🌆';
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();
  const { alarms, isLoading, load, toggle, remove, enabledAlarms, todayAlarms } = useAlarms();
  const { settings } = useAppSelector(s => s.settings);

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const emoji = getDayEmoji(now.getHours());
  const dateStr = formatDate(now);
  const firstName = settings.userName || 'there';

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = useCallback(
    (alarm: Alarm) => {
      toggle(alarm.id);
    },
    [toggle],
  );

  const handleDelete = useCallback(
    (alarm: Alarm) => {
      Alert.alert(
        'Delete Alarm',
        `Delete "${alarm.label}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => remove(alarm.id),
          },
        ],
      );
    },
    [remove],
  );

  const renderItem = useCallback(
    ({ item }: { item: Alarm }) => (
      <AlarmCard
        alarm={item}
        onPress={() => navigation.navigate('AddAlarm', { alarmId: item.id })}
        onToggle={() => handleToggle(item)}
      />
    ),
    [navigation, handleToggle],
  );

  const renderHeader = () => (
    <View>
      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{enabledAlarms.length}</Text>
          <Text style={styles.statLabel}>Active alarms</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{todayAlarms.length}</Text>
          <Text style={styles.statLabel}>Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{alarms.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      {/* Section label */}
      {alarms.length > 0 && (
        <Text style={styles.sectionLabel}>YOUR ALARMS</Text>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>🔔</Text>
      <Text style={styles.emptyTitle}>No alarms yet</Text>
      <Text style={styles.emptyBody}>
        Tap the + button to create your first personalized alarm.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.purple[800]} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <LogoIcon size={32} />
            <Text style={styles.logoText}>
              Voca<Text style={styles.logoDot}>Do</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Text style={styles.settingsIcon}>⚙</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.dateText}>{dateStr}</Text>
        <Text style={styles.greetingText}>
          {greeting}, {firstName}! {emoji}
        </Text>
      </View>

      {/* Alarm list */}
      <FlatList
        data={alarms}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={load} tintColor={Colors.orange[500]} />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB — Add Alarm */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddAlarm', {})}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.purple[800],
  },
  header: {
    backgroundColor: Colors.purple[800],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: FontSize.xl + 2,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  logoDot: {
    color: Colors.orange[500],
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  dateText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.yellow[500],
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  greetingText: {
    fontSize: FontSize.title + 2,
    fontWeight: '600',
    color: Colors.white,
  },
  listContent: {
    backgroundColor: Colors.purple[50],
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: 100,
    minHeight: '100%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75,46,158,0.08)',
  },
  statNum: {
    fontSize: FontSize.hero,
    fontWeight: '700',
    color: Colors.purple[800],
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: '#9B8BB4',
    fontWeight: '500',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: '#9B8BB4',
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.purple[800],
    marginBottom: Spacing.sm,
  },
  emptyBody: {
    fontSize: FontSize.md,
    color: '#9B8BB4',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.xxl,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: Spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: Colors.orange[500],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.orange[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 30,
    color: Colors.white,
    fontWeight: '300',
    lineHeight: 36,
  },
});

export default HomeScreen;
