/**
 * Workout Session Screen
 * Active workout tracking with exercise progression and set logging
 */

import { ExercisePicker } from '@/components/exercise/exercise-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import ExerciseCard from '@/components/workout/exerciseinfo-card';
import { WorkoutNumpad } from '@/components/workout/workout-numpad';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ExerciseService } from '@/services/exercise.service';
import { WorkoutHistoryService } from '@/services/workout-history.service';
import { WorkoutLogService } from '@/services/workout-log.service';
import { Exercise, RPE, SetHistory, WorkoutSet } from '@/types/exercise.types';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

/**
 * Exercise in workout session with set tracking
 */
interface WorkoutExercise {
  exercise: Exercise;
  targetSets: number;
  targetReps: number;
  completedSets: WorkoutSet[];
}

export default function WorkoutSessionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useUser();
  const params = useLocalSearchParams<{
    workoutName?: string;
    exerciseIds?: string; // Comma-separated IDs
    programId?: string;
    templateId?: string;
  }>();

  const [workoutLogId, setWorkoutLogId] = useState<string | null>(null);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetNumber, setCurrentSetNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [lastPerformance, setLastPerformance] = useState<SetHistory | null>(null);

  // Set input state
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [rpe, setRpe] = useState<RPE>(7);
  const [isRestTimerActive, setIsRestTimerActive] = useState(false);
  const [restTimeRemaining, setRestTimeRemaining] = useState(0);
  const [showExercisePicker, setShowExercisePicker] = useState(false);

  // Workout timer state
  const [workoutStartTime, setWorkoutStartTime] = useState<number>(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);

  // NumPad state
  const [showNumPad, setShowNumPad] = useState(false);
  const [numPadType, setNumPadType] = useState<'weight' | 'reps'>('weight');
  const [currentSetId, setCurrentSetId] = useState<string>('');
  const [numPadInitialValue, setNumPadInitialValue] = useState<string>('');

  // Set type selection state
  const [showSetTypeModal, setShowSetTypeModal] = useState(false);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);

  /**
   * Initialize workout: Create workout log and load exercises
   */
  const initializeWorkout = useCallback(async () => {
    try {
      setIsLoading(true);

      // Parse exercise IDs from params (can be empty for custom workouts)
      const exerciseIds = params.exerciseIds?.split(',').filter(id => id.length > 0) || [];

      // Load exercises from database if provided
      const loadedExercises: WorkoutExercise[] = [];
      for (const id of exerciseIds) {
        const exercise = await ExerciseService.getById(id);
        if (exercise) {
          loadedExercises.push({
            exercise,
            targetSets: 3, // TODO: Get from program/template
            targetReps: 10, // TODO: Get from program/template
            completedSets: [],
          });
        }
      }

      setExercises(loadedExercises);

      // Start workout log
      if (!user) {
        Alert.alert('Error', 'User not found. Please complete onboarding.');
        router.back();
        return;
      }

      const workoutName = params.workoutName || 'Custom Workout';
      const log = await WorkoutLogService.startWorkout(
        user.id,
        workoutName,
        params.programId,
        params.templateId
      );
      setWorkoutLogId(log.id);

      setIsLoading(false);
    } catch (error) {
      console.error('initializeWorkout error:', error);
      Alert.alert('Error', 'Failed to start workout');
      setIsLoading(false);
    }
  }, [params.exerciseIds, params.workoutName, params.programId, params.templateId, user]);

  /**
   * Load last performance for current exercise
   */
  const loadLastPerformance = useCallback(async () => {
    try {
      const currentExercise = exercises[currentExerciseIndex];
      if (!currentExercise) return;

      if (!user) return;

      const history = await WorkoutHistoryService.getLastPerformance(
        user.id,
        currentExercise.exercise.id
      );

      setLastPerformance(history);

      // Pre-fill with last performance if available
      if (history) {
        setWeight(history.bestSet.weightKg.toString());
        setReps(history.bestSet.reps.toString());
        setRpe(history.bestSet.rpe);
      }
    } catch (error) {
      console.error('loadLastPerformance error:', error);
    }
  }, [currentExerciseIndex, exercises, user]);

  /**
   * Initialize workout session
   */
  useEffect(() => {
    initializeWorkout();
  }, [initializeWorkout]);

  /**
   * Load exercise history when current exercise changes
   */
  useEffect(() => {
    if (exercises.length > 0 && currentExerciseIndex < exercises.length) {
      loadLastPerformance();
    }
  }, [loadLastPerformance, currentExerciseIndex, exercises]);

  /**
   * Workout timer - updates every second
   */
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - workoutStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [workoutStartTime]);

  /**
   * Rest timer countdown
   */
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRestTimerActive && restTimeRemaining > 0) {
      interval = setInterval(() => {
        setRestTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRestTimerActive(false);
            // TODO: Play sound or haptic feedback
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRestTimerActive, restTimeRemaining]);

  /**
   * Handle weight input press
   */
  const handleWeightPress = (setId: string, currentValue: string) => {
    setCurrentSetId(setId);
    setNumPadInitialValue(currentValue);
    setNumPadType('weight');
    setShowNumPad(true);
  };

  /**
   * Handle reps input press
   */
  const handleRepsPress = (setId: string, currentValue: string) => {
    setCurrentSetId(setId);
    setNumPadInitialValue(currentValue);
    setNumPadType('reps');
    setShowNumPad(true);
  };

  /**
   * Handle numpad submit
   */
  const handleNumPadSubmit = (value: string, rpe?: RPE) => {
    if (numPadType === 'weight') {
      handleSetChange(currentSetId, 'weightKg', value);
    } else {
      handleSetChange(currentSetId, 'reps', value);
      // Update RPE if provided
      if (rpe !== undefined) {
        const updatedExercises = [...exercises];
        const currentEx = updatedExercises[currentExerciseIndex];
        const set = currentEx.completedSets.find(s => s.id === currentSetId);
        if (set) {
          set.rpe = rpe;
          setExercises(updatedExercises);
        }
      }
    }
    setShowNumPad(false);
  };

  /**
   * Handle set type selection
   */
  const handleSetTypeSelect = (setId: string) => {
    setSelectedSetId(setId);
    setShowSetTypeModal(true);
  };

  /**
   * Update set type
   */
  const handleSetTypeUpdate = (setType: 'normal' | 'warmup' | 'drop' | 'failure') => {
    if (!selectedSetId) return;
    
    const updatedExercises = [...exercises];
    const currentEx = updatedExercises[currentExerciseIndex];
    let set = currentEx.completedSets.find(s => s.id === selectedSetId);
    
    if (!set) {
      // Create new set if it doesn't exist
      const setNumber = parseInt(selectedSetId.replace('placeholder-', ''));
      set = {
        id: selectedSetId,
        workoutLogId: workoutLogId || '',
        exerciseId: currentEx.exercise.id,
        setNumber,
        weightKg: 0,
        reps: 0,
        rpe: 7,
        completedAt: null,
        beatPrevious: 0,
        setType,
      };
      currentEx.completedSets.push(set);
    } else {
      set.setType = setType;
    }
    
    setExercises(updatedExercises);
    setShowSetTypeModal(false);
    setSelectedSetId(null);
  };

  /**
   * Handle set data changes (weight/reps)
   */
  const handleSetChange = (setId: string, field: 'weightKg' | 'reps', value: string) => {
    const updatedExercises = [...exercises];
    const currentEx = updatedExercises[currentExerciseIndex];
    
    // Find or create the set
    let set = currentEx.completedSets.find(s => s.id === setId);
    
    if (!set) {
      // Create new set if it doesn't exist
      const setNumber = parseInt(setId.replace('placeholder-', ''));
      set = {
        id: setId,
        workoutLogId: workoutLogId || '',
        exerciseId: currentEx.exercise.id,
        setNumber,
        weightKg: 0,
        reps: 0,
        rpe: 7,
        completedAt: null,
        beatPrevious: 0,
      };
      currentEx.completedSets.push(set);
    }
    
    // Update the field
    if (field === 'weightKg') {
      set.weightKg = parseFloat(value) || 0;
    } else {
      set.reps = parseInt(value) || 0;
    }
    
    setExercises(updatedExercises);
  };

  /**
   * Handle set completion
   */
  const handleSetComplete = async (setId: string) => {
    try {
      if (!workoutLogId) return;
      
      const currentEx = exercises[currentExerciseIndex];
      let set = currentEx.completedSets.find(s => s.id === setId);
      
      if (!set) {
        Alert.alert('Error', 'Please enter weight and reps first');
        return;
      }
      
      if (set.weightKg <= 0 || set.reps <= 0) {
        Alert.alert('Invalid Input', 'Please enter valid weight and reps');
        return;
      }
      
      // Log set to database
      const loggedSet = await WorkoutLogService.logSet(
        workoutLogId,
        currentEx.exercise.id,
        set.setNumber,
        set.weightKg,
        set.reps,
        set.rpe
      );
      
      // Update local state with completed set
      const updatedExercises = [...exercises];
      const setIndex = updatedExercises[currentExerciseIndex].completedSets.findIndex(s => s.id === setId);
      if (setIndex !== -1) {
        updatedExercises[currentExerciseIndex].completedSets[setIndex] = loggedSet;
      }
      setExercises(updatedExercises);
      
      // Start rest timer
      setRestTimeRemaining(90);
      setIsRestTimerActive(true);
    } catch (error) {
      console.error('handleSetComplete error:', error);
      Alert.alert('Error', 'Failed to log set');
    }
  };

  /**
   * Add a new set to current exercise
   */
  const handleAddSet = () => {
    const updatedExercises = [...exercises];
    updatedExercises[currentExerciseIndex].targetSets += 1;
    setExercises(updatedExercises);
  };

  /**
   * Handle RPE selection for a set
   */
  const handleRpeSelect = (setId: string) => {
    setSelectedSetId(setId);
    setShowRpeModal(true);
  };

  /**
   * Update RPE for a set
   */
  const handleRpeUpdate = (rpeValue: RPE) => {
    if (!selectedSetId) return;
    
    const updatedExercises = [...exercises];
    const currentEx = updatedExercises[currentExerciseIndex];
    const set = currentEx.completedSets.find(s => s.id === selectedSetId);
    
    if (set) {
      set.rpe = rpeValue;
      setExercises(updatedExercises);
    }
    
    setShowRpeModal(false);
    setSelectedSetId(null);
  };

  /**
   * Log a completed set
   */
  const handleLogSet = async (setNumber?: number) => {
    try {
      if (!workoutLogId) return;
      if (!weight || !reps) {
        Alert.alert('Invalid Input', 'Please enter weight and reps');
        return;
      }

      const weightKg = parseFloat(weight);
      const repsNum = parseInt(reps);

      if (isNaN(weightKg) || isNaN(repsNum) || weightKg <= 0 || repsNum <= 0) {
        Alert.alert('Invalid Input', 'Please enter valid numbers');
        return;
      }

      // Use the passed setNumber or default to currentSetNumber
      const setToLog = setNumber || currentSetNumber;

      // Log set to database
      const set = await WorkoutLogService.logSet(
        workoutLogId,
        exercises[currentExerciseIndex].exercise.id,
        setToLog,
        weightKg,
        repsNum,
        rpe
      );

      // Update local state
      const updatedExercises = [...exercises];
      updatedExercises[currentExerciseIndex].completedSets.push(set);
      setExercises(updatedExercises);

      // Start rest timer (default 90 seconds for now)
      setRestTimeRemaining(90);
      setIsRestTimerActive(true);

      // Move to next set
      const targetSets = exercises[currentExerciseIndex].targetSets;
      if (setToLog < targetSets) {
        setCurrentSetNumber(setToLog + 1);
        // Clear inputs for next set
        setWeight('');
        setReps('');
      } else {
        // Move to next exercise
        handleNextExercise();
      }
    } catch (error) {
      console.error('handleLogSet error:', error);
      Alert.alert('Error', 'Failed to log set');
    }
  };

  /**
   * Move to next exercise
   */
  const handleNextExercise = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setCurrentSetNumber(1);
      setWeight('');
      setReps('');
      setLastPerformance(null);
    } else {
      // All exercises complete
      handleFinishWorkout();
    }
  };

  /**
   * Skip current exercise
   */
  const handleSkipExercise = () => {
    Alert.alert(
      'Skip Exercise',
      'Are you sure you want to skip this exercise?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: handleNextExercise,
        },
      ]
    );
  };

  /**
   * Finish workout
   */
  const handleFinishWorkout = async () => {
    try {
      if (!workoutLogId) return;

      Alert.alert(
        'Finish Workout',
        'Great job! Complete your workout?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Finish',
            onPress: async () => {
              await WorkoutLogService.completeWorkout(workoutLogId);
              Alert.alert('Success', 'Workout completed!', [
                { text: 'OK', onPress: () => router.push('/(tabs)') },
              ]);
            },
          },
        ]
      );
    } catch (error) {
      console.error('handleFinishWorkout error:', error);
      Alert.alert('Error', 'Failed to complete workout');
    }
  };

  /**
   * Add new exercise to workout
   */
  const handleAddExercise = (exercise: Exercise) => {
    const newExercise: WorkoutExercise = {
      exercise,
      targetSets: 3,
      targetReps: 10,
      completedSets: [],
    };
    setExercises([...exercises, newExercise]);
    setShowExercisePicker(false);
  };

  /**
   * Format elapsed time to HH:MM:SS
   */
  const formatElapsedTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color={colors.tint} />
        <ThemedText style={styles.loadingText}>Loading workout...</ThemedText>
      </ThemedView>
    );
  }

  if (exercises.length === 0) {
    return (
      <ThemedView style={styles.container}>
        {/* Workout Timer - Top Left */}
        <View style={[styles.timerContainer, { backgroundColor: colors.cardBackground }]}>
          <IconSymbol name="timer" size={16} color={colors.tint} />
          <ThemedText type="defaultSemiBold" style={[styles.timerText, { color: colors.tint, marginLeft: 6 }]}>
            {formatElapsedTime(elapsedTime)}
          </ThemedText>
        </View>

        <View style={styles.emptyStateContainer}>
          <IconSymbol name="dumbbell" size={64} color={colors.tabIconDefault} />
          <ThemedText type="title" style={{ marginTop: 16, marginBottom: 8 }}>
            No Exercises Yet
          </ThemedText>
          <ThemedText style={{ color: colors.tabIconDefault, textAlign: 'center', marginBottom: 24 }}>
            Add exercises to start your custom workout
          </ThemedText>
          <TouchableOpacity
            style={[styles.addExerciseButton, { backgroundColor: colors.tint }]}
            onPress={() => {
              console.log('[WorkoutSession] Add Exercise button pressed');
              console.log('[WorkoutSession] Current showExercisePicker value:', showExercisePicker);
              console.log('[WorkoutSession] userId:', user?.id);
              setShowExercisePicker(true);
              console.log('[WorkoutSession] showExercisePicker set to true');
            }}
          >
            <IconSymbol name="plus.circle.fill" size={24} color="#fff" />
            <Text style={[styles.addExerciseButtonText, { marginLeft: 8 }]}>Add Exercise</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: colors.tabIconDefault }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.cancelButtonText, { color: colors.tabIconDefault }]}>Cancel Workout</Text>
          </TouchableOpacity>
        </View>

        {/* Exercise Picker Modal */}
        <ExercisePicker
          visible={showExercisePicker}
          onClose={() => {
            console.log('[WorkoutSession] Closing exercise picker');
            setShowExercisePicker(false);
          }}
          onSelect={handleAddExercise}
          userId={user?.id}
        />
      </ThemedView>
    );
  }

  const currentExercise = exercises[currentExerciseIndex];
  const progress = `${currentExerciseIndex + 1} / ${exercises.length}`;
  const setProgress = `Set ${currentSetNumber} of ${currentExercise.targetSets}`;
  const completedSets = currentExercise.completedSets;
  const volumeThisExercise = completedSets.reduce((sum, set) => sum + set.weightKg * set.reps, 0);

  // Generate all sets (completed + placeholder sets for remaining)
  const allSets: WorkoutSet[] = [];
  for (let i = 1; i <= currentExercise.targetSets; i++) {
    const completedSet = completedSets.find(s => s.setNumber === i);
    if (completedSet) {
      allSets.push(completedSet);
    } else {
      // Create placeholder set
      allSets.push({
        id: `placeholder-${i}`,
        workoutLogId: workoutLogId || '',
        exerciseId: currentExercise.exercise.id,
        setNumber: i,
        weightKg: 0,
        reps: 0,
        rpe: 7,
        completedAt: null,
        beatPrevious: 0,
      });
    }
  }

  return (
    <ThemedView style={styles.container}>
      {/* Workout Timer - Top Left */}
      <View style={[styles.timerContainer, { backgroundColor: colors.cardBackground }]}>
        <IconSymbol name="timer" size={16} color={colors.tint} />
        <ThemedText type="defaultSemiBold" style={[styles.timerText, { color: colors.tint, marginLeft: 6 }]}>
          {formatElapsedTime(elapsedTime)}
        </ThemedText>
      </View>

      <ExerciseCard
        exercise={currentExercise.exercise}
        sets={allSets}
        previousBest={lastPerformance?.bestSet}
        totalVolume={volumeThisExercise}
        onSetChange={handleSetChange}
        onSetComplete={handleSetComplete}
        onAddSet={handleAddSet}
        onSetTypeSelect={handleSetTypeSelect}
        onWeightPress={handleWeightPress}
        onRepsPress={handleRepsPress}
      />

      {/* Exercise Picker Modal */}
      <ExercisePicker
        visible={showExercisePicker}
        onClose={() => {
          console.log('[WorkoutSession] Closing exercise picker');
          setShowExercisePicker(false);
        }}
        onSelect={handleAddExercise}
        userId={user?.id}
      />

      {/* Workout Numpad */}
      <WorkoutNumpad
        visible={showNumPad}
        onClose={() => setShowNumPad(false)}
        onSubmit={handleNumPadSubmit}
        initialValue={numPadInitialValue}
        type={numPadType}
        title={numPadType === 'weight' ? 'Weight (kg)' : 'Reps'}
      />

      {/* Set Type Modal */}
      {showSetTypeModal && (
        <View style={styles.modalOverlay}>
          <View style={[styles.setTypeModal, { backgroundColor: colors.background }]}>
            <ThemedText type="title" style={{ marginBottom: 16, textAlign: 'center' }}>
              Set Type
            </ThemedText>
            <View style={styles.setTypeGrid}>
              <TouchableOpacity
                style={[styles.setTypeButton, { backgroundColor: colors.tint }]}
                onPress={() => handleSetTypeUpdate('normal')}
              >
                <ThemedText style={[styles.buttonText, { fontSize: 16, fontWeight: 'bold' }]}>Normal</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.setTypeButton, { backgroundColor: '#FFA500' }]}
                onPress={() => handleSetTypeUpdate('warmup')}
              >
                <ThemedText style={[styles.buttonText, { fontSize: 16, fontWeight: 'bold' }]}>Warmup</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.setTypeButton, { backgroundColor: '#FF6B6B' }]}
                onPress={() => handleSetTypeUpdate('drop')}
              >
                <ThemedText style={[styles.buttonText, { fontSize: 16, fontWeight: 'bold' }]}>Drop Set</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.setTypeButton, { backgroundColor: '#9B59B6' }]}
                onPress={() => handleSetTypeUpdate('failure')}
              >
                <ThemedText style={[styles.buttonText, { fontSize: 16, fontWeight: 'bold' }]}>To Failure</ThemedText>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.tabIconDefault, marginTop: 16 }]}
              onPress={() => setShowSetTypeModal(false)}
            >
              <Text style={[styles.cancelButtonText, { color: colors.tabIconDefault }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timerContainer: {
    position: 'absolute',
    top: 56,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    padding: 16,
    paddingTop: 60,
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
  },
  addExerciseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressHeader: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  muscleChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  lastPerformance: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  input: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  inputText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  quickButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  rpeContainer: {
    marginTop: 8,
  },
  rpeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  restTimerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 32,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  setTypeModal: {
    width: '80%',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  setTypeGrid: {
    marginTop: 8,
  },
  setTypeButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
});
