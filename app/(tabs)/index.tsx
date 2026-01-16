import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ProgramService } from '@/services/program.service';
import { WorkoutHistoryService } from '@/services/workout-history.service';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

const MOTIVATIONAL_QUOTES = [
  'The only bad workout is the one that didn\'t happen.',
  'Train insane or remain the same.',
  'Your body can stand almost anything. It\'s your mind you have to convince.',
  'The pain you feel today will be the strength you feel tomorrow.',
  'Success starts with self-discipline.',
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useUser();
  
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [workoutsThisWeek, setWorkoutsThisWeek] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [weeklyGoal, setWeeklyGoal] = useState(4);
  const [activeProgram, setActiveProgram] = useState<any>(null);
  const [hasActiveProgram, setHasActiveProgram] = useState(false);

  // Random motivational quote
  const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];

  const loadWorkoutStats = useCallback(async () => {
    if (!user) return;
    
    try {
      setIsLoadingStats(true);
      
      // Load workout stats (with error handling)
      try {
        const stats = await WorkoutHistoryService.getWorkoutStats(user.id);
        setWorkoutsThisWeek(stats.workoutsThisWeek);
        setCurrentStreak(stats.currentStreak);
        setWeeklyGoal(user.goals?.daysPerWeek || 4);
      } catch (statsError) {
        console.error('[HomeScreen] Failed to load workout stats:', statsError);
        // Continue even if stats fail
      }
      
      // Load active program with retry logic
      console.log('[HomeScreen] Loading active program for user:', user.id);
      
      let program = null;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries && !program) {
        try {
          program = await ProgramService.getActiveProgram(user.id);
          break;
        } catch (programError: any) {
          retryCount++;
          console.error(`[HomeScreen] Attempt ${retryCount} to load active program failed:`, programError.message);
          
          if (retryCount < maxRetries) {
            // Wait before retrying (500ms, 1s, 1.5s)
            await new Promise(resolve => setTimeout(resolve, retryCount * 500));
          }
        }
      }
      
      console.log('[HomeScreen] Active program result:', program ? 'found' : 'not found');
      
      if (program) {
        console.log('[HomeScreen] Program details:', {
          id: program.program.id,
          name: program.program.name,
          currentWeek: program.currentWeek,
          todaysWorkout: program.todaysWorkout?.name
        });
        setActiveProgram({
          id: program.program.id,
          name: program.program.name,
          currentWeek: program.currentWeek,
          totalWeeks: program.program.durationWeeks,
          workoutsCompleted: program.completedWorkouts,
          totalWorkouts: program.totalWorkouts,
          todaysWorkout: program.todaysWorkout,
        });
        setHasActiveProgram(true);
      } else {
        console.log('[HomeScreen] No active program found');
        setHasActiveProgram(false);
      }
      
      setIsLoadingStats(false);
      setIsRefreshing(false);
    } catch (error) {
      console.error('[HomeScreen] loadWorkoutStats error:', error);
      setIsLoadingStats(false);
      setIsRefreshing(false);
    }
  }, [user]);

  /**
   * Load weekly workout count and streak on mount
   */
  useEffect(() => {
    if (user) {
      loadWorkoutStats();
    }
  }, [user, loadWorkoutStats]);

  /**
   * Reload when screen comes into focus (e.g., after starting a program)
   */
  useFocusEffect(
    useCallback(() => {
      if (user) {
        console.log('[HomeScreen] Screen focused, reloading stats');
        loadWorkoutStats();
      }
    }, [user, loadWorkoutStats])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadWorkoutStats();
  };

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
      <ThemedView style={styles.header}>
        <ThemedText type="title">Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!</ThemedText>
        <ThemedText style={styles.subtitle}>Let&apos;s crush today&apos;s workout 💪</ThemedText>
      </ThemedView>

      {/* Active Program Dashboard */}
      {hasActiveProgram && activeProgram && (
        <ThemedView style={[styles.card, styles.programCard, { backgroundColor: colors.tint + '15' }]}>
          <View style={styles.programHeader}>
            <View style={{ flex: 1 }}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Current Program
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.programName}>
                {activeProgram.name}
              </ThemedText>
            </View>
            <Pressable 
              onPress={() => router.push({ pathname: '/(program)/program-detail', params: { id: activeProgram.id } })}
              style={styles.viewProgramButton}
            >
              <IconSymbol name="chevron.right" size={20} color={colors.tint} />
            </Pressable>
          </View>

          {/* Progress Ring */}
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <ThemedText style={styles.progressLabel}>Week Progress</ThemedText>
              <ThemedText style={styles.progressValue}>
                Week {activeProgram.currentWeek} of {activeProgram.totalWeeks}
              </ThemedText>
              <View style={[styles.progressBar, { backgroundColor: colors.background + '40' }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      backgroundColor: colors.tint,
                      width: `${(activeProgram.currentWeek / activeProgram.totalWeeks) * 100}%`
                    }
                  ]} 
                />
              </View>
            </View>
          </View>

          {/* Workout Stats */}
          <View style={styles.programStats}>
            <View style={styles.programStat}>
              <IconSymbol name="checkmark.circle" size={20} color={colors.tint} />
              <ThemedText style={styles.programStatText}>
                {activeProgram.workoutsCompleted}/{activeProgram.totalWorkouts} workouts
              </ThemedText>
            </View>
            <View style={styles.programStat}>
              <IconSymbol name="calendar" size={20} color={colors.tint} />
              <ThemedText style={styles.programStatText}>
                {activeProgram.totalWeeks - activeProgram.currentWeek + 1} weeks left
              </ThemedText>
            </View>
          </View>

          {/* Today's Workout */}
          {activeProgram.todaysWorkout && (
            <View style={[styles.todaysWorkoutSection, { backgroundColor: colors.background + '60' }]}>
              <View style={styles.todaysWorkoutHeader}>
                <IconSymbol name="calendar.badge.clock" size={20} color={colors.text} />
                <ThemedText type="defaultSemiBold" style={{ marginLeft: 8 }}>
                  Today&apos;s Workout
                </ThemedText>
              </View>
              <ThemedText style={styles.todaysWorkoutName}>
                {activeProgram.todaysWorkout.name}
              </ThemedText>
              <View style={styles.todaysWorkoutDetails}>
                <ThemedText style={styles.todaysWorkoutDetail}>
                  {activeProgram.todaysWorkout.exercises} exercises
                </ThemedText>
                <ThemedText style={styles.todaysWorkoutDetail}>•</ThemedText>
                <ThemedText style={styles.todaysWorkoutDetail}>
                  ~{activeProgram.todaysWorkout.estimatedDuration} min
                </ThemedText>
              </View>
            </View>
          )}
        </ThemedView>
      )}

      {/* No Active Program CTA */}
      {!hasActiveProgram && (
        <ThemedView style={[styles.card, styles.noProgramCard, { backgroundColor: colors.cardBackground, borderColor: colors.tint }]}>
          <IconSymbol name="sparkles" size={40} color={colors.tint} />
          <ThemedText type="subtitle" style={{ marginTop: 12, marginBottom: 8 }}>
            No Active Program
          </ThemedText>
          <ThemedText style={[styles.noProgramText, { opacity: 0.7 }]}>
            Start a structured program to reach your fitness goals faster
          </ThemedText>
          <Pressable 
            style={[styles.button, styles.primaryButton, { backgroundColor: colors.tint, marginTop: 16 }]}
            onPress={() => router.push('/programs')}
          >
            <IconSymbol name="list.bullet.rectangle" size={20} color="#fff" />
            <ThemedText style={styles.buttonText}>Browse Programs</ThemedText>
          </Pressable>
        </ThemedView>
      )}

      {/* Today's Workout Card */}
      <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <ThemedText type="subtitle" style={styles.cardTitle}>
          {hasActiveProgram && activeProgram?.todaysWorkout ? "Today's Workout" : 'Rest Day'}
        </ThemedText>
        
        {hasActiveProgram && activeProgram?.todaysWorkout ? (
          <>
            <ThemedText style={styles.workoutName}>{activeProgram.todaysWorkout.name}</ThemedText>
            <View style={styles.buttonRow}>
              <Pressable 
                style={[styles.button, styles.primaryButton, { backgroundColor: colors.tint }]}
                onPress={async () => {
                  console.log('[HomeScreen] Start Workout pressed');
                  if (!activeProgram) {
                    Alert.alert('Error', 'No active program found');
                    return;
                  }
                  if (!user) {
                    Alert.alert('Error', 'User not found');
                    return;
                  }
                  try {
                    console.log('[HomeScreen] Fetching today\'s workout for program:', activeProgram.id);
                    // Get today's workout exercises
                    const workout = await ProgramService.getTodaysWorkoutExercises(user.id, activeProgram.id);
                    console.log('[HomeScreen] Workout result:', workout);
                    
                    if (!workout || !workout.exercises || workout.exercises.length === 0) {
                      Alert.alert('No Workout', 'No workout scheduled for today. This might be a rest day.');
                      return;
                    }
                    
                    // Navigate to workout session with exercise IDs
                    const exerciseIds = workout.exercises.map(e => e.exerciseId).join(',');
                    console.log('[HomeScreen] Navigating to session with exercises:', exerciseIds);
                    
                    router.push({
                      pathname: '/(workout)/session',
                      params: {
                        workoutName: activeProgram.todaysWorkout?.name || workout.dayName || 'Workout',
                        exerciseIds,
                        programId: activeProgram.id,
                      },
                    });
                  } catch (error: any) {
                    console.error('[HomeScreen] Error starting workout:', error);
                    Alert.alert('Error', `Failed to start workout: ${error?.message || 'Unknown error'}`);
                  }
                }}
              >
                <ThemedText style={styles.buttonText}>Start Workout</ThemedText>
              </Pressable>
              <Pressable 
                style={[styles.button, styles.secondaryButton, { borderColor: colors.tint }]}
                onPress={() => {/* TODO: View workout details */}}
              >
                <ThemedText style={[styles.buttonTextSecondary, { color: colors.tint }]}>View Details</ThemedText>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <ThemedText style={styles.restDayText}>
              Recovery is just as important as training. Take today to rest and recharge.
            </ThemedText>
            <Pressable 
              style={[styles.button, styles.secondaryButton, { borderColor: colors.tint }]}
              onPress={() => router.push('/templates')}
            >
              <ThemedText style={[styles.buttonTextSecondary, { color: colors.tint }]}>
                Browse Quick Workouts
              </ThemedText>
            </Pressable>
          </>
        )}
      </ThemedView>

      {/* Start Custom Workout Card */}
      <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <View style={styles.customWorkoutHeader}>
          <IconSymbol name="plus.circle.fill" size={32} color={colors.tint} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <ThemedText type="subtitle" style={{ marginBottom: 4 }}>
              Custom Workout
            </ThemedText>
            <ThemedText style={[styles.restDayText, { marginBottom: 0, fontSize: 14 }]}>
              Start a workout and choose exercises as you go
            </ThemedText>
          </View>
        </View>
        <Pressable 
          style={[styles.button, styles.primaryButton, { backgroundColor: colors.tint, marginTop: 16 }]}
          onPress={() => {
            router.push({
              pathname: '/(workout)/session',
              params: {
                workoutName: 'Custom Workout',
                exerciseIds: '', // Empty - user will add exercises
              },
            });
          }}
        >
          <IconSymbol name="plus" size={20} color="#fff" />
          <ThemedText style={[styles.buttonText, { marginLeft: 8 }]}>Start Empty Workout</ThemedText>
        </Pressable>
      </ThemedView>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <ThemedView style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
          {isLoadingStats ? (
            <ActivityIndicator size="small" color={colors.tint} />
          ) : (
            <>
              <View style={styles.statIconRow}>
                <IconSymbol name="flame.fill" size={24} color="#FF6B35" />
                <ThemedText style={styles.statValue}>{currentStreak}</ThemedText>
              </View>
              <ThemedText style={styles.statLabel}>Day Streak</ThemedText>
            </>
          )}
        </ThemedView>
        <ThemedView style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
          {isLoadingStats ? (
            <ActivityIndicator size="small" color={colors.tint} />
          ) : (
            <>
              <View style={styles.statIconRow}>
                <IconSymbol name="figure.run" size={24} color={colors.tint} />
                <ThemedText style={styles.statValue}>
                  {workoutsThisWeek} of {weeklyGoal}
                </ThemedText>
              </View>
              <ThemedText style={styles.statLabel}>This Week</ThemedText>
              {workoutsThisWeek >= weeklyGoal && (
                <View style={[styles.goalBadge, { backgroundColor: colors.tint }]}>
                  <IconSymbol name="checkmark.circle.fill" size={16} color="#fff" />
                  <ThemedText style={styles.goalBadgeText}>Goal Reached!</ThemedText>
                </View>
              )}
            </>
          )}
        </ThemedView>
      </View>

      {/* Macro Tracker */}
      {user && user.macroTargets && (
        <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.cardTitle}>Daily Macros</ThemedText>
          <View style={styles.macroGrid}>
            <View style={styles.macroItem}>
              <ThemedText style={styles.macroValue}>{Math.round(user.macroTargets.targetCalories)}</ThemedText>
              <ThemedText style={styles.macroLabel}>Calories</ThemedText>
            </View>
            <View style={styles.macroItem}>
              <ThemedText style={styles.macroValue}>{Math.round(user.macroTargets.proteinGrams)}g</ThemedText>
              <ThemedText style={styles.macroLabel}>Protein</ThemedText>
            </View>
            <View style={styles.macroItem}>
              <ThemedText style={styles.macroValue}>{Math.round(user.macroTargets.carbsGrams)}g</ThemedText>
              <ThemedText style={styles.macroLabel}>Carbs</ThemedText>
            </View>
            <View style={styles.macroItem}>
              <ThemedText style={styles.macroValue}>{Math.round(user.macroTargets.fatGrams)}g</ThemedText>
              <ThemedText style={styles.macroLabel}>Fat</ThemedText>
            </View>
          </View>
        </ThemedView>
      )}

      {/* Motivational Quote */}
      <ThemedView style={[styles.card, styles.quoteCard, { backgroundColor: colors.cardBackground }]}>
        <ThemedText style={styles.quoteIcon}>💡</ThemedText>
        <ThemedText style={styles.quoteText}>{quote}</ThemedText>
      </ThemedView>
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
  card: {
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
  programCard: {
    borderWidth: 2,
    borderColor: 'transparent',
  },
  programHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  programName: {
    fontSize: 18,
    marginTop: 4,
  },
  viewProgramButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressInfo: {
    gap: 8,
  },
  progressLabel: {
    fontSize: 13,
    opacity: 0.8,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  programStats: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    marginBottom: 16,
  },
  programStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  programStatText: {
    fontSize: 13,
    opacity: 0.8,
  },
  todaysWorkoutSection: {
    padding: 16,
    borderRadius: 12,
  },
  todaysWorkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  todaysWorkoutName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  todaysWorkoutDetails: {
    flexDirection: 'row',
    gap: 8,
  },
  todaysWorkoutDetail: {
    fontSize: 13,
    opacity: 0.7,
  },
  noProgramCard: {
    alignItems: 'center',
    paddingVertical: 32,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  noProgramText: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
  },
  cardTitle: {
    marginBottom: 12,
  },
  workoutName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customWorkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryButton: {
    borderWidth: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
  },
  restDayText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    opacity: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  goalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  goalBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  comingSoon: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  macroItem: {
    flex: 1,
    minWidth: '40%',
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  macroLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  quoteCard: {
    alignItems: 'center',
    marginBottom: 32,
  },
  quoteIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  quoteText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    fontStyle: 'italic',
    opacity: 0.8,
  },
});

