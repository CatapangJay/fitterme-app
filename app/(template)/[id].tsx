import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
// import { TemplateService } from '@/services/template.service';
// import { Template, TemplateExercise } from '@/types/template.types';

// TODO: Remove mock data when TemplateService is implemented
interface TemplateExercise {
  exerciseId: string;
  name: string;
  sets: number;
  minReps: number;
  maxReps: number;
  restSeconds: number;
  notes?: string;
  targetMuscles: string[];
}

interface Template {
  id: string;
  name: string;
  description: string;
  duration: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  targetMuscles: string[];
  exercises: TemplateExercise[];
  isFavorite: boolean;
  createdBy?: string;
  isCustom: boolean;
}

const MOCK_TEMPLATES: Template[] = [
  {
    id: '1',
    name: 'Full Body Reset',
    description: 'Perfect for recovery days or getting back into training. Focus on proper form and mind-muscle connection.',
    duration: 45,
    difficulty: 'Beginner',
    targetMuscles: ['chest', 'back', 'legs', 'shoulders'],
    isFavorite: false,
    isCustom: false,
    exercises: [
      {
        exerciseId: '1',
        name: 'Push-ups',
        sets: 3,
        minReps: 10,
        maxReps: 15,
        restSeconds: 60,
        targetMuscles: ['chest', 'triceps'],
        notes: 'Focus on controlled movement',
      },
      {
        exerciseId: '2',
        name: 'Bodyweight Squats',
        sets: 3,
        minReps: 15,
        maxReps: 20,
        restSeconds: 60,
        targetMuscles: ['quads', 'glutes'],
      },
      {
        exerciseId: '3',
        name: 'Dumbbell Rows',
        sets: 3,
        minReps: 10,
        maxReps: 12,
        restSeconds: 60,
        targetMuscles: ['lats', 'biceps'],
      },
      {
        exerciseId: '4',
        name: 'Dumbbell Shoulder Press',
        sets: 3,
        minReps: 8,
        maxReps: 12,
        restSeconds: 90,
        targetMuscles: ['delts'],
      },
      {
        exerciseId: '5',
        name: 'Plank',
        sets: 3,
        minReps: 30,
        maxReps: 60,
        restSeconds: 60,
        targetMuscles: ['abs'],
        notes: 'Hold for time (seconds)',
      },
    ],
  },
  {
    id: '2',
    name: 'Upper Body Power',
    description: 'Heavy compound movements for upper body strength. Focus on progressive overload and proper bracing.',
    duration: 60,
    difficulty: 'Advanced',
    targetMuscles: ['chest', 'back', 'shoulders', 'arms'],
    isFavorite: true,
    isCustom: false,
    exercises: [
      {
        exerciseId: '6',
        name: 'Barbell Bench Press',
        sets: 4,
        minReps: 5,
        maxReps: 8,
        restSeconds: 180,
        targetMuscles: ['chest', 'triceps', 'delts'],
        notes: 'Heavy weight, controlled descent',
      },
      {
        exerciseId: '7',
        name: 'Barbell Bent-Over Row',
        sets: 4,
        minReps: 6,
        maxReps: 8,
        restSeconds: 180,
        targetMuscles: ['lats', 'rhomboids'],
      },
      {
        exerciseId: '8',
        name: 'Overhead Press',
        sets: 3,
        minReps: 6,
        maxReps: 10,
        restSeconds: 150,
        targetMuscles: ['delts', 'triceps'],
      },
      {
        exerciseId: '9',
        name: 'Weighted Pull-ups',
        sets: 3,
        minReps: 5,
        maxReps: 8,
        restSeconds: 150,
        targetMuscles: ['lats', 'biceps'],
      },
      {
        exerciseId: '10',
        name: 'Dips',
        sets: 3,
        minReps: 8,
        maxReps: 12,
        restSeconds: 120,
        targetMuscles: ['triceps', 'chest'],
      },
      {
        exerciseId: '11',
        name: 'Barbell Curl',
        sets: 3,
        minReps: 8,
        maxReps: 12,
        restSeconds: 90,
        targetMuscles: ['biceps'],
      },
    ],
  },
  {
    id: '3',
    name: 'Arm Blaster',
    description: 'Superset-focused arm workout for maximum pump. Minimal rest between exercises.',
    duration: 45,
    difficulty: 'Intermediate',
    targetMuscles: ['biceps', 'triceps'],
    isFavorite: false,
    isCustom: false,
    exercises: [
      {
        exerciseId: '12',
        name: 'Barbell Curl',
        sets: 4,
        minReps: 8,
        maxReps: 12,
        restSeconds: 60,
        targetMuscles: ['biceps'],
        notes: 'Superset with close-grip bench',
      },
      {
        exerciseId: '13',
        name: 'Close-Grip Bench Press',
        sets: 4,
        minReps: 8,
        maxReps: 12,
        restSeconds: 90,
        targetMuscles: ['triceps'],
      },
      {
        exerciseId: '14',
        name: 'Hammer Curl',
        sets: 3,
        minReps: 10,
        maxReps: 15,
        restSeconds: 60,
        targetMuscles: ['biceps', 'forearms'],
        notes: 'Superset with overhead extension',
      },
      {
        exerciseId: '15',
        name: 'Overhead Tricep Extension',
        sets: 3,
        minReps: 10,
        maxReps: 15,
        restSeconds: 90,
        targetMuscles: ['triceps'],
      },
      {
        exerciseId: '16',
        name: 'Cable Curl',
        sets: 3,
        minReps: 12,
        maxReps: 15,
        restSeconds: 60,
        targetMuscles: ['biceps'],
        notes: 'Superset with tricep pushdown',
      },
      {
        exerciseId: '17',
        name: 'Tricep Pushdown',
        sets: 3,
        minReps: 12,
        maxReps: 15,
        restSeconds: 90,
        targetMuscles: ['triceps'],
      },
      {
        exerciseId: '18',
        name: 'Concentration Curl',
        sets: 2,
        minReps: 12,
        maxReps: 15,
        restSeconds: 60,
        targetMuscles: ['biceps'],
      },
      {
        exerciseId: '19',
        name: 'Skull Crushers',
        sets: 2,
        minReps: 10,
        maxReps: 12,
        restSeconds: 90,
        targetMuscles: ['triceps'],
      },
    ],
  },
  {
    id: '4',
    name: 'Leg Day',
    description: 'Comprehensive lower body workout targeting all major leg muscles.',
    duration: 70,
    difficulty: 'Intermediate',
    targetMuscles: ['quads', 'hamstrings', 'glutes', 'calves'],
    isFavorite: true,
    isCustom: false,
    exercises: [
      {
        exerciseId: '20',
        name: 'Barbell Squat',
        sets: 4,
        minReps: 6,
        maxReps: 10,
        restSeconds: 180,
        targetMuscles: ['quads', 'glutes'],
        notes: 'Go deep, maintain upright torso',
      },
      {
        exerciseId: '21',
        name: 'Romanian Deadlift',
        sets: 4,
        minReps: 8,
        maxReps: 12,
        restSeconds: 150,
        targetMuscles: ['hamstrings', 'glutes'],
      },
      {
        exerciseId: '22',
        name: 'Leg Press',
        sets: 3,
        minReps: 10,
        maxReps: 15,
        restSeconds: 120,
        targetMuscles: ['quads', 'glutes'],
      },
      {
        exerciseId: '23',
        name: 'Leg Curl',
        sets: 3,
        minReps: 10,
        maxReps: 15,
        restSeconds: 90,
        targetMuscles: ['hamstrings'],
      },
      {
        exerciseId: '24',
        name: 'Bulgarian Split Squat',
        sets: 3,
        minReps: 8,
        maxReps: 12,
        restSeconds: 90,
        targetMuscles: ['quads', 'glutes'],
        notes: 'Each leg',
      },
      {
        exerciseId: '25',
        name: 'Seated Calf Raise',
        sets: 4,
        minReps: 12,
        maxReps: 20,
        restSeconds: 60,
        targetMuscles: ['calves'],
      },
      {
        exerciseId: '26',
        name: 'Standing Calf Raise',
        sets: 3,
        minReps: 15,
        maxReps: 20,
        restSeconds: 60,
        targetMuscles: ['calves'],
      },
    ],
  },
];

