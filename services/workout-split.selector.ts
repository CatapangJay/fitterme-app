/**
 * Workout Split Selector Service
 * Recommends workout split based on training days per week and equipment availability
 */

/**
 * Available workout split types
 */
export type WorkoutSplit =
  | 'fullBody'
  | 'upperLower'
  | 'pushPullLegs'
  | 'pushPullLegsAccessory'
  | 'bodyPartSplit'
  | 'activeRecovery';

/**
 * Equipment availability types
 */
export type EquipmentAvailability =
  | 'bodyweight'
  | 'dumbbells'
  | 'resistanceBands'
  | 'homeGym'
  | 'commercialGym';

/**
 * Workout split information
 */
interface WorkoutSplitInfo {
  split: WorkoutSplit;
  name: string;
  description: string;
  daysPerWeek: number;
  structure: string[];
  bestFor: string[];
  notes: string;
}

/**
 * Equipment descriptions
 */
export const EQUIPMENT_DESCRIPTIONS: Record<
  EquipmentAvailability,
  { title: string; description: string; examples: string[] }
> = {
  bodyweight: {
    title: 'Bodyweight Only',
    description: 'No equipment needed',
    examples: ['Push-ups', 'Pull-ups', 'Squats', 'Lunges', 'Planks'],
  },
  dumbbells: {
    title: 'Dumbbells',
    description: 'Basic home setup with dumbbells',
    examples: ['Dumbbell press', 'Rows', 'Curls', 'Lunges', 'Goblet squats'],
  },
  resistanceBands: {
    title: 'Resistance Bands',
    description: 'Portable resistance bands',
    examples: ['Band pulls', 'Band press', 'Squats', 'Leg curls', 'Face pulls'],
  },
  homeGym: {
    title: 'Home Gym',
    description: 'Home setup with bench, rack, and weights',
    examples: ['Bench press', 'Squats', 'Deadlifts', 'Rows', 'Pull-ups'],
  },
  commercialGym: {
    title: 'Commercial Gym',
    description: 'Full gym with all equipment',
    examples: ['All compound lifts', 'Cable machines', 'Leg press', 'Any exercise'],
  },
};

/**
 * Workout split definitions
 */
const WORKOUT_SPLITS: Record<WorkoutSplit, WorkoutSplitInfo> = {
  fullBody: {
    split: 'fullBody',
    name: 'Full Body',
    description: 'Train all muscle groups each session',
    daysPerWeek: 3,
    structure: [
      'Full Body A',
      'Rest',
      'Full Body B',
      'Rest',
      'Full Body C',
      'Rest',
      'Rest',
    ],
    bestFor: [
      'Beginners',
      'Limited training time',
      '2-3 days per week availability',
      'General fitness',
    ],
    notes:
      'Ideal for beginners or those with limited time. Focuses on compound movements.',
  },
  upperLower: {
    split: 'upperLower',
    name: 'Upper/Lower Split',
    description: 'Alternate between upper and lower body days',
    daysPerWeek: 4,
    structure: ['Upper A', 'Lower A', 'Rest', 'Upper B', 'Lower B', 'Rest', 'Rest'],
    bestFor: [
      'Intermediate lifters',
      '4 days per week availability',
      'Balanced muscle development',
      'Progressive overload focus',
    ],
    notes:
      'Great balance of frequency and recovery. Allows 2x per week muscle group training.',
  },
  pushPullLegs: {
    split: 'pushPullLegs',
    name: 'Push/Pull/Legs (PPL)',
    description: 'Split by movement pattern: push, pull, legs',
    daysPerWeek: 3,
    structure: ['Push', 'Pull', 'Legs', 'Rest', 'Rest', 'Rest', 'Rest'],
    bestFor: [
      'Intermediate lifters',
      '3 days per week availability',
      'Balanced development',
      'Organized training',
    ],
    notes:
      'Classic split that separates training by movement patterns. Can be run 3 or 6 days.',
  },
  pushPullLegsAccessory: {
    split: 'pushPullLegsAccessory',
    name: 'PPL + Accessory Day',
    description: 'PPL split with additional accessory/weak point day',
    daysPerWeek: 4,
    structure: ['Push', 'Pull', 'Legs', 'Accessory/Arms', 'Rest', 'Rest', 'Rest'],
    bestFor: [
      'Intermediate to advanced',
      '4 days per week',
      'Targeting weak points',
      'Higher volume training',
    ],
    notes:
      'Adds a fourth day for arms, abs, or weak point training. Great for hypertrophy.',
  },
  bodyPartSplit: {
    split: 'bodyPartSplit',
    name: 'Body Part Split (Bro Split)',
    description: 'One muscle group per day (Chest, Back, Shoulders, Arms, Legs)',
    daysPerWeek: 5,
    structure: ['Chest', 'Back', 'Rest', 'Shoulders', 'Arms', 'Legs', 'Rest'],
    bestFor: [
      'Advanced lifters',
      '5-6 days per week availability',
      'High volume per muscle',
      'Bodybuilding focus',
    ],
    notes:
      'Classic bodybuilding split. Requires high weekly volume and recovery capacity.',
  },
  activeRecovery: {
    split: 'activeRecovery',
    name: 'Active Recovery Only',
    description: 'Light activity, stretching, and mobility work',
    daysPerWeek: 1,
    structure: ['Active Recovery', 'Rest', 'Rest', 'Rest', 'Rest', 'Rest', 'Rest'],
    bestFor: ['Deload weeks', 'Recovery phases', 'Injury rehabilitation', 'Beginners'],
    notes:
      '7 days per week of intense training is not recommended. Focus on recovery instead.',
  },
};

