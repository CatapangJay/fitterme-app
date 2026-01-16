/**
 * Program Detail Screen
 * Displays full program overview with week-by-week breakdown
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ProgramService } from '@/services/program.service';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    View
} from 'react-native';

/**
 * Program Detail Screen Component
 * Shows complete program information with weekly breakdown
 */
export default function ProgramDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { user } = useUser();

  const [isLoading, setIsLoading] = useState(true);
  const [program, setProgram] = useState<any>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([1]));

  /**
   * Load program details from database
   */
  const loadProgramDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // TODO: Load from ProgramService
      // const programData = await ProgramService.getById(id);
      // setProgram(programData);
      
      // Mock data for now
      setProgram({
        id: id,
        name: id === '1' ? 'Chest Hypertrophy Program' : id === '2' ? 'Glute Focus Program' : 'Strength Training 101',
        description: id === '1' 
          ? 'An 8-week progressive overload program designed to maximize chest development through strategic volume manipulation, intensity variation, and exercise selection.'
          : id === '2'
          ? 'A 6-week lower body focused program emphasizing glute hypertrophy through hip-dominant movements, progressive overload, and targeted isolation work.'
          : 'A beginner-friendly 4-week program teaching fundamental compound movements with perfect technique and gradual strength progression.',
        duration: id === '1' ? '8 weeks' : id === '2' ? '6 weeks' : '4 weeks',
        difficulty: id === '1' ? 'Intermediate' : id === '2' ? 'Beginner-Intermediate' : 'Beginner',
        focusArea: id === '1' ? 'Chest & Upper Body' : id === '2' ? 'Glutes & Lower Body' : 'Full Body Strength',
        workoutsPerWeek: id === '1' ? 4 : id === '2' ? 4 : 3,
        targetMuscles: id === '1' ? ['Chest', 'Shoulders', 'Triceps'] : id === '2' ? ['Glutes', 'Hamstrings', 'Quads'] : ['Full Body'],
        equipmentNeeded: id === '1' 
          ? ['Barbell', 'Dumbbells', 'Cable Machine', 'Bench']
          : id === '2'
          ? ['Barbell', 'Dumbbells', 'Resistance Bands', 'Hip Thrust Pad']
          : ['Barbell', 'Squat Rack', 'Bench'],
        weeks: Array.from({ length: parseInt(id === '1' ? '8' : id === '2' ? '6' : '4') }, (_, weekIndex) => ({
          weekNumber: weekIndex + 1,
          focus: weekIndex < 2 ? 'Foundation' : weekIndex < 4 ? 'Volume' : weekIndex < 6 ? 'Intensity' : 'Peak',
          workouts: [
            {
              day: 1,
              name: id === '1' ? 'Chest & Triceps' : id === '2' ? 'Glutes & Hamstrings' : 'Full Body A',
              exercises: [
                { name: id === '1' ? 'Barbell Bench Press' : id === '2' ? 'Barbell Hip Thrust' : 'Barbell Squat', sets: 4, reps: '8-10', rest: '3 min' },
                { name: id === '1' ? 'Incline Dumbbell Press' : id === '2' ? 'Bulgarian Split Squat' : 'Barbell Bench Press', sets: 3, reps: '10-12', rest: '2 min' },
                { name: id === '1' ? 'Cable Flyes' : id === '2' ? 'Romanian Deadlift' : 'Barbell Row', sets: 3, reps: '12-15', rest: '90 sec' },
                { name: id === '1' ? 'Tricep Pushdowns' : id === '2' ? 'Glute Kickbacks' : 'Overhead Press', sets: 3, reps: '12-15', rest: '90 sec' },
              ],
            },
            {
              day: 2,
              name: id === '1' ? 'Back & Biceps' : id === '2' ? 'Quads & Glutes' : 'Full Body B',
              exercises: [
                { name: id === '1' ? 'Pull-Ups' : id === '2' ? 'Back Squat' : 'Deadlift', sets: 4, reps: '8-10', rest: '3 min' },
                { name: id === '1' ? 'Barbell Rows' : id === '2' ? 'Leg Press' : 'Incline Bench Press', sets: 3, reps: '10-12', rest: '2 min' },
                { name: id === '1' ? 'Bicep Curls' : id === '2' ? 'Walking Lunges' : 'Pull-Ups', sets: 3, reps: '12-15', rest: '90 sec' },
              ],
            },
            {
              day: 3,
              name: id === '1' ? 'Shoulders' : id === '2' ? 'Upper Body' : 'Full Body C',
              exercises: [
                { name: id === '1' ? 'Overhead Press' : id === '2' ? 'Bench Press' : 'Front Squat', sets: 4, reps: '8-10', rest: '3 min' },
                { name: id === '1' ? 'Lateral Raises' : id === '2' ? 'Dumbbell Rows' : 'Dumbbell Press', sets: 3, reps: '12-15', rest: '90 sec' },
              ],
            },
            ...(id !== '3' ? [{
              day: 4,
              name: id === '1' ? 'Chest & Arms' : 'Glutes & Accessories',
              exercises: [
                { name: id === '1' ? 'Incline Bench Press' : 'Hip Thrust', sets: 4, reps: '10-12', rest: '2 min' },
                { name: id === '1' ? 'Dips' : 'Leg Curls', sets: 3, reps: '10-12', rest: '2 min' },
              ],
            }] : []),
          ],
        })),
      });

      setIsLoading(false);
    } catch (error) {
      console.error('ProgramDetailScreen.loadProgramDetails error:', error);
      Alert.alert('Error', 'Failed to load program details');
      setIsLoading(false);
    }
  }, [id]);

  /**
   * Load program on mount
   */
  useEffect(() => {
    loadProgramDetails();
  }, [loadProgramDetails]);

  const toggleWeek = (weekNumber: number) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(weekNumber)) {
      newExpanded.delete(weekNumber);
    } else {
      newExpanded.add(weekNumber);
    }
    setExpandedWeeks(newExpanded);
  };

  const handleStartProgram = () => {
    if (!user) {
      Alert.alert(
        'Onboarding Required',
        'Please complete the setup process to start using programs.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Start Setup',
            style: 'default',
            onPress: () => {
              router.push('/(onboarding)/welcome');
            },
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Start Program',
      `Are you sure you want to start "${program.name}"? This will replace your current active program.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          style: 'default',
          onPress: async () => {
            try {
              await ProgramService.startProgram(user.id, id);
              Alert.alert('Success', 'Program activated! Check your home screen for today\'s workout.');
              router.back();
            } catch (error) {
              console.error('Start program error:', error);
              Alert.alert('Error', 'Failed to activate program');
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
          <ThemedText style={{ marginTop: 16, opacity: 0.7 }}>Loading program...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (!program) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <IconSymbol name="exclamationmark.triangle" size={64} color={colors.tabIconDefault} />
          <ThemedText type="subtitle" style={{ marginTop: 16, marginBottom: 8 }}>
            Program Not Found
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const getDifficultyColor = () => {
    if (program.difficulty.includes('Beginner')) return '#4CAF50';
    if (program.difficulty.includes('Intermediate')) return '#FF9800';
    return '#F44336';
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header Card */}
      <ThemedView style={[styles.headerCard, { backgroundColor: colors.cardBackground }]}>
        <View style={styles.titleRow}>
          <ThemedText type="title" style={{ flex: 1 }}>{program.name}</ThemedText>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor() }]}>
            <ThemedText style={styles.difficultyText}>{program.difficulty}</ThemedText>
          </View>
        </View>
        <ThemedText style={[styles.description, { color: colors.tabIconDefault }]}>
          {program.description}
        </ThemedText>

        {/* Program Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <IconSymbol name="calendar" size={24} color={colors.tint} />
            <ThemedText style={styles.statValue}>{program.duration}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Duration</ThemedText>
          </View>
          <View style={styles.statItem}>
            <IconSymbol name="figure.run" size={24} color={colors.tint} />
            <ThemedText style={styles.statValue}>{program.workoutsPerWeek}x</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Per Week</ThemedText>
          </View>
          <View style={styles.statItem}>
            <IconSymbol name="flame.fill" size={24} color={colors.tint} />
            <ThemedText style={styles.statValue}>{program.focusArea}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Focus</ThemedText>
          </View>
        </View>
      </ThemedView>

      {/* Target Muscles */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Target Muscles</ThemedText>
        <View style={styles.chipsContainer}>
          {program.targetMuscles.map((muscle: string, index: number) => (
            <View key={index} style={[styles.chip, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.chipText}>{muscle}</ThemedText>
            </View>
          ))}
        </View>
      </View>

      {/* Equipment Needed */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Equipment Needed</ThemedText>
        <View style={styles.equipmentGrid}>
          {program.equipmentNeeded.map((equipment: string, index: number) => (
            <View key={index} style={[styles.equipmentCard, { backgroundColor: colors.cardBackground }]}>
              <IconSymbol name="dumbbell.fill" size={20} color={colors.icon} />
              <ThemedText style={styles.equipmentText}>{equipment}</ThemedText>
            </View>
          ))}
        </View>
      </View>

      {/* Weekly Breakdown */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Weekly Breakdown</ThemedText>
        
        {program.weeks.map((week: any) => (
          <Pressable
            key={week.weekNumber}
            style={[styles.weekCard, { backgroundColor: colors.cardBackground }]}
            onPress={() => toggleWeek(week.weekNumber)}
          >
            {/* Week Header */}
            <View style={styles.weekHeader}>
              <View style={styles.weekHeaderLeft}>
                <ThemedText type="defaultSemiBold">Week {week.weekNumber}</ThemedText>
                <ThemedText style={[styles.weekFocus, { color: colors.tint }]}>
                  {week.focus}
                </ThemedText>
              </View>
              <IconSymbol 
                name={expandedWeeks.has(week.weekNumber) ? 'chevron.up' : 'chevron.down'} 
                size={24} 
                color={colors.icon} 
              />
            </View>

            {/* Week Content (Collapsible) */}
            {expandedWeeks.has(week.weekNumber) && (
              <View style={styles.weekContent}>
                {week.workouts.map((workout: any) => (
                  <View key={workout.day} style={styles.workoutDay}>
                    <View style={styles.dayHeader}>
                      <View style={[styles.dayBadge, { backgroundColor: colors.tint }]}>
                        <ThemedText style={styles.dayBadgeText}>Day {workout.day}</ThemedText>
                      </View>
                      <ThemedText style={styles.workoutName}>{workout.name}</ThemedText>
                    </View>
                    
                    {/* Exercise List */}
                    {workout.exercises.map((exercise: any, exIndex: number) => (
                      <View key={exIndex} style={styles.exerciseRow}>
                        <View style={styles.exerciseNumber}>
                          <ThemedText style={styles.exerciseNumberText}>{exIndex + 1}</ThemedText>
                        </View>
                        <View style={styles.exerciseDetails}>
                          <ThemedText style={styles.exerciseName}>{exercise.name}</ThemedText>
                          <ThemedText style={[styles.exerciseSpec, { color: colors.tabIconDefault }]}>
                            {exercise.sets} sets × {exercise.reps} reps • {exercise.rest} rest
                          </ThemedText>
                        </View>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            )}
          </Pressable>
        ))}
      </View>

      {/* Start Program Button */}
      <Pressable 
        style={[styles.startProgramButton, { backgroundColor: colors.tint }]}
        onPress={handleStartProgram}
      >
        <IconSymbol name="play.fill" size={24} color="#fff" />
        <ThemedText style={styles.startProgramText}>Start This Program</ThemedText>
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  equipmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  equipmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  equipmentText: {
    fontSize: 14,
  },
  weekCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekHeaderLeft: {
    flex: 1,
    gap: 4,
  },
  weekFocus: {
    fontSize: 13,
    fontWeight: '600',
  },
  weekContent: {
    marginTop: 16,
    gap: 16,
  },
  workoutDay: {
    gap: 12,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  dayBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  workoutName: {
    fontSize: 15,
    fontWeight: '600',
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingLeft: 8,
  },
  exerciseNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseNumberText: {
    fontSize: 13,
    fontWeight: '600',
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  exerciseSpec: {
    fontSize: 12,
  },
  startProgramButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startProgramText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
