/**
 * Nutrition and Macro Tracking Types
 * Defines the structure for nutrition calculations and meal tracking
 * Note: Meal scanning is a future feature (Phase 9) marked with TODO
 */

import type { ActivityLevel, BodyComposition, FitnessGoal, Gender } from './user.types';

/**
 * Activity multipliers for TDEE calculation
 */
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightlyActive: 1.375,
  moderatelyActive: 1.55,
  veryActive: 1.725,
  extremelyActive: 1.9,
};

/**
 * Body fat percentage ranges by body composition and gender
 */
export interface BodyFatRange {
  /** Minimum body fat percentage */
  min: number;
  /** Maximum body fat percentage */
  max: number;
  /** Average (used for calculations) */
  average: number;
}

/**
 * Body fat percentage map for all body composition types
 */
export const BODY_FAT_PERCENTAGES: Record<BodyComposition, { male: BodyFatRange; female: BodyFatRange }> = {
  skinny: {
    male: { min: 8, max: 12, average: 10 },
    female: { min: 18, max: 22, average: 20 },
  },
  skinnyFat: {
    male: { min: 15, max: 20, average: 17.5 },
    female: { min: 25, max: 30, average: 27.5 },
  },
  average: {
    male: { min: 18, max: 24, average: 21 },
    female: { min: 28, max: 35, average: 31.5 },
  },
  athletic: {
    male: { min: 10, max: 15, average: 12.5 },
    female: { min: 20, max: 25, average: 22.5 },
  },
  overweight: {
    male: { min: 25, max: 30, average: 27.5 },
    female: { min: 35, max: 40, average: 37.5 },
  },
  obese: {
    male: { min: 30, max: 45, average: 37.5 },
    female: { min: 40, max: 55, average: 47.5 },
  },
};

/**
 * Calorie adjustment based on fitness goal
 */
export const GOAL_CALORIE_ADJUSTMENT: Record<FitnessGoal, number> = {
  cut: -500,      // 500 calorie deficit
  maintain: 0,    // Maintain current calories
  bulk: 400,      // 400 calorie surplus
};

/**
 * Basal Metabolic Rate calculation inputs
 */
export interface BMRInputs {
  /** Weight in kilograms */
  weightKg: number;
  /** Height in centimeters */
  heightCm: number;
  /** Age in years */
  age: number;
  /** Biological sex */
  gender: Gender;
}

/**
 * BMR calculation result (Mifflin-St Jeor equation)
 */
export interface BMRResult {
  /** Basal Metabolic Rate in calories */
  bmr: number;
  /** Calculation method used */
  method: 'mifflin-st-jeor';
}

/**
 * TDEE calculation inputs
 */
export interface TDEEInputs extends BMRInputs {
  /** Activity level */
  activityLevel: ActivityLevel;
}

/**
 * TDEE calculation result
 */
export interface TDEEResult {
  /** Basal Metabolic Rate */
  bmr: number;
  /** Total Daily Energy Expenditure */
  tdee: number;
  /** Activity multiplier used */
  activityMultiplier: number;
}

/**
 * Macro calculation inputs
 */
export interface MacroInputs {
  /** Total Daily Energy Expenditure */
  tdee: number;
  /** Weight in kilograms */
  weightKg: number;
  /** Fitness goal */
  goal: FitnessGoal;
  /** Body composition type */
  bodyComposition: BodyComposition;
  /** Activity level */
  activityLevel: ActivityLevel;
}

/**
 * Macro calculation result
 */
export interface MacroResult {
  /** Target daily calories */
  targetCalories: number;
  /** Protein in grams */
  proteinGrams: number;
  /** Protein in calories */
  proteinCalories: number;
  /** Fat in grams */
  fatGrams: number;
  /** Fat in calories */
  fatCalories: number;
  /** Carbohydrates in grams */
  carbsGrams: number;
  /** Carbohydrates in calories */
  carbsCalories: number;
  /** Protein grams per kg bodyweight */
  proteinPerKg: number;
  /** Fat grams per kg bodyweight */
  fatPerKg: number;
}

/**
 * Macronutrient summary
 */
export interface MacroSummary {
  /** Protein in grams */
  protein: number;
  /** Fat in grams */
  fat: number;
  /** Carbohydrates in grams */
  carbs: number;
  /** Total calories */
  calories: number;
}

// ==============================================
// TODO: Future Features (Phase 9 - Meal Scanner)
// ==============================================

/**
 * TODO: Meal/food item for tracking
 * This will be implemented in Phase 9 with AI meal scanning
 */
export interface FoodItem {
  /** Unique food item identifier */
  id: string;
  /** Food name */
  name: string;
  /** Serving size description */
  servingSize: string;
  /** Macros for this food */
  macros: MacroSummary;
  /** Brand name (optional) */
  brand?: string;
  /** Barcode (optional) */
  barcode?: string;
  /** Whether this is a custom user-added food */
  isCustom: boolean;
}

/**
 * TODO: Meal entry for daily tracking
 * This will be implemented in Phase 9 with AI meal scanning
 */
export interface Meal {
  /** Unique meal identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Meal name (e.g., "Breakfast", "Lunch") */
  name: string;
  /** Meal timestamp */
  timestamp: Date;
  /** Food items in this meal */
  foodItems: FoodItem[];
  /** Total macros for this meal */
  totalMacros: MacroSummary;
  /** Meal photo URL (from AI scanner) */
  photoUrl?: string;
  /** Notes */
  notes?: string;
}

/**
 * TODO: Daily nutrition log
 * This will be implemented in Phase 9 with AI meal scanning
 */
export interface DailyNutritionLog {
  /** Unique log identifier */
  id: string;
  /** User ID */
  userId: string;
  /** Date of log */
  date: Date;
  /** All meals for this day */
  meals: Meal[];
  /** Total macros consumed */
  totalMacros: MacroSummary;
  /** Target macros for comparison */
  targetMacros: MacroSummary;
  /** Water intake in liters */
  waterIntake?: number;
}
