/**
 * User Profile and Biometrics Types
 * Defines the structure for user data, body composition, and fitness goals
 */

/**
 * User's biological sex
 */
export type Gender = 'male' | 'female' | 'other';

/**
 * User's fitness goal
 */
export type FitnessGoal = 'bulk' | 'cut' | 'maintain';

/**
 * Visual body composition categories for body fat estimation
 */
export type BodyComposition = 
  | 'skinny'      // M: 8-12%, F: 18-22%
  | 'skinnyFat'   // M: 15-20%, F: 25-30%
  | 'average'     // M: 18-24%, F: 28-35%
  | 'athletic'    // M: 10-15%, F: 20-25%
  | 'overweight'  // M: 25-30%, F: 35-40%
  | 'obese';      // M: 30%+, F: 40%+

/**
 * Activity level multipliers for TDEE calculation
 */
export type ActivityLevel = 
  | 'sedentary'         // 1.2 - Desk job, minimal exercise
  | 'lightlyActive'     // 1.375 - Light exercise 1-3 days/week
  | 'moderatelyActive'  // 1.55 - Moderate exercise 3-5 days/week
  | 'veryActive'        // 1.725 - Hard exercise 6-7 days/week
  | 'extremelyActive';  // 1.9 - Physical job + hard exercise

/**
 * Available equipment for workouts
 */
export type Equipment = 
  | 'none'          // Bodyweight only
  | 'dumbbells'     // Dumbbells available
  | 'bands'         // Resistance bands
  | 'homeGym'       // Home gym setup
  | 'commercial';   // Full commercial gym access

/**
 * User's biometric measurements
 */
export interface Biometrics {
  /** Height in centimeters */
  heightCm: number;
  /** Weight in kilograms */
  weightKg: number;
  /** Age in years */
  age: number;
  /** Biological sex */
  gender: Gender;
  /** Visual body composition category */
  bodyComposition: BodyComposition;
  /** Estimated body fat percentage (calculated from bodyComposition) */
  bodyFatPercentage: number;
}

/**
 * User's fitness goals and preferences
 */
export interface Goals {
  /** Primary fitness goal */
  fitnessGoal: FitnessGoal;
  /** Activity level for TDEE calculation */
  activityLevel: ActivityLevel;
  /** Days per week committed to training (1-7) */
  daysPerWeek: number;
  /** Available equipment */
  equipment: Equipment[];
}

/**
 * Calculated nutritional targets
 */
export interface MacroTargets {
  /** Total Daily Energy Expenditure (calories) */
  tdee: number;
  /** Target calories based on goal (TDEE ± adjustment) */
  targetCalories: number;
  /** Protein target in grams */
  proteinGrams: number;
  /** Fat target in grams */
  fatGrams: number;
  /** Carbohydrate target in grams */
  carbsGrams: number;
}

/**
 * Complete user profile
 */
export interface UserProfile {
  /** Unique user identifier */
  id: string;
  /** User's full name */
  name: string;
  /** User's email (optional) */
  email?: string;
  /** Profile photo URL (optional) */
  photoUrl?: string;
  /** Biometric data */
  biometrics: Biometrics;
  /** Fitness goals and preferences */
  goals: Goals;
  /** Calculated macro targets */
  macroTargets: MacroTargets;
  /** Recommended workout split based on days/week and equipment */
  recommendedSplit: string;
  /** Currently active program ID (nullable) */
  activeProgramId?: string;
  /** Account creation timestamp */
  createdAt: Date;
  /** Last profile update timestamp */
  updatedAt: Date;
}

/**
 * Onboarding progress state
 */
export interface OnboardingState {
  /** Current step in onboarding (1-7) */
  currentStep: number;
  /** Biometrics data (partial during onboarding) */
  biometrics?: Partial<Biometrics>;
  /** Goals data (partial during onboarding) */
  goals?: Partial<Goals>;
  /** Whether onboarding is complete */
  isComplete: boolean;
}
