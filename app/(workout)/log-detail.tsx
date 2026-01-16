/**
 * Detailed Workout Log View Screen
 * Displays all exercises and sets from a completed workout
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    View
} from 'react-native';
// import { WorkoutLogService } from 'services/workout-log.service';
// import { ExerciseService } from 'services/exercise.service';

/**
 * Detailed Workout Log View Screen Component
 * Shows all exercises and sets from a completed workout with stats
 */
export default function WorkoutLogDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [isLoading, setIsLoading] = useState(true);
  const [workout, setWorkout] = useState<any>(null);

  /**
   * Load workout details from database
   */
  useEffect(() => {
    loadWorkoutDetails();
  }, [id]);

  const loadWorkoutDetails = async () => {
    try {
      setIsLoading(true);
      
      // TODO: Load from WorkoutLogService
      // const workoutData = await WorkoutLogService.getWorkoutById(id);
      // const exercisesWithSets = await Promise.all(
      //   workoutData.exercises.map(async (ex) => {
      //     const exercise = await ExerciseService.getById(ex.exerciseId);
      //     const sets = await WorkoutLogService.getWorkoutSets(workoutData.id, ex.exerciseId);
      //     return { exercise, sets };
      //   })
      // );

      // Mock data for now
      setWorkout({
        id: '1',
        name: 'Push Day - Upper Body',
        date: new Date('2026-01-12'),
        startTime: new Date('2026-01-12T14:30:00'),
        endTime: new Date('2026-01-12T15:55:00'),
        duration: 85,
        totalVolume: 5250,
        totalSets: 16,
        exercises: [
          {
            exercise: {
              id: '1',
              name: 'Barbell Bench Press',
              gifUrl: '0025.gif',
              targetMuscles: ['pecs'],
              secondaryMuscles: ['triceps', 'front-delts'],
            },
            sets: [
              { id: '1', setNumber: 1, weight: 80, reps: 8, rpe: 7, beatPrevious: false },
              { id: '2', setNumber: 2, weight: 85, reps: 6, rpe: 8, beatPrevious: false },
              { id: '3', setNumber: 3, weight: 85, reps: 6, rpe: 8, beatPrevious: false },
              { id: '4', setNumber: 4, weight: 87.5, reps: 5, rpe: 9, beatPrevious: true },
            ],
          },
          {
            exercise: {
              id: '2',
              name: 'Incline Dumbbell Press',
              gifUrl: '0032.gif',
              targetMuscles: ['pecs'],
              secondaryMuscles: ['front-delts', 'triceps'],
            },
            sets: [
              { id: '5', setNumber: 1, weight: 32.5, reps: 10, rpe: 7, beatPrevious: false },
              { id: '6', setNumber: 2, weight: 35, reps: 8, rpe: 8, beatPrevious: false },
              { id: '7', setNumber: 3, weight: 35, reps: 8, rpe: 8, beatPrevious: false },
            ],
          },
          {
            exercise: {
              id: '3',
              name: 'Cable Flyes',
              gifUrl: '0148.gif',
              targetMuscles: ['pecs'],
              secondaryMuscles: ['front-delts'],
            },
            sets: [
              { id: '8', setNumber: 1, weight: 20, reps: 12, rpe: 6, beatPrevious: false },
              { id: '9', setNumber: 2, weight: 25, reps: 10, rpe: 7, beatPrevious: false },
              { id: '10', setNumber: 3, weight: 25, reps: 10, rpe: 7, beatPrevious: false },
            ],
          },
          {
            exercise: {
              id: '4',
              name: 'Overhead Press',
              gifUrl: '0987.gif',
              targetMuscles: ['front-delts'],
              secondaryMuscles: ['lateral-delts', 'triceps'],
            },
            sets: [
              { id: '11', setNumber: 1, weight: 50, reps: 8, rpe: 7, beatPrevious: false },
              { id: '12', setNumber: 2, weight: 52.5, reps: 6, rpe: 8, beatPrevious: false },
              { id: '13', setNumber: 3, weight: 52.5, reps: 6, rpe: 8, beatPrevious: false },
            ],
          },
          {
            exercise: {
              id: '5',
              name: 'Tricep Pushdowns',
              gifUrl: '0345.gif',
              targetMuscles: ['triceps'],
              secondaryMuscles: [],
            },
            sets: [
              { id: '14', setNumber: 1, weight: 30, reps: 12, rpe: 6, beatPrevious: false },
              { id: '15', setNumber: 2, weight: 35, reps: 10, rpe: 7, beatPrevious: false },
              { id: '16', setNumber: 3, weight: 35, reps: 10, rpe: 7, beatPrevious: false },
            ],
          },
        ],
      });

      setIsLoading(false);
    } catch (error) {
      console.error('WorkoutLogDetailScreen.loadWorkoutDetails error:', error);
      Alert.alert('Error', 'Failed to load workout details');
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  const calculateExerciseVolume = (sets: any[]) => {
    return sets.reduce((total, set) => total + (set.weight * set.reps), 0);
  };

  const handleExercisePress = (exerciseId: string) => {
    router.push(`/(workout)/exercise-history?exerciseId=${exerciseId}`);
  };

  const handleDeleteWorkout = () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Delete from database
              // await WorkoutLogService.deleteWorkout(id);
              Alert.alert('Success', 'Workout deleted');
              router.back();
            } catch (error) {
              console.error('Delete workout error:', error);
              Alert.alert('Error', 'Failed to delete workout');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={{ marginTop: 16, opacity: 0.7 }}>Loading workout...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (!workout) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <IconSymbol name="exclamationmark.triangle" size={64} color={colors.tabIconDefault} />
          <ThemedText type="subtitle" style={{ marginTop: 16, marginBottom: 8 }}>
            Workout Not Found
          </ThemedText>
          <ThemedText style={{ color: colors.tabIconDefault, textAlign: 'center' }}>
            This workout may have been deleted
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header Card */}
      <ThemedView style={[styles.headerCard, { backgroundColor: colors.cardBackground }]}>
        <ThemedText type="title">{workout.name}</ThemedText>
        <ThemedText style={[styles.dateText, { color: colors.tabIconDefault }]}>
          {formatDate(workout.date)}
        </ThemedText>
        <ThemedText style={[styles.timeText, { color: colors.tabIconDefault }]}>
          {formatTime(workout.startTime)} - {formatTime(workout.endTime)}
        </ThemedText>

        {/* Summary Stats */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <IconSymbol name="clock.fill" size={24} color={colors.tint} />
            <ThemedText style={styles.summaryValue}>{workout.duration}</ThemedText>
            <ThemedText style={[styles.summaryLabel, { color: colors.tabIconDefault }]}>
              minutes
            </ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <IconSymbol name="dumbbell.fill" size={24} color={colors.tint} />
            <ThemedText style={styles.summaryValue}>{workout.exercises.length}</ThemedText>
            <ThemedText style={[styles.summaryLabel, { color: colors.tabIconDefault }]}>
              exercises
            </ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <IconSymbol name="list.bullet" size={24} color={colors.tint} />
            <ThemedText style={styles.summaryValue}>{workout.totalSets}</ThemedText>
            <ThemedText style={[styles.summaryLabel, { color: colors.tabIconDefault }]}>
              sets
            </ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <IconSymbol name="chart.bar.fill" size={24} color={colors.tint} />
            <ThemedText style={styles.summaryValue}>
              {(workout.totalVolume / 1000).toFixed(1)}k
            </ThemedText>
            <ThemedText style={[styles.summaryLabel, { color: colors.tabIconDefault }]}>
              kg volume
            </ThemedText>
          </View>
        </View>
      </ThemedView>

      {/* Exercises List */}
      <View style={styles.exercisesSection}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Exercises</ThemedText>
        
        {workout.exercises.map((exerciseData: any, index: number) => {
          const exerciseVolume = calculateExerciseVolume(exerciseData.sets);
          const hasNewPR = exerciseData.sets.some((set: any) => set.beatPrevious);
          
          return (
            <Pressable
              key={exerciseData.exercise.id}
              style={[styles.exerciseCard, { backgroundColor: colors.cardBackground }]}
              onPress={() => handleExercisePress(exerciseData.exercise.id)}
            >
              {/* Exercise Header */}
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseHeaderLeft}>
                  <View style={styles.exerciseNumberBadge}>
                    <ThemedText style={styles.exerciseNumber}>{index + 1}</ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText type="defaultSemiBold" style={styles.exerciseName}>
                      {exerciseData.exercise.name}
                    </ThemedText>
                    <ThemedText style={[styles.volumeText, { color: colors.tabIconDefault }]}>
                      {(exerciseVolume / 1000).toFixed(1)}k kg total volume
                    </ThemedText>
                  </View>
                </View>
                {hasNewPR && (
                  <View style={styles.prBadge}>
                    <IconSymbol name="star.fill" size={16} color="#FFD700" />
                    <ThemedText style={styles.prBadgeText}>PR</ThemedText>
                  </View>
                )}
              </View>

              {/* Sets Table */}
              <View style={styles.setsTable}>
                {/* Table Header */}
                <View style={styles.tableRow}>
                  <ThemedText style={[styles.tableHeaderCell, styles.setCell]}>Set</ThemedText>
                  <ThemedText style={[styles.tableHeaderCell, styles.weightCell]}>Weight</ThemedText>
                  <ThemedText style={[styles.tableHeaderCell, styles.repsCell]}>Reps</ThemedText>
                  <ThemedText style={[styles.tableHeaderCell, styles.rpeCell]}>RPE</ThemedText>
                </View>

                {/* Table Rows */}
                {exerciseData.sets.map((set: any) => (
                  <View 
                    key={set.id} 
                    style={[
                      styles.tableRow, 
                      styles.setRow,
                      set.beatPrevious && styles.prRow
                    ]}
                  >
                    <View style={styles.setCell}>
                      {set.beatPrevious && (
                        <IconSymbol name="star.fill" size={12} color="#FFD700" style={{ marginRight: 4 }} />
                      )}
                      <ThemedText style={styles.tableCell}>{set.setNumber}</ThemedText>
                    </View>
                    <ThemedText style={[styles.tableCell, styles.weightCell]}>
                      {set.weight} kg
                    </ThemedText>
                    <ThemedText style={[styles.tableCell, styles.repsCell]}>
                      {set.reps}
                    </ThemedText>
                    <ThemedText style={[styles.tableCell, styles.rpeCell]}>
                      {set.rpe}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Delete Button */}
      <Pressable 
        style={[styles.deleteButton, { borderColor: colors.tabIconDefault }]}
        onPress={handleDeleteWorkout}
      >
        <IconSymbol name="trash" size={20} color="#FF3B30" />
        <ThemedText style={styles.deleteButtonText}>Delete Workout</ThemedText>
      </Pressable>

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
  dateText: {
    fontSize: 16,
    marginTop: 8,
  },
  timeText: {
    fontSize: 14,
    marginTop: 4,
  },
  summaryGrid: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  summaryLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  exercisesSection: {
    gap: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  exerciseCard: {
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  exerciseHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  exerciseNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  exerciseName: {
    fontSize: 16,
    marginBottom: 4,
  },
  volumeText: {
    fontSize: 13,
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
  setsTable: {
    gap: 8,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  setRow: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  prRow: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.6,
    textTransform: 'uppercase',
  },
  tableCell: {
    fontSize: 15,
  },
  setCell: {
    width: 60,
    flexDirection: 'row',
    alignItems: 'center',
  },
  weightCell: {
    flex: 1,
  },
  repsCell: {
    width: 60,
    textAlign: 'center',
  },
  rpeCell: {
    width: 50,
    textAlign: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 24,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
