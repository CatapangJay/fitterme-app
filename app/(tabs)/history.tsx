/**
 * Workout History Screen
 * Displays all completed workouts with filtering and navigation to details
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { WorkoutHistoryService } from '@/services/workout-history.service';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useUser();
  
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  /**
   * Load workout history from database
   */
  const loadWorkoutHistory = async (refresh = false) => {
    if (!user) return;
    
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      // Load workout history
      const history = await WorkoutHistoryService.getWorkoutHistory(user.id, 50, 0);
      setWorkouts(history);
      
      // Load workout stats
      const workoutStats = await WorkoutHistoryService.getWorkoutStats(user.id);
      setStats(workoutStats);
      
      if (refresh) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Failed to load workout history:', error);
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  /**
   * Load data on mount
   */
  useEffect(() => {
    if (user) {
      loadWorkoutHistory();
    }
  }, [user]);

  /**
   * Handle pull-to-refresh
   */
  const handleRefresh = () => {
    loadWorkoutHistory(true);
  };

  /**
   * Navigate to workout detail
   */
  const handleWorkoutPress = (workoutId: string) => {
    router.push(`/(workout)/log-detail?id=${workoutId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const WorkoutCard = ({ workout }: any) => (
    <TouchableOpacity 
      style={[styles.workoutCard, { backgroundColor: colors.cardBackground }]}
      onPress={() => handleWorkoutPress(workout.id)}
    >
      {/* Header */}
      <View style={styles.workoutHeader}>
        <View style={styles.workoutHeaderLeft}>
          <ThemedText type="subtitle" style={styles.workoutName}>
            {workout.name}
          </ThemedText>
          <ThemedText style={styles.workoutDate}>{formatDate(workout.date)}</ThemedText>
        </View>
        {workout.newPRs > 0 && (
          <View style={styles.prBadge}>
            <IconSymbol name="star.fill" size={16} color="#FFD700" />
            <ThemedText style={styles.prBadgeText}>{workout.newPRs} PR{workout.newPRs > 1 ? 's' : ''}</ThemedText>
          </View>
        )}
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <IconSymbol name="clock" size={18} color={colors.icon} />
          <View>
            <ThemedText style={styles.statValue}>{workout.duration}</ThemedText>
            <ThemedText style={styles.statLabel}>min</ThemedText>
          </View>
        </View>
        <View style={styles.statBox}>
          <IconSymbol name="dumbbell" size={18} color={colors.icon} />
          <View>
            <ThemedText style={styles.statValue}>{workout.exercises}</ThemedText>
            <ThemedText style={styles.statLabel}>exercises</ThemedText>
          </View>
        </View>
        <View style={styles.statBox}>
          <IconSymbol name="list.bullet" size={18} color={colors.icon} />
          <View>
            <ThemedText style={styles.statValue}>{workout.sets}</ThemedText>
            <ThemedText style={styles.statLabel}>sets</ThemedText>
          </View>
        </View>
        <View style={styles.statBox}>
          <IconSymbol name="chart.bar" size={18} color={colors.icon} />
          <View>
            <ThemedText style={styles.statValue}>{(workout.totalVolume / 1000).toFixed(1)}k</ThemedText>
            <ThemedText style={styles.statLabel}>kg</ThemedText>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const StatCard = ({ icon, value, label, color }: any) => (
    <View style={[styles.overallStatCard, { backgroundColor: colors.cardBackground }]}>
      <IconSymbol name={icon} size={24} color={color || colors.tint} />
      <ThemedText style={styles.overallStatValue}>{value}</ThemedText>
      <ThemedText style={styles.overallStatLabel}>{label}</ThemedText>
    </View>
  );

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors.tint}
        />
      }
    >
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title">Workout History</ThemedText>
        <ThemedText style={styles.subtitle}>
          Track your progress and PRs
        </ThemedText>
      </ThemedView>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={styles.loadingText}>Loading history...</ThemedText>
        </View>
      )}

      {/* Empty State */}
      {!isLoading && workouts.length === 0 && (
        <View style={[styles.emptyState, { backgroundColor: colors.cardBackground }]}>
          <IconSymbol name="figure.strengthtraining.traditional" size={64} color={colors.tabIconDefault} />
          <ThemedText type="subtitle" style={{ marginTop: 16, marginBottom: 8 }}>
            No workouts yet
          </ThemedText>
          <ThemedText style={{ color: colors.tabIconDefault, textAlign: 'center', marginBottom: 20 }}>
            Start your first workout to see your history here
          </ThemedText>
          <TouchableOpacity
            style={[styles.startButton, { backgroundColor: colors.tint }]}
            onPress={() => router.push('/(tabs)')}
          >
            <ThemedText style={{ color: '#fff', fontWeight: '600' }}>
              Go to Home
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      {!isLoading && workouts.length > 0 && (
        <>
          {/* Overall Stats */}
          {stats && (
            <>
              <ThemedText style={styles.sectionTitle}>Overall Stats</ThemedText>
              <View style={styles.overallStatsGrid}>
                <StatCard 
                  icon="flame.fill" 
                  value={stats.currentStreak} 
                  label="Day Streak" 
                  color="#FF6B35"
                />
                <StatCard 
                  icon="figure.run" 
                  value={stats.totalWorkouts} 
                  label="Total Workouts" 
                  color={colors.tint}
                />
                <StatCard 
                  icon="chart.bar.fill" 
                  value={`${(stats.totalVolumeLifted / 1000).toFixed(0)}k`} 
                  label="Total Volume (kg)" 
                  color="#4CAF50"
                />
                <StatCard 
                  icon="clock.fill" 
                  value={Math.round(stats.averageDuration)} 
                  label="Avg Duration (min)" 
                  color="#9C27B0"
                />
              </View>
            </>
          )}

          {/* Recent Workouts */}
          <ThemedText style={styles.sectionTitle}>Recent Workouts</ThemedText>
          {workouts.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}

          <View style={{ height: 32 }} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
  },
  noticeCard: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  noticeText: {
    fontSize: 14,
    opacity: 0.7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  overallStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  overallStatCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  overallStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  overallStatLabel: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  startButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  workoutCard: {
    margin: 16,
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  workoutHeaderLeft: {
    flex: 1,
  },
  workoutName: {
    marginBottom: 4,
  },
  workoutDate: {
    fontSize: 14,
    opacity: 0.7,
  },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  prBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFD700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.6,
  },
  emptyState: {
    margin: 16,
    marginTop: 32,
    padding: 48,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyStateButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  emptyStateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