/**
 * Recommend workout split based on training frequency and equipment
 * 
 * @param daysPerWeek - Number of days available for training (1-7)
 * @param equipment - Available equipment
 * @param fitnessGoal - User's fitness goal (optional for enhanced recommendation)
 * @param bodyComposition - User's body composition (optional)
 * @param age - User's age (optional)
 * @param gender - User's gender (optional)
 * @returns Recommended workout split information
 */
export function recommendWorkoutSplit(
  daysPerWeek: number,
  equipment: EquipmentAvailability[],
  fitnessGoal?: 'lose-fat' | 'build-muscle' | 'maintain' | 'improve-strength',
  bodyComposition?: 'very-lean' | 'lean' | 'average' | 'heavy' | 'obese',
  age?: number,
  gender?: 'male' | 'female'
): WorkoutSplitInfo {
  // Validate input
  if (daysPerWeek < 1 || daysPerWeek > 7) {
    throw new Error('Days per week must be between 1 and 7');
  }

  // 7 days per week - Not recommended, suggest active recovery
  if (daysPerWeek === 7) {
    return WORKOUT_SPLITS.activeRecovery;
  }

  // Calculate experience/capacity score (0-100)
  let capacityScore = 50; // Base score
  
  // Adjust for age (recovery capacity)
  if (age) {
    if (age < 25) capacityScore += 15; // Young, better recovery
    else if (age < 35) capacityScore += 10; // Prime age
    else if (age < 45) capacityScore += 5; // Still good
    else if (age < 55) capacityScore += 0; // Average
    else capacityScore -= 10; // Need more recovery
  }
  
  // Adjust for body composition (recovery and work capacity)
  if (bodyComposition) {
    if (bodyComposition === 'very-lean') capacityScore += 10; // Good recovery
    else if (bodyComposition === 'lean') capacityScore += 5;
    else if (bodyComposition === 'average') capacityScore += 0;
    else if (bodyComposition === 'heavy') capacityScore -= 5; // May need more recovery
    else if (bodyComposition === 'obese') capacityScore -= 10; // Joint stress, more recovery needed
  }
  
  // Adjust for gender (general recovery patterns)
  if (gender === 'female') {
    capacityScore += 5; // Females often recover faster from workouts
  }

  // 1-2 days per week - Full Body
  if (daysPerWeek <= 2) {
    return WORKOUT_SPLITS.fullBody;
  }

  // 3 days per week - Full Body or PPL
  if (daysPerWeek === 3) {
    // Strength focus benefits from full body
    if (fitnessGoal === 'improve-strength') {
      return WORKOUT_SPLITS.fullBody;
    }
    
    // If commercial gym or home gym, prefer PPL for variety
    if (equipment.includes('commercialGym') || equipment.includes('homeGym')) {
      return WORKOUT_SPLITS.pushPullLegs;
    }
    return WORKOUT_SPLITS.fullBody;
  }

  // 4 days per week - Upper/Lower or PPL + Accessory
  if (daysPerWeek === 4) {
    // Strength-focused or beginners: Upper/Lower is excellent
    if (fitnessGoal === 'improve-strength' || capacityScore < 50) {
      return WORKOUT_SPLITS.upperLower;
    }
    
    // For bodyweight or limited equipment, prefer upper/lower
    if (
      equipment.includes('bodyweight') ||
      equipment.includes('resistanceBands')
    ) {
      return WORKOUT_SPLITS.upperLower;
    }
    
    // For muscle building with full equipment, offer PPL + Accessory
    return WORKOUT_SPLITS.pushPullLegsAccessory;
  }

  // 5-6 days per week - Body Part Split or PPL x2
  if (daysPerWeek >= 5) {
    // Lower capacity score: stick with PPL for better recovery
    if (capacityScore < 55) {
      return {
        ...WORKOUT_SPLITS.pushPullLegs,
        daysPerWeek: 6,
        structure: ['Push', 'Pull', 'Legs', 'Rest', 'Push', 'Pull', 'Legs'],
        notes:
          'Run PPL twice per week. Extra rest day for recovery. Adjust volume per session.',
      };
    }
    
    // Strength-focused: PPL x2 for frequency
    if (fitnessGoal === 'improve-strength') {
      return {
        ...WORKOUT_SPLITS.pushPullLegs,
        daysPerWeek: 6,
        structure: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'],
        notes:
          'High frequency PPL for strength gains. Manage fatigue carefully.',
      };
    }
    
    // For commercial gym with muscle building focus, classic body part split
    if (equipment.includes('commercialGym') && fitnessGoal === 'build-muscle') {
      return WORKOUT_SPLITS.bodyPartSplit;
    }
    
    // Fat loss: PPL x2 for higher frequency and calorie burn
    if (fitnessGoal === 'lose-fat') {
      return {
        ...WORKOUT_SPLITS.pushPullLegs,
        daysPerWeek: 6,
        structure: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'],
        notes:
          'High frequency training for fat loss. Focus on compound movements and progressive overload.',
      };
    }
    
    // Otherwise, recommend PPL run twice per week
    return {
      ...WORKOUT_SPLITS.pushPullLegs,
      daysPerWeek: 6,
      structure: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'],
      notes:
        'Run PPL twice per week for high frequency training. Adjust volume per session.',
    };
  }

  // Default fallback
  return WORKOUT_SPLITS.fullBody;
}

