/**
 * Exercise and Workout Types
 * Defines the structure for exercises, workout logs, and performance tracking
 */

/**
 * Target muscle groups (from muscles.json)
 */
export type TargetMuscle =
  | 'delts' | 'traps' | 'upper back' | 'lats' | 'pecs'
  | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'obliques'
  | 'glutes' | 'quads' | 'hamstrings' | 'calves' | 'adductors'
  | 'hip flexors' | 'lower back' | 'serratus' | 'levator scapulae';

/**
 * Body part categories (from bodyParts.json)
 */
export type BodyPart =
  | 'shoulders' | 'upper arms' | 'forearms' | 'back' | 'chest'
  | 'waist' | 'upper legs' | 'lower legs' | 'neck' | 'cardio';

/**
 * Equipment types (from equipments.json)
 */
export type ExerciseEquipment =
  | 'barbell' | 'dumbbell' | 'bodyweight' | 'cable' | 'machine'
  | 'kettlebell' | 'resistance band' | 'medicine ball' | 'foam roll'
  | 'ez barbell' | 'smith machine' | 'stability ball' | 'trap bar'
  | 'weighted' | 'assisted' | 'leverage machine' | 'sled machine'
  | 'skierg machine' | 'stationary bike' | 'elliptical machine'
  | 'rope' | 'hammer' | 'tire' | 'upper body ergometer' | 'roller';

/**
 * Exercise instruction step
 */
export interface ExerciseInstruction {
  /** Step number (1-indexed) */
  step: number;
  /** Instruction text */
  text: string;
}

/**
 * Exercise entity from database
 */
export interface Exercise {
  /** Unique exercise identifier (from exercisedb or generated for custom) */
  id: string;
  /** Exercise name */
  name: string;
  /** GIF URL or path (relative to exercisedb folder) */
  gifUrl: string;
  /** Primary target muscles */
  targetMuscles: TargetMuscle[];
  /** Secondary muscles worked */
  secondaryMuscles: TargetMuscle[];
  /** Body part categories */
  bodyParts: BodyPart[];
  /** Required equipment */
  equipments: ExerciseEquipment[];
  /** Step-by-step instructions */
  instructions: ExerciseInstruction[];
  /** Whether this is a user-created custom exercise */
  isCustom: boolean;
  /** User ID if custom exercise (nullable for seeded exercises) */
  userId?: string;
  /** Creation timestamp */
  createdAt: Date;
}

/**
 * Exercise filters for querying
 */
export interface ExerciseFilters {
  /** Filter by target muscles */
  targetMuscles?: TargetMuscle[];
  /** Filter by body parts */
  bodyParts?: BodyPart[];
  /** Filter by equipment */
  equipments?: ExerciseEquipment[];
  /** Search by name */
  searchQuery?: string;
  /** Show only user's custom exercises */
  customOnly?: boolean;
}

/**
 * Rate of Perceived Exertion (1-10 scale)
 */
export type RPE = 6 | 6.5 | 7 | 7.5 | 8 | 8.5 | 9 | 9.5 | 10;

/**
 * Set type classification
 */
export type SetType = 'normal' | 'warmup' | 'drop' | 'failure';

/**
 * Single set within a workout
 */
export interface WorkoutSet {
  /** Unique set identifier */
  id: string;
  /** Parent workout log ID */
  workoutLogId: string;
  /** Exercise ID */
  exerciseId: string;
  /** Set number within the exercise (1-indexed) */
  setNumber: number;
  /** Weight used in kilograms */
  weightKg: number;
  /** Number of repetitions completed */
  reps: number;
  /** Rate of Perceived Exertion (6-10 scale) */
  rpe: RPE;
  /** Type of set */
  setType?: SetType;
  /** Set completion timestamp */
  completedAt: Date | null;
  /** Whether this set beat the previous performance */
  beatPrevious: number;
}

/**
 * Exercise performance history (for progressive overload display)
 */
export interface SetHistory {
  /** Exercise ID */
  exerciseId: string;
  /** Last workout date */
  lastWorkoutDate: Date;
  /** Best set from last workout */
  bestSet: {
    weightKg: number;
    reps: number;
    rpe: RPE;
  };
  /** Total volume from last workout (sum of weight × reps) */
  totalVolume: number;
}

/**
 * Workout log entry
 */
export interface WorkoutLog {
  /** Unique workout log identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Workout name/title */
  name: string;
  /** Associated program ID (if from a program) */
  programId?: string;
  /** Associated template ID (if from a template) */
  templateId?: string;
  /** Week number (if from a program) */
  weekNumber?: number;
  /** Day number within week (if from a program) */
  dayNumber?: number;
  /** All sets performed in this workout */
  sets: WorkoutSet[];
  /** Workout start timestamp */
  startedAt: Date;
  /** Workout completion timestamp */
  completedAt?: Date;
  /** Total workout duration in minutes */
  durationMinutes?: number;
  /** Total volume (sum of all weight × reps) in kg */
  totalVolumeKg?: number;
  /** Notes or comments */
  notes?: string;
}

/**
 * Exercise substitution suggestion
 */
export interface ExerciseSubstitution {
  /** Original exercise */
  originalExercise: Exercise;
  /** Alternative exercises with same target muscles */
  alternatives: Exercise[];
}

/**
 * Workout statistics
 */
export interface WorkoutStats {
  /** Total workouts completed */
  totalWorkouts: number;
  /** Current workout streak (consecutive days) */
  currentStreak: number;
  /** Longest workout streak */
  longestStreak: number;
  /** Workouts this week */
  workoutsThisWeek: number;
  /** Total volume lifted all-time (kg) */
  totalVolumeLifted: number;
  /** Average workout duration (minutes) */
  averageDuration: number;
}

/**
 * Personal record
 */
export interface PersonalRecord {
  /** Exercise ID */
  exerciseId: string;
  /** Exercise name */
  exerciseName: string;
  /** Max weight lifted (1RM or best set) */
  maxWeightKg: number;
  /** Max reps at a given weight */
  maxReps: number;
  /** Max volume in single session */
  maxVolume: number;
  /** Date of record */
  recordDate: Date;
}
