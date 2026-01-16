/**
 * Macro Calculator Service
 * Calculates personalized macronutrient targets (protein, carbs, fat)
 * Based on TDEE, body composition, and goals
 */

import { MacroResult } from '@/types/nutrition.types';
import { BodyComposition, FitnessGoal, Gender } from '@/types/user.types';
import {
    getFatMultiplier,
    getProteinMultiplier,
} from '@/utils/bodyComposition';

/**
 * Calories per gram for each macronutrient
 */
const CALORIES_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
};

/**
 * Calculate protein target in grams
 * Protein is calculated based on body composition and goal
 * Higher protein for cutting or body recomposition
 * 
 * @param weightKg - Body weight in kilograms
 * @param bodyComposition - Body composition type
 * @param goal - Fitness goal
 * @returns Protein target in grams
 */
export function calculateProtein(
  weightKg: number,
  bodyComposition: BodyComposition,
  goal: FitnessGoal
): number {
  if (weightKg <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const proteinMultiplier = getProteinMultiplier(bodyComposition, goal);
  const protein = weightKg * proteinMultiplier;

  return Math.round(protein);
}

/**
 * Calculate fat target in grams
 * Fat intake varies based on goal and body composition
 * 
 * @param weightKg - Body weight in kilograms
 * @param bodyComposition - Body composition type
 * @param goal - Fitness goal
 * @returns Fat target in grams
 */
export function calculateFat(
  weightKg: number,
  bodyComposition: BodyComposition,
  goal: FitnessGoal
): number {
  if (weightKg <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const fatMultiplier = getFatMultiplier(bodyComposition, goal);
  const fat = weightKg * fatMultiplier;

  return Math.round(fat);
}

/**
 * Calculate carbs target in grams
 * Carbs are calculated as the remaining calories after protein and fat
 * 
 * @param targetCalories - Daily calorie target
 * @param proteinGrams - Protein target in grams
 * @param fatGrams - Fat target in grams
 * @returns Carbs target in grams
 */
export function calculateCarbs(
  targetCalories: number,
  proteinGrams: number,
  fatGrams: number
): number {
  if (targetCalories <= 0) {
    throw new Error('Target calories must be greater than 0');
  }

  // Calculate calories from protein and fat
  const proteinCalories = proteinGrams * CALORIES_PER_GRAM.protein;
  const fatCalories = fatGrams * CALORIES_PER_GRAM.fat;

  // Remaining calories go to carbs
  const carbCalories = targetCalories - proteinCalories - fatCalories;

  // Convert to grams
  const carbs = carbCalories / CALORIES_PER_GRAM.carbs;

  // Ensure carbs don't go below minimum (50g for metabolic health)
  return Math.max(Math.round(carbs), 50);
}

/**
 * Calculate complete macronutrient targets
 * This is the main entry point for macro calculations
 * 
 * @param targetCalories - Daily calorie target from TDEE calculation
 * @param weightKg - Body weight in kilograms
 * @param bodyComposition - Body composition type
 * @param goal - Fitness goal
 * @param gender - Gender (used for body fat estimation)
 * @returns Complete MacroResult object
 */
export function calculateMacros(
  targetCalories: number,
  weightKg: number,
  bodyComposition: BodyComposition,
  goal: FitnessGoal,
  _gender: Gender
): MacroResult {
  // Calculate protein target
  const protein = calculateProtein(weightKg, bodyComposition, goal);
  const proteinMultiplier = getProteinMultiplier(bodyComposition, goal);

  // Calculate fat target
  const fat = calculateFat(weightKg, bodyComposition, goal);
  const fatMultiplier = getFatMultiplier(bodyComposition, goal);

  // Calculate carbs from remaining calories
  const carbs = calculateCarbs(targetCalories, protein, fat);

  // Calculate calories from each macro
  const proteinCalories = protein * CALORIES_PER_GRAM.protein;
  const fatCalories = fat * CALORIES_PER_GRAM.fat;
  const carbCalories = carbs * CALORIES_PER_GRAM.carbs;
  const totalCalories = proteinCalories + fatCalories + carbCalories;

  // Calculate protein per kg bodyweight for reference
  const proteinPerKg = proteinMultiplier;
  const fatPerKg = fatMultiplier;

  return {
    targetCalories: Math.round(totalCalories),
    proteinGrams: Math.round(protein),
    proteinCalories: Math.round(proteinCalories),
    fatGrams: Math.round(fat),
    fatCalories: Math.round(fatCalories),
    carbsGrams: Math.round(carbs),
    carbsCalories: Math.round(carbCalories),
    proteinPerKg,
    fatPerKg,
  };
}

/**
 * Adjust macros based on training days (future feature)
 * Higher carbs on training days, lower on rest days (carb cycling)
 * 
 * @param baseMacros - Base macro targets
 * @param isTrainingDay - Whether it's a training day
 * @returns Adjusted macro targets
 */
export function adjustMacrosForTrainingDay(
  baseMacros: MacroResult,
  isTrainingDay: boolean
): MacroResult {
  if (isTrainingDay) {
    // Training day: +10% carbs, -10% fat
    const carbAdjustment = Math.round(baseMacros.carbsGrams * 0.1);
    const fatAdjustment = Math.round(baseMacros.fatGrams * 0.1);

    const newCarbs = baseMacros.carbsGrams + carbAdjustment;
    const newFat = Math.max(baseMacros.fatGrams - fatAdjustment, 40);

    return {
      ...baseMacros,
      carbsGrams: newCarbs,
      carbsCalories: newCarbs * 4,
      fatGrams: newFat,
      fatCalories: newFat * 9,
      targetCalories: baseMacros.proteinCalories + (newCarbs * 4) + (newFat * 9),
    };
  } else {
    // Rest day: -10% carbs, +10% fat
    const carbAdjustment = Math.round(baseMacros.carbsGrams * 0.1);
    const fatAdjustment = Math.round(baseMacros.fatGrams * 0.1);

    const newCarbs = Math.max(baseMacros.carbsGrams - carbAdjustment, 50);
    const newFat = baseMacros.fatGrams + fatAdjustment;

    return {
      ...baseMacros,
      carbsGrams: newCarbs,
      carbsCalories: newCarbs * 4,
      fatGrams: newFat,
      fatCalories: newFat * 9,
      targetCalories: baseMacros.proteinCalories + (newCarbs * 4) + (newFat * 9),
    };
  }
}

/**
 * Calculate macro targets for a refeed day (advanced feature)
 * Refeed days are used during cutting phases to restore hormones and metabolism
 * 
 * @param baseMacros - Base macro targets
 * @returns Refeed day macro targets (higher carbs, lower fat)
 */
export function calculateRefeedDayMacros(baseMacros: MacroResult): MacroResult {
  // Refeed day: Double carbs, half fat, maintain protein
  const newCarbs = baseMacros.carbsGrams * 2;
  const newFat = Math.max(Math.round(baseMacros.fatGrams * 0.5), 40);

  return {
    ...baseMacros,
    carbsGrams: newCarbs,
    carbsCalories: newCarbs * 4,
    fatGrams: newFat,
    fatCalories: newFat * 9,
    targetCalories: baseMacros.proteinCalories + (newCarbs * 4) + (newFat * 9),
  };
}

/**
 * Validate macro targets
 * Ensures macros are within healthy and realistic ranges
 */
export function validateMacros(macros: MacroResult): {
  valid: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];

  // Check protein minimum (1.2g/kg is bare minimum)
  if (macros.proteinPerKg < 1.2) {
    warnings.push('Protein intake is too low. Increase to at least 1.2g/kg bodyweight.');
  }

  // Check protein maximum (3.0g/kg is excessive for most)
  if (macros.proteinPerKg > 3.0) {
    warnings.push('Protein intake is very high. Consider reducing to 2.2g/kg or less.');
  }

  // Check fat minimum (essential fatty acids)
  if (macros.fatGrams < 40) {
    warnings.push('Fat intake is too low. Minimum 40g for hormonal health.');
  }

  // Check carbs minimum (brain function)
  if (macros.carbsGrams < 50) {
    warnings.push('Carb intake is very low. Minimum 50g recommended for metabolic health.');
  }

  // Check total calories are reasonable
  if (macros.targetCalories < 1200) {
    warnings.push('Total calories are too low. Minimum 1200 calories recommended.');
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}

/**
 * Format macro targets for display
 * Returns a human-readable string
 */
export function formatMacros(macros: MacroResult): string {
  const proteinPercent = Math.round((macros.proteinCalories / macros.targetCalories) * 100);
  const carbPercent = Math.round((macros.carbsCalories / macros.targetCalories) * 100);
  const fatPercent = Math.round((macros.fatCalories / macros.targetCalories) * 100);
  return `${macros.targetCalories} cal | P: ${macros.proteinGrams}g (${proteinPercent}%) | C: ${macros.carbsGrams}g (${carbPercent}%) | F: ${macros.fatGrams}g (${fatPercent}%)`;
}

/**
 * Calculate meal-specific macros (split daily target by number of meals)
 * 
 * @param dailyMacros - Daily macro targets
 * @param numMeals - Number of meals per day
 * @returns Array of macro targets per meal
 */
export function splitMacrosIntoMeals(
  dailyMacros: MacroResult,
  numMeals: number
): MacroResult[] {
  if (numMeals <= 0 || numMeals > 8) {
    throw new Error('Number of meals must be between 1 and 8');
  }

  const meals: MacroResult[] = [];

  for (let i = 0; i < numMeals; i++) {
    const perMealProtein = Math.round(dailyMacros.proteinGrams / numMeals);
    const perMealCarbs = Math.round(dailyMacros.carbsGrams / numMeals);
    const perMealFat = Math.round(dailyMacros.fatGrams / numMeals);

    meals.push({
      targetCalories: Math.round(dailyMacros.targetCalories / numMeals),
      proteinGrams: perMealProtein,
      proteinCalories: perMealProtein * 4,
      carbsGrams: perMealCarbs,
      carbsCalories: perMealCarbs * 4,
      fatGrams: perMealFat,
      fatCalories: perMealFat * 9,
      proteinPerKg: dailyMacros.proteinPerKg,
      fatPerKg: dailyMacros.fatPerKg,
    });
  }

  return meals;
}

/**
 * Get macro recommendations based on body composition and goal
 * Returns helpful tips for the user
 */
export function getMacroRecommendations(
  bodyComposition: BodyComposition,
  goal: FitnessGoal
): string[] {
  const recommendations: string[] = [];

  if (bodyComposition === 'skinnyFat' || bodyComposition === 'obese') {
    recommendations.push(
      'Higher protein intake recommended for body recomposition'
    );
    recommendations.push(
      'Focus on progressive overload in the gym to build muscle'
    );
  }

  if (goal === 'cut') {
    recommendations.push(
      'Maintain high protein to preserve muscle during fat loss'
    );
    recommendations.push('Consider a refeed day every 7-10 days');
    recommendations.push('Prioritize whole foods to stay satiated');
  }

  if (goal === 'bulk') {
    recommendations.push('Aim for 0.25-0.5kg weight gain per week');
    recommendations.push('Focus on nutrient-dense carbs around workouts');
  }

  if (bodyComposition === 'athletic') {
    recommendations.push('You have a good base - focus on progressive overload');
    recommendations.push('Consider carb cycling for optimal performance');
  }

  return recommendations;
}