/**
 * Get all available workout splits
 */
export function getAllWorkoutSplits(): WorkoutSplitInfo[] {
  return Object.values(WORKOUT_SPLITS);
}

/**
 * Get specific workout split by type
 */
export function getWorkoutSplit(split: WorkoutSplit): WorkoutSplitInfo {
  return WORKOUT_SPLITS[split];
}

/**
 * Get workout split recommendations based on user profile
 * Returns top 3 recommendations with reasoning
 */
export function getWorkoutSplitRecommendations(
  daysPerWeek: number,
  equipment: EquipmentAvailability[],
  experienceLevel: 'beginner' | 'intermediate' | 'advanced'
): { split: WorkoutSplitInfo; reasoning: string; confidence: number }[] {
  const recommendations: {
    split: WorkoutSplitInfo;
    reasoning: string;
    confidence: number;
  }[] = [];

  // Primary recommendation
  const primarySplit = recommendWorkoutSplit(daysPerWeek, equipment);
  recommendations.push({
    split: primarySplit,
    reasoning: `Best match for ${daysPerWeek} days per week with your equipment`,
    confidence: 95,
  });

  // Secondary recommendations based on experience
  if (experienceLevel === 'beginner') {
    recommendations.push({
      split: WORKOUT_SPLITS.fullBody,
      reasoning: 'Ideal for building a foundation with compound movements',
      confidence: 85,
    });
  }

  if (
    experienceLevel === 'intermediate' &&
    daysPerWeek >= 4 &&
    equipment.includes('commercialGym')
  ) {
    recommendations.push({
      split: WORKOUT_SPLITS.pushPullLegsAccessory,
      reasoning: 'Great for adding volume to weak points',
      confidence: 80,
    });
  }

  if (
    experienceLevel === 'advanced' &&
    daysPerWeek >= 5 &&
    equipment.includes('commercialGym')
  ) {
    recommendations.push({
      split: WORKOUT_SPLITS.bodyPartSplit,
      reasoning: 'Maximum volume per muscle group for hypertrophy',
      confidence: 90,
    });
  }

  // Add upper/lower as alternative if not already included
  if (
    daysPerWeek === 4 &&
    !recommendations.find((r) => r.split.split === 'upperLower')
  ) {
    recommendations.push({
      split: WORKOUT_SPLITS.upperLower,
      reasoning: 'Balanced frequency and recovery',
      confidence: 75,
    });
  }

  // Return top 3 unique recommendations
  const uniqueRecs = recommendations.filter(
    (rec, index, self) =>
      index === self.findIndex((r) => r.split.split === rec.split.split)
  );

  return uniqueRecs.slice(0, 3);
}

