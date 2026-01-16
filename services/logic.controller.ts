/**
 * Logic Controller - The Brain of FitTrack AI
 * Handles TDEE (Total Daily Energy Expenditure) calculations
 * Uses Mifflin-St Jeor equation for BMR and applies activity multipliers
 */

import { BMRResult, TDEEResult } from '@/types/nutrition.types';
import { ActivityLevel, FitnessGoal, Gender } from '@/types/user.types';

/**
 * Activity level multipliers for TDEE calculation
 * Based on research and established fitness standards
 */
const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightlyActive: 1.375,
  moderatelyActive: 1.55,
  veryActive: 1.725,
  extremelyActive: 1.9,
};

/**
 * Activity level descriptions for user selection
 */
export const ACTIVITY_LEVEL_DESCRIPTIONS: Record<
  ActivityLevel,
  { title: string; description: string; examples: string }
> = {
  sedentary: {
    title: 'Sedentary',
    description: 'Little to no exercise',
    examples: 'Desk job, minimal walking, no regular workouts',
  },
  lightlyActive: {
    title: 'Lightly Active',
    description: 'Light exercise 1-3 days/week',
    examples: 'Walking, light gym sessions, recreational activities',
  },
  moderatelyActive: {
    title: 'Moderately Active',
    description: 'Moderate exercise 3-5 days/week',
    examples: 'Regular gym sessions, sports, active lifestyle',
  },
  veryActive: {
    title: 'Very Active',
    description: 'Hard exercise 6-7 days/week',
    examples: 'Daily training, athletic pursuits, physically demanding job',
  },
  extremelyActive: {
    title: 'Extremely Active',
    description: 'Very hard exercise & physical job',
    examples: 'Professional athlete, construction work + daily training',
  },
};

/**
 * Goal-based calorie adjustments
 */
const GOAL_ADJUSTMENTS: Record<FitnessGoal, number> = {
  cut: -500,
  maintain: 0,
  bulk: 300,
};

/**
 * Goal descriptions for user selection
 */
export const GOAL_DESCRIPTIONS: Record<
  FitnessGoal,
  { title: string; description: string; expectedChange: string }
> = {
  cut: {
    title: 'Cut (Lose Fat)',
    description: 'Calorie deficit to lose body fat while maintaining muscle',
    expectedChange: '-0.5 to -1 kg per week',
  },
  maintain: {
    title: 'Maintain',
    description: 'Maintain current weight and body composition',
    expectedChange: 'No significant weight change',
  },
  bulk: {
    title: 'Bulk (Gain Muscle)',
    description: 'Calorie surplus to build muscle mass',
    expectedChange: '+0.25 to +0.5 kg per week',
  },
};

/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor equation
 * BMR is the number of calories burned at rest
 * 
 * @param weightKg - Body weight in kilograms
 * @param heightCm - Height in centimeters
 * @param age - Age in years
 * @param gender - 'male' or 'female'
 * @returns BMRResult object with BMR value and breakdown
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): BMRResult {
  // Validation
  if (weightKg <= 0 || weightKg > 300) {
    throw new Error('Weight must be between 0 and 300 kg');
  }
  if (heightCm <= 0 || heightCm > 250) {
    throw new Error('Height must be between 0 and 250 cm');
  }
  if (age <= 0 || age > 120) {
    throw new Error('Age must be between 0 and 120 years');
  }

  // Mifflin-St Jeor equation
  // Men: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5
  // Women: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161
  const weightComponent = 10 * weightKg;
  const heightComponent = 6.25 * heightCm;
  const ageComponent = 5 * age;
  const genderConstant = gender === 'male' ? 5 : -161;

  const bmr = weightComponent + heightComponent - ageComponent + genderConstant;

  return {
    bmr: Math.round(bmr),
    method: 'mifflin-st-jeor',
  };
}

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 * TDEE = BMR × Activity Multiplier
 * 
 * @param bmr - Basal Metabolic Rate
 * @param activityLevel - Activity level (sedentary to extremelyActive)
 * @returns TDEE in calories
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  if (bmr <= 0) {
    throw new Error('BMR must be greater than 0');
  }

  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  return Math.round(bmr * multiplier);
}

