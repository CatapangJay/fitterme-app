/**
 * Program and Workout Template Types
 * Defines the structure for workout programs, templates, and training plans
 */

import type { Exercise, ExerciseEquipment, TargetMuscle } from './exercise.types';

/**
 * Program difficulty level
 */
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/**
 * Workout split types
 */
export type WorkoutSplit =
  | 'fullBody'           // Full body workouts
  | 'upperLower'         // Upper/Lower split
  | 'pushPullLegs'       // Push/Pull/Legs split
  | 'bodyPart';          // Traditional body part split (chest, back, etc.)

/**
 * Single exercise within a workout day
 */
export interface ProgramExercise {
  /** Exercise ID reference */
  exerciseId: string;
  /** Exercise entity (populated) */
  exercise?: Exercise;
  /** Order within the workout (1-indexed) */
  order: number;
  /** Number of sets */
  sets: number;
  /** Target reps (can be range like "8-12") */
  reps: string;
  /** Rest period in seconds */
  restSeconds: number;
  /** Tempo notation (e.g., "3-0-1-0" for eccentric-pause-concentric-pause) */
  tempo?: string;
  /** Exercise notes or cues */
  notes?: string;
  /** Whether this exercise is part of a superset */
  isSupersetWith?: number; // References the order number of paired exercise
}

/**
 * Single workout day within a week
 */
export interface WorkoutDay {
  /** Day number within the week (1-7) */
  dayNumber: number;
  /** Day name (e.g., "Push Day", "Leg Day", "Upper Body") */
  name: string;
  /** Day description */
  description?: string;
  /** Exercises for this day */
  exercises: ProgramExercise[];
  /** Estimated duration in minutes */
  estimatedDuration: number;
  /** Target muscles for this day */
  targetMuscles: TargetMuscle[];
}

/**
 * Single week within a program
 */
export interface ProgramWeek {
  /** Week number (1-indexed) */
  weekNumber: number;
  /** Week name/phase (e.g., "Foundation", "Volume", "Intensity") */
  name: string;
  /** Week description */
  description?: string;
  /** Workout days for this week */
  workoutDays: WorkoutDay[];
  /** Training focus for this week */
  focus?: string;
}

/**
 * Complete multi-week training program
 */
export interface Program {
  /** Unique program identifier */
  id: string;
  /** Program name */
  name: string;
  /** Program description */
  description: string;
  /** Duration in weeks */
  durationWeeks: number;
  /** Difficulty level */
  difficulty: Difficulty;
  /** Workout split type */
  split: WorkoutSplit;
  /** Primary target muscles */
  targetMuscles: TargetMuscle[];
  /** Required equipment */
  requiredEquipment: ExerciseEquipment[];
  /** All weeks in the program */
  weeks: ProgramWeek[];
  /** Whether this is a user-created custom program */
  isCustom: boolean;
  /** User ID if custom program */
  userId?: string;
  /** Program image URL (optional) */
  imageUrl?: string;
  /** Program rating (1-5 stars) */
  rating?: number;
  /** Creation timestamp */
  createdAt: Date;
}

/**
 * Single-session workout template
 */
export interface WorkoutTemplate {
  /** Unique template identifier */
  id: string;
  /** Template name */
  name: string;
  /** Template description */
  description: string;
  /** Estimated duration in minutes */
  durationMinutes: number;
  /** Difficulty level */
  difficulty: Difficulty;
  /** Target muscles */
  targetMuscles: TargetMuscle[];
  /** Required equipment */
  requiredEquipment: ExerciseEquipment[];
  /** Exercises in this template */
  exercises: ProgramExercise[];
  /** Whether this is a user-created custom template */
  isCustom: boolean;
  /** User ID if custom template */
  userId?: string;
  /** Template image URL (optional) */
  imageUrl?: string;
  /** Template rating (1-5 stars) */
  rating?: number;
  /** Whether this template is favorited by user */
  isFavorite?: boolean;
  /** Creation timestamp */
  createdAt: Date;
}

/**
 * Active program assignment to user
 */
export interface ActiveProgram {
  /** Unique active program identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Program ID */
  programId: string;
  /** Program entity (populated) */
  program?: Program;
  /** Current week number (1-indexed) */
  currentWeek: number;
  /** Start date */
  startDate: Date;
  /** Expected end date */
  endDate: Date;
  /** Completed workout count */
  completedWorkouts: number;
  /** Total workouts in program */
  totalWorkouts: number;
  /** Progress percentage (0-100) */
  progressPercentage: number;
  /** Whether program is completed */
  isCompleted: boolean;
  /** Completion timestamp */
  completedAt?: Date;
}

/**
 * Dynamic workout plan parameters
 */
export interface DynamicPlanParams {
  /** Available equipment */
  equipment: ExerciseEquipment[];
  /** Days per week */
  daysPerWeek: number;
  /** User's fitness goal */
  goal: 'bulk' | 'cut' | 'maintain';
  /** Experience level */
  experienceLevel: Difficulty;
  /** Target muscles to prioritize */
  focusMuscles?: TargetMuscle[];
  /** Workout duration preference (minutes) */
  preferredDuration?: number;
}

/**
 * Generated dynamic workout plan
 */
export interface DynamicPlan {
  /** Generated plan name */
  name: string;
  /** Plan description */
  description: string;
  /** Selected workout split */
  split: WorkoutSplit;
  /** Weekly workout schedule */
  weeklyWorkouts: WorkoutDay[];
  /** Estimated duration per workout */
  estimatedDuration: number;
}