/**
 * Validate workout split selection
 */
export function isValidWorkoutSplit(value: string): value is WorkoutSplit {
  return [
    'fullBody',
    'upperLower',
    'pushPullLegs',
    'pushPullLegsAccessory',
    'bodyPartSplit',
    'activeRecovery',
  ].includes(value);
}

/**
 * Get equipment requirements for a specific workout split
 */
export function getEquipmentRequirements(
  split: WorkoutSplit
): EquipmentAvailability[] {
  const requirements: Record<WorkoutSplit, EquipmentAvailability[]> = {
    fullBody: ['bodyweight', 'dumbbells'],
    upperLower: ['dumbbells', 'homeGym'],
    pushPullLegs: ['dumbbells', 'homeGym', 'commercialGym'],
    pushPullLegsAccessory: ['homeGym', 'commercialGym'],
    bodyPartSplit: ['commercialGym'],
    activeRecovery: ['bodyweight'],
  };

  return requirements[split];
}

/**
 * Calculate recommended volume (sets per week) per muscle group
 * Based on workout split and training frequency
 */
export function getRecommendedVolumePerMuscle(
  split: WorkoutSplit
): Record<string, { min: number; max: number }> {
  // Volume ranges are in sets per week per muscle group
  const volumeRanges: Record<WorkoutSplit, Record<string, { min: number; max: number }>> = {
    fullBody: {
      chest: { min: 10, max: 15 },
      back: { min: 10, max: 15 },
      legs: { min: 12, max: 18 },
      shoulders: { min: 8, max: 12 },
      arms: { min: 8, max: 12 },
    },
    upperLower: {
      chest: { min: 12, max: 18 },
      back: { min: 12, max: 18 },
      legs: { min: 14, max: 20 },
      shoulders: { min: 10, max: 14 },
      arms: { min: 10, max: 14 },
    },
    pushPullLegs: {
      chest: { min: 12, max: 18 },
      back: { min: 12, max: 18 },
      legs: { min: 14, max: 20 },
      shoulders: { min: 10, max: 15 },
      arms: { min: 10, max: 15 },
    },
    pushPullLegsAccessory: {
      chest: { min: 14, max: 20 },
      back: { min: 14, max: 20 },
      legs: { min: 16, max: 22 },
      shoulders: { min: 12, max: 16 },
      arms: { min: 12, max: 18 },
    },
    bodyPartSplit: {
      chest: { min: 16, max: 22 },
      back: { min: 16, max: 22 },
      legs: { min: 18, max: 24 },
      shoulders: { min: 14, max: 18 },
      arms: { min: 14, max: 20 },
    },
    activeRecovery: {
      chest: { min: 0, max: 0 },
      back: { min: 0, max: 0 },
      legs: { min: 0, max: 0 },
      shoulders: { min: 0, max: 0 },
      arms: { min: 0, max: 0 },
    },
  };

  return volumeRanges[split];
}

/**
 * Format workout split for display
 */
export function formatWorkoutSplit(split: WorkoutSplitInfo): string {
  return `${split.name} (${split.daysPerWeek} days/week)`;
}
