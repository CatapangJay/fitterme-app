/**
 * Body Composition Mapping System
 * Maps visual body types to estimated body fat percentages
 * Used for personalized macro and TDEE calculations
 */

import { BodyComposition, Gender } from '@/types/user.types';

/**
 * Body fat percentage ranges for each body composition type
 */
interface BodyFatRange {
  min: number;
  max: number;
  typical: number;
}

/**
 * Body fat percentage mappings by gender and body composition type
 */
const BODY_FAT_PERCENTAGES: Record<
  Gender,
  Record<BodyComposition, BodyFatRange>
> = {
  male: {
    skinny: { min: 8, max: 12, typical: 10 },
    skinnyFat: { min: 15, max: 20, typical: 17 },
    average: { min: 18, max: 24, typical: 21 },
    athletic: { min: 10, max: 15, typical: 12 },
    overweight: { min: 25, max: 30, typical: 27 },
    obese: { min: 30, max: 45, typical: 35 },
  },
  female: {
    skinny: { min: 18, max: 22, typical: 20 },
    skinnyFat: { min: 25, max: 30, typical: 27 },
    average: { min: 28, max: 35, typical: 31 },
    athletic: { min: 20, max: 25, typical: 22 },
    overweight: { min: 35, max: 40, typical: 37 },
    obese: { min: 40, max: 55, typical: 45 },
  },
  other: {
    // Use average of male and female values
    skinny: { min: 13, max: 17, typical: 15 },
    skinnyFat: { min: 20, max: 25, typical: 22 },
    average: { min: 23, max: 30, typical: 26 },
    athletic: { min: 15, max: 20, typical: 17 },
    overweight: { min: 30, max: 35, typical: 32 },
    obese: { min: 35, max: 50, typical: 40 },
  },
};

/**
 * Body composition descriptions for user selection
 */
export const BODY_COMPOSITION_DESCRIPTIONS: Record<
  BodyComposition,
  { title: string; description: string }
> = {
  skinny: {
    title: 'Lean/Skinny',
    description: 'Low muscle mass, low body fat. Defined bones, minimal curves.',
  },
  skinnyFat: {
    title: 'Skinny Fat',
    description: 'Low muscle mass, moderate body fat. Appears slim clothed but soft.',
  },
  average: {
    title: 'Average',
    description: 'Moderate muscle and fat. Typical body composition for most people.',
  },
  athletic: {
    title: 'Athletic',
    description: 'Good muscle definition, low body fat. Visible muscle tone and shape.',
  },
  overweight: {
    title: 'Overweight',
    description: 'Higher body fat, some muscle. Limited muscle definition visible.',
  },
  obese: {
    title: 'Obese',
    description: 'High body fat percentage. No visible muscle definition.',
  },
};

/**
 * Get estimated body fat percentage for a given body composition and gender
 * Returns the typical value within the range
 */
export function getBodyFatPercentage(
  bodyComposition: BodyComposition,
  gender: Gender
): number {
  return BODY_FAT_PERCENTAGES[gender][bodyComposition].typical;
}

/**
 * Get body fat percentage range for a given body composition and gender
 */
export function getBodyFatRange(
  bodyComposition: BodyComposition,
  gender: Gender
): BodyFatRange {
  return BODY_FAT_PERCENTAGES[gender][bodyComposition];
}

/**
 * Calculate lean body mass (LBM) in kg
 * LBM = Total Weight × (1 - Body Fat Percentage)
 */
export function calculateLeanBodyMass(
  weightKg: number,
  bodyFatPercentage: number
): number {
  if (weightKg <= 0 || bodyFatPercentage < 0 || bodyFatPercentage > 100) {
    throw new Error('Invalid weight or body fat percentage');
  }
  return weightKg * (1 - bodyFatPercentage / 100);
}

/**
 * Estimate body fat percentage based on body composition type
 * This is a convenience function that combines gender and body composition
 */
export function estimateBodyFat(
  bodyComposition: BodyComposition,
  gender: Gender
): number {
  return getBodyFatPercentage(bodyComposition, gender);
}

/**
 * Determine protein multiplier based on body composition
 * Higher protein for cutting or body recomposition goals
 * 
 * Returns: grams of protein per kg of bodyweight
 */
export function getProteinMultiplier(
  bodyComposition: BodyComposition,
  goal: 'bulk' | 'cut' | 'maintain'
): number {
  // Base protein requirements (g/kg)
  const baseProtein: Record<BodyComposition, number> = {
    skinny: 1.6,
    skinnyFat: 2.0,
    average: 1.8,
    athletic: 1.8,
    overweight: 2.0,
    obese: 2.2,
  };

  const goalMultiplier = {
    bulk: 0.9,
    maintain: 1.0,
    cut: 1.15,
  };

  return baseProtein[bodyComposition] * goalMultiplier[goal];
}

/**
 * Determine if user should prioritize body recomposition
 * Body recomposition is recommended for skinny fat or obese individuals
 */
export function shouldPrioritizeRecomp(
  bodyComposition: BodyComposition
): boolean {
  return bodyComposition === 'skinnyFat' || bodyComposition === 'obese';
}

/**
 * Get recommended fat intake multiplier (g/kg bodyweight)
 * Fat intake varies based on goal and body composition
 */
export function getFatMultiplier(
  bodyComposition: BodyComposition,
  goal: 'bulk' | 'cut' | 'maintain'
): number {
  // Higher fat for bulk, moderate for maintain, lower for cut
  const baseFat: Record<typeof goal, number> = {
    bulk: 1.2,
    maintain: 1.0,
    cut: 0.8,
  };

  // Athletic individuals can handle slightly higher fat
  if (bodyComposition === 'athletic' && goal === 'bulk') {
    return 1.3;
  }

  return baseFat[goal];
}

/**
 * Validate body composition selection
 */
export function isValidBodyComposition(value: string): value is BodyComposition {
  return ['skinny', 'skinnyFat', 'average', 'athletic', 'overweight', 'obese'].includes(value);
}