export default function TemplateDetailScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { id } = useLocalSearchParams<{ id: string }>();

  const [template, setTemplate] = useState<Template | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  const loadTemplateDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      // TODO: Replace with real service call
      // const data = await TemplateService.getById(id);
      
      // Mock data lookup
      const data = MOCK_TEMPLATES.find((t) => t.id === id);
      
      if (data) {
        setTemplate(data);
        setIsFavorite(data.isFavorite);
      }
    } catch (error) {
      console.error('TemplateDetailScreen.loadTemplateDetails error:', error);
      Alert.alert('Error', 'Failed to load template details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTemplateDetails();
  }, [loadTemplateDetails]);

  const handleStartWorkout = () => {
    if (!template) return;

    Alert.alert(
      'Start Workout',
      `Ready to start "${template.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: () => {
            // TODO: Navigate to workout session with template exercises
            // router.push({ pathname: '/workout-session', params: { templateId: template.id } });
            Alert.alert('Coming Soon', 'Workout session will be implemented in Phase 6');
          },
        },
      ]
    );
  };

  const handleToggleFavorite = async () => {
    try {
      // TODO: Call TemplateService.toggleFavorite(id)
      setIsFavorite(!isFavorite);
      // Show success feedback
    } catch (error) {
      console.error('TemplateDetailScreen.handleToggleFavorite error:', error);
      Alert.alert('Error', 'Failed to update favorite status');
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  if (!template) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <IconSymbol name="exclamationmark.triangle" size={48} color={colors.icon} />
        <ThemedText style={{ marginTop: 16, opacity: 0.7 }}>Template not found</ThemedText>
      </View>
    );
  }

  const getDifficultyColor = () => {
    if (template.difficulty === 'Beginner') return '#4CAF50';
    if (template.difficulty === 'Intermediate') return '#FF9800';
    return '#F44336';
  };

  const getTotalSets = () => {
    return template.exercises.reduce((sum, ex) => sum + ex.sets, 0);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        {/* Header */}
        <ThemedView style={styles.header}>
          <View style={styles.headerTop}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={24} color={colors.text} />
            </Pressable>
            <Pressable onPress={handleToggleFavorite} style={styles.favoriteButton}>
              <IconSymbol 
                name={isFavorite ? 'heart.fill' : 'heart'} 
                size={24} 
                color={isFavorite ? '#FF4444' : colors.icon} 
              />
            </Pressable>
          </View>

          <ThemedText type="title" style={styles.title}>
            {template.name}
          </ThemedText>
          <ThemedText style={styles.description}>{template.description}</ThemedText>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <IconSymbol name="clock" size={20} color={colors.icon} />
              <ThemedText style={styles.statValue}>{template.duration} min</ThemedText>
              <ThemedText style={styles.statLabel}>Duration</ThemedText>
            </View>
            <View style={styles.statBox}>
              <IconSymbol name="list.bullet" size={20} color={colors.icon} />
              <ThemedText style={styles.statValue}>{template.exercises.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Exercises</ThemedText>
            </View>
            <View style={styles.statBox}>
              <IconSymbol name="number.square" size={20} color={colors.icon} />
              <ThemedText style={styles.statValue}>{getTotalSets()}</ThemedText>
              <ThemedText style={styles.statLabel}>Total Sets</ThemedText>
            </View>
            <View style={styles.statBox}>
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor() }]}>
                <ThemedText style={styles.difficultyText}>{template.difficulty}</ThemedText>
              </View>
              <ThemedText style={styles.statLabel}>Difficulty</ThemedText>
            </View>
          </View>

          {/* Target Muscles */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Target Muscles
            </ThemedText>
            <View style={styles.musclesChips}>
              {template.targetMuscles.map((muscle, index) => (
                <View 
                  key={index} 
                  style={[styles.muscleChip, { backgroundColor: colors.tint + '20' }]}
                >
                  <ThemedText style={[styles.muscleChipText, { color: colors.tint }]}>
                    {muscle}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        </ThemedView>

        {/* Exercise List */}
        <View style={styles.exercisesSection}>
          <ThemedText type="subtitle" style={styles.exercisesSectionTitle}>
            Exercises ({template.exercises.length})
          </ThemedText>

          {template.exercises.map((exercise, index) => (
            <View 
              key={exercise.exerciseId} 
              style={[styles.exerciseCard, { backgroundColor: colors.cardBackground }]}
            >
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNumber}>
                  <ThemedText style={styles.exerciseNumberText}>{index + 1}</ThemedText>
                </View>
                <ThemedText type="defaultSemiBold" style={styles.exerciseName}>
                  {exercise.name}
                </ThemedText>
              </View>

              <View style={styles.exerciseDetails}>
                <View style={styles.exerciseDetailRow}>
                  <IconSymbol name="repeat" size={16} color={colors.icon} />
                  <ThemedText style={styles.exerciseDetailText}>
                    {exercise.sets} sets × {exercise.minReps}
                    {exercise.maxReps !== exercise.minReps && `-${exercise.maxReps}`} reps
                  </ThemedText>
                </View>
                <View style={styles.exerciseDetailRow}>
                  <IconSymbol name="clock" size={16} color={colors.icon} />
                  <ThemedText style={styles.exerciseDetailText}>
                    {exercise.restSeconds}s rest
                  </ThemedText>
                </View>
              </View>

              {exercise.notes && (
                <View style={[styles.exerciseNotes, { backgroundColor: colors.tint + '10' }]}>
                  <IconSymbol name="info.circle" size={14} color={colors.tint} />
                  <ThemedText style={styles.exerciseNotesText}>{exercise.notes}</ThemedText>
                </View>
              )}

              <View style={styles.exerciseMuscles}>
                {exercise.targetMuscles.map((muscle, idx) => (
                  <ThemedText key={idx} style={styles.exerciseMuscleTag}>
                    {muscle}
                  </ThemedText>
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background }]}>
        <Pressable 
          style={[styles.startButton, { backgroundColor: colors.tint }]}
          onPress={handleStartWorkout}
        >
          <IconSymbol name="play.fill" size={20} color="#fff" />
          <ThemedText style={styles.startButtonText}>Start Workout</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    opacity: 0.7,
    lineHeight: 24,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  musclesChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  muscleChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  exercisesSection: {
    padding: 20,
    paddingTop: 8,
  },
  exercisesSectionTitle: {
    marginBottom: 16,
  },
  exerciseCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
  },
  exerciseName: {
    flex: 1,
    fontSize: 16,
  },
  exerciseDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  exerciseDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exerciseDetailText: {
    fontSize: 13,
    opacity: 0.7,
  },
  exerciseNotes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  exerciseNotesText: {
    flex: 1,
    fontSize: 12,
    opacity: 0.8,
  },
  exerciseMuscles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  exerciseMuscleTag: {
    fontSize: 11,
    opacity: 0.6,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