/**
 * Calculate adjusted daily calorie target based on goal
 * 
 * @param tdee - Total Daily Energy Expenditure
 * @param goal - 'cut', 'maintain', or 'bulk'
 * @returns Adjusted calorie target
 */
export function calculateCalorieTarget(tdee: number, goal: FitnessGoal): number {
  if (tdee <= 0) {
    throw new Error('TDEE must be greater than 0');
  }

  const adjustment = GOAL_ADJUSTMENTS[goal];
  const target = tdee + adjustment;

  // Safety bounds: Don't go below 1200 cal (female) or 1500 cal (male) for cuts
  const minCalories = 1200;
  return Math.max(Math.round(target), minCalories);
}

/**
 * Calculate complete TDEE result with all details
 * This is the main entry point for TDEE calculations
 * 
 * @param weightKg - Body weight in kilograms
 * @param heightCm - Height in centimeters
 * @param age - Age in years
 * @param gender - 'male' or 'female'
 * @param activityLevel - Activity level
 * @param goal - Fitness goal
 * @returns Complete TDEEResult object
 */
export function calculateCompleteTDEE(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
  _goal: FitnessGoal
): TDEEResult {
  // Calculate BMR
  const bmrResult = calculateBMR(weightKg, heightCm, age, gender);

  // Calculate TDEE
  const tdee = calculateTDEE(bmrResult.bmr, activityLevel);

  // Note: Target calories calculation moved to macro calculator

  return {
    bmr: bmrResult.bmr,
    tdee,
    activityMultiplier: ACTIVITY_MULTIPLIERS[activityLevel],
  };
}

/**
 * Get activity multiplier value for a given activity level
 */
export function getActivityMultiplier(activityLevel: ActivityLevel): number {
  return ACTIVITY_MULTIPLIERS[activityLevel];
}

/**
 * Get goal adjustment value for a given goal
 */
export function getGoalAdjustment(goal: FitnessGoal): number {
  return GOAL_ADJUSTMENTS[goal];
}

/**
 * Validate activity level
 */
export function isValidActivityLevel(value: string): value is ActivityLevel {
  return ['sedentary', 'lightlyActive', 'moderatelyActive', 'veryActive', 'extremelyActive'].includes(value);
}

/**
 * Validate goal
 */
export function isValidGoal(value: string): value is FitnessGoal {
  return ['cut', 'maintain', 'bulk'].includes(value);
}

/**
 * Calculate recommended weekly weight change rate
 * Returns kg per week
 */
export function getWeeklyWeightChangeRate(goal: FitnessGoal): { min: number; max: number } {
  const rates: Record<FitnessGoal, { min: number; max: number }> = {
    cut: { min: -1.0, max: -0.5 },
    maintain: { min: -0.1, max: 0.1 },
    bulk: { min: 0.25, max: 0.5 },
  };
  return rates[goal];
}

/**
 * Estimate time to reach target weight
 * 
 * @param currentWeight - Current weight in kg
 * @param targetWeight - Target weight in kg
 * @param goal - Fitness goal
 * @returns Estimated weeks to goal
 */
export function estimateTimeToGoal(
  currentWeight: number,
  targetWeight: number,
  goal: FitnessGoal
): number {
  const weightChange = targetWeight - currentWeight;
  const weeklyRate = getWeeklyWeightChangeRate(goal);
  
  // Use average weekly rate
  const avgWeeklyRate = (weeklyRate.min + weeklyRate.max) / 2;
  
  if (avgWeeklyRate === 0) {
    return 0; // Maintain goal
  }
  
  return Math.abs(Math.round(weightChange / avgWeeklyRate));
}
