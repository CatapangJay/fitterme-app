# TypeScript Types

This folder contains all TypeScript type definitions for FitTrack AI.

## Files

### user.types.ts
User-related types including:
- `UserProfile` - Complete user profile with biometrics and goals
- `Biometrics` - Height, weight, age, gender, body composition
- `Goals` - Fitness goals, activity level, training schedule
- `MacroTargets` - Calculated TDEE and macro targets
- `BodyComposition` - Visual body types with BF% estimates
- `ActivityLevel` - Activity multipliers for TDEE
- `Equipment` - Available workout equipment

### exercise.types.ts
Exercise and workout tracking types including:
- `Exercise` - Exercise entity with muscles, equipment, instructions
- `WorkoutLog` - Completed workout session
- `WorkoutSet` - Individual set with weight, reps, RPE
- `SetHistory` - Previous performance for progressive overload
- `WorkoutStats` - User's workout statistics
- `PersonalRecord` - PRs for each exercise
- `ExerciseFilters` - Query filters for exercise search

### program.types.ts
Program and template types including:
- `Program` - Multi-week training program
- `ProgramWeek` - Single week within a program
- `WorkoutDay` - Single workout day
- `ProgramExercise` - Exercise with sets/reps/rest
- `WorkoutTemplate` - Single-session workout template
- `ActiveProgram` - User's active program assignment
- `DynamicPlan` - AI-generated workout plan

### nutrition.types.ts
Nutrition calculation types including:
- `MacroResult` - Calculated macros (protein, carbs, fat)
- `TDEEResult` - TDEE calculation result
- `BMRResult` - Basal metabolic rate
- `MacroSummary` - Macro totals (P/C/F/Calories)
- Constants: `ACTIVITY_MULTIPLIERS`, `BODY_FAT_PERCENTAGES`, `GOAL_CALORIE_ADJUSTMENT`

**Future (Phase 9):**
- `FoodItem` - Food/meal item for tracking
- `Meal` - Meal entry with AI scanning
- `DailyNutritionLog` - Daily nutrition tracking

## Usage

Import types using path aliases:

```typescript
import type { UserProfile, Biometrics } from '@types';
import type { Exercise, WorkoutLog } from '@types';
import type { Program, WorkoutTemplate } from '@types';
```

Or import specific files:

```typescript
import type { UserProfile } from '@types/user.types';
import type { Exercise } from '@types/exercise.types';
```

## Type Safety

All types include:
- JSDoc comments for documentation
- Strict null checks
- Branded types where appropriate
- Discriminated unions for state management
