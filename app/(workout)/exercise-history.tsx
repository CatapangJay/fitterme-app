/**
 * Exercise History View Screen
 * Shows performance progression for a specific exercise with charts
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
// import { WorkoutHistoryService } from '@/services/workout-history.service';
// import { ExerciseService } from '@/services/exercise.service';

/**
 * Exercise History View Screen Component
 * Displays historical performance for a single exercise with charts
 */
export default function ExerciseHistoryScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [isLoading, setIsLoading] = useState(true);
  const [exercise, setExercise] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<'weight' | 'reps' | 'volume'>('weight');

  /**
   * Load exercise details and history
   */
  useEffect(() => {
    loadExerciseHistory();
  }, [exerciseId]);

  const loadExerciseHistory = async () => {
    try {
      setIsLoading(true);

      // TODO: Load from services
      // const exerciseData = await ExerciseService.getById(exerciseId);
      // const historyData = await WorkoutHistoryService.getExerciseHistory(
      //   'mock_user_id',
      //   exerciseId,
      //   30 // Last 30 workouts
      // );

      // Mock data for now
      setExercise({
        id: '1',
        name: 'Barbell Bench Press',
        gifUrl: '0025.gif',
        targetMuscles: ['pecs'],
        secondaryMuscles: ['triceps', 'front-delts'],
      });

      setHistory([
        { date: '2026-01-05', maxWeight: 80, maxReps: 10, totalVolume: 2400, sets: 4 },
        { date: '2026-01-08', maxWeight: 82.5, maxReps: 8, totalVolume: 2475, sets: 4 },
        { date: '2026-01-12', maxWeight: 85, maxReps: 6, totalVolume: 2550, sets: 4 },
        { date: '2026-01-15', maxWeight: 85, maxReps: 8, totalVolume: 2720, sets: 4 },
        { date: '2026-01-19', maxWeight: 87.5, maxReps: 5, totalVolume: 2625, sets: 4 },
        { date: '2026-01-22', maxWeight: 87.5, maxReps: 6, totalVolume: 2730, sets: 4 },
        { date: '2026-01-26', maxWeight: 90, maxReps: 4, totalVolume: 2700, sets: 4 },
        { date: '2026-01-29', maxWeight: 90, maxReps: 5, totalVolume: 2850, sets: 4 },
      ]);

      setIsLoading(false);
    } catch (error) {
      console.error('ExerciseHistoryScreen.loadExerciseHistory error:', error);
      setIsLoading(false);
    }
  };

  const getChartData = () => {
    switch (selectedMetric) {
      case 'weight':
        return history.map(h => h.maxWeight);
      case 'reps':
        return history.map(h => h.maxReps);
      case 'volume':
        return history.map(h => h.totalVolume);
      default:
        return history.map(h => h.maxWeight);
    }
  };

  const getChartMax = () => {
    const data = getChartData();
    return Math.max(...data);
  };

  const getChartMin = () => {
    const data = getChartData();
    return Math.min(...data);
  };

  const calculateProgress = () => {
    if (history.length < 2) return 0;
    const first = getChartData()[0];
    const last = getChartData()[history.length - 1];
    return (((last - first) / first) * 100).toFixed(1);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPersonalRecords = () => {
    if (history.length === 0) return { maxWeight: 0, maxReps: 0, maxVolume: 0 };

    return {
      maxWeight: Math.max(...history.map(h => h.maxWeight)),
      maxReps: Math.max(...history.map(h => h.maxReps)),
      maxVolume: Math.max(...history.map(h => h.totalVolume)),
    };
  };

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={{ marginTop: 16, opacity: 0.7 }}>Loading history...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (!exercise) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <IconSymbol name="exclamationmark.triangle" size={64} color={colors.tabIconDefault} />
          <ThemedText type="subtitle" style={{ marginTop: 16, marginBottom: 8 }}>
            Exercise Not Found
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const personalRecords = getPersonalRecords();
  const chartData = getChartData();
  const chartMax = getChartMax();
  const chartMin = getChartMin();
  const progress = calculateProgress();

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Exercise Header */}
      <ThemedView style={[styles.headerCard, { backgroundColor: colors.cardBackground }]}>
        <ThemedText type="title">{exercise.name}</ThemedText>
        <ThemedText style={[styles.musclesText, { color: colors.tabIconDefault }]}>
          Primary: {exercise.targetMuscles.join(', ')}
        </ThemedText>
        {exercise.secondaryMuscles.length > 0 && (
          <ThemedText style={[styles.musclesText, { color: colors.tabIconDefault }]}>
            Secondary: {exercise.secondaryMuscles.join(', ')}
          </ThemedText>
        )}
      </ThemedView>

      {/* Personal Records */}
      <View style={styles.prsSection}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Personal Records</ThemedText>
        <View style={styles.prsGrid}>
          <ThemedView style={[styles.prCard, { backgroundColor: colors.cardBackground }]}>
            <IconSymbol name="scalemass.fill" size={28} color="#FF6B35" />
            <ThemedText style={styles.prValue}>{personalRecords.maxWeight} kg</ThemedText>
            <ThemedText style={[styles.prLabel, { color: colors.tabIconDefault }]}>
              Max Weight
            </ThemedText>
          </ThemedView>
          <ThemedView style={[styles.prCard, { backgroundColor: colors.cardBackground }]}>
            <IconSymbol name="repeat" size={28} color="#4CAF50" />
            <ThemedText style={styles.prValue}>{personalRecords.maxReps}</ThemedText>
            <ThemedText style={[styles.prLabel, { color: colors.tabIconDefault }]}>
              Max Reps
            </ThemedText>
          </ThemedView>
          <ThemedView style={[styles.prCard, { backgroundColor: colors.cardBackground }]}>
            <IconSymbol name="chart.bar.fill" size={28} color="#2196F3" />
            <ThemedText style={styles.prValue}>
              {(personalRecords.maxVolume / 1000).toFixed(1)}k
            </ThemedText>
            <ThemedText style={[styles.prLabel, { color: colors.tabIconDefault }]}>
              Max Volume
            </ThemedText>
          </ThemedView>
        </View>
      </View>

      {/* Progress Chart */}
      {history.length > 0 && (
        <View style={styles.chartSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Performance Trend</ThemedText>

          {/* Metric Selector */}
          <View style={styles.metricSelector}>
            <Pressable
              style={[
                styles.metricButton,
                { backgroundColor: colors.cardBackground },
                selectedMetric === 'weight' && { backgroundColor: colors.tint },
              ]}
              onPress={() => setSelectedMetric('weight')}
            >
              <ThemedText
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'weight' && styles.metricButtonTextActive,
                ]}
              >
                Weight
              </ThemedText>
            </Pressable>
            <Pressable
              style={[
                styles.metricButton,
                { backgroundColor: colors.cardBackground },
                selectedMetric === 'reps' && { backgroundColor: colors.tint },
              ]}
              onPress={() => setSelectedMetric('reps')}
            >
              <ThemedText
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'reps' && styles.metricButtonTextActive,
                ]}
              >
                Reps
              </ThemedText>
            </Pressable>
            <Pressable
              style={[
                styles.metricButton,
                { backgroundColor: colors.cardBackground },
                selectedMetric === 'volume' && { backgroundColor: colors.tint },
              ]}
              onPress={() => setSelectedMetric('volume')}
            >
              <ThemedText
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'volume' && styles.metricButtonTextActive,
                ]}
              >
                Volume
              </ThemedText>
            </Pressable>
          </View>

          {/* Progress Badge */}
          <View style={[styles.progressBadge, { backgroundColor: colors.cardBackground }]}>
            <IconSymbol 
              name={Number(progress) >= 0 ? 'arrow.up.right' : 'arrow.down.right'} 
              size={20} 
              color={Number(progress) >= 0 ? '#4CAF50' : '#FF3B30'} 
            />
            <ThemedText
              style={[
                styles.progressText,
                { color: Number(progress) >= 0 ? '#4CAF50' : '#FF3B30' },
              ]}
            >
              {Number(progress) >= 0 ? '+' : ''}{progress}%
            </ThemedText>
            <ThemedText style={[styles.progressLabel, { color: colors.tabIconDefault }]}>
              vs first session
            </ThemedText>
          </View>

          {/* Simple Bar Chart */}
          <ThemedView style={[styles.chartCard, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.chart}>
              {chartData.map((value, index) => {
                const heightPercent = ((value - chartMin) / (chartMax - chartMin)) * 100;
                return (
                  <View key={index} style={styles.chartBar}>
                    <View
                      style={[
                        styles.chartBarFill,
                        {
                          height: `${heightPercent}%`,
                          backgroundColor: colors.tint,
                        },
                      ]}
                    />
                    <ThemedText style={styles.chartBarLabel}>
                      {formatDate(history[index].date)}
                    </ThemedText>
                    <ThemedText style={styles.chartBarValue}>
                      {selectedMetric === 'volume' 
                        ? `${(value / 1000).toFixed(1)}k` 
                        : value}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          </ThemedView>
        </View>
      )}

      {/* Session History List */}
      <View style={styles.historySection}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Recent Sessions</ThemedText>

        {history.map((session, index) => (
          <ThemedView
            key={index}
            style={[styles.sessionCard, { backgroundColor: colors.cardBackground }]}
          >
            <View style={styles.sessionHeader}>
              <ThemedText type="defaultSemiBold">{formatDate(session.date)}</ThemedText>
              <ThemedText style={[styles.sessionSets, { color: colors.tabIconDefault }]}>
                {session.sets} sets
              </ThemedText>
            </View>
            <View style={styles.sessionStats}>
              <View style={styles.sessionStat}>
                <IconSymbol name="scalemass" size={16} color={colors.icon} />
                <ThemedText style={styles.sessionStatValue}>{session.maxWeight} kg</ThemedText>
                <ThemedText style={[styles.sessionStatLabel, { color: colors.tabIconDefault }]}>
                  max
                </ThemedText>
              </View>
              <View style={styles.sessionStat}>
                <IconSymbol name="repeat" size={16} color={colors.icon} />
                <ThemedText style={styles.sessionStatValue}>{session.maxReps}</ThemedText>
                <ThemedText style={[styles.sessionStatLabel, { color: colors.tabIconDefault }]}>
                  reps
                </ThemedText>
              </View>
              <View style={styles.sessionStat}>
                <IconSymbol name="chart.bar" size={16} color={colors.icon} />
                <ThemedText style={styles.sessionStatValue}>
                  {(session.totalVolume / 1000).toFixed(1)}k
                </ThemedText>
                <ThemedText style={[styles.sessionStatLabel, { color: colors.tabIconDefault }]}>
                  volume
                </ThemedText>
              </View>
            </View>
          </ThemedView>
        ))}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  headerCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  musclesText: {
    fontSize: 14,
    marginTop: 8,
    textTransform: 'capitalize',
  },
  prsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  prsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  prCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  prValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  prLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  chartSection: {
    marginBottom: 24,
  },
  metricSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  metricButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  metricButtonTextActive: {
    color: '#fff',
  },
  progressBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressLabel: {
    fontSize: 14,
  },
  chartCard: {
    padding: 16,
    borderRadius: 12,
  },
  chart: {
    flexDirection: 'row',
    height: 200,
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 20,
  },
  chartBar: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartBarFill: {
    width: '100%',
    minHeight: 4,
    borderRadius: 4,
  },
  chartBarLabel: {
    fontSize: 9,
    marginTop: 4,
    textAlign: 'center',
  },
  chartBarValue: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  historySection: {
    gap: 12,
  },
  sessionCard: {
    padding: 16,
    borderRadius: 12,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sessionSets: {
    fontSize: 13,
  },
  sessionStats: {
    flexDirection: 'row',
    gap: 16,
  },
  sessionStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sessionStatValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  sessionStatLabel: {
    fontSize: 11,
  },
});
