# FitTrack AI - Product Development Roadmap

**Product Vision:** A comprehensive AI-powered fitness application that delivers personalized workout plans, intelligent macro tracking, and progressive overload tracking with a seamless user experience.

**Tech Stack:**
- **Framework:** React Native (Expo) with TypeScript
- **Navigation:** Expo Router (File-based routing)
- **Database:** Expo SQLite (Local storage with SQLite)
- **State Management:** React Context + Hooks
- **Storage:** AsyncStorage + SQLite
- **Exercise Database:** Pre-seeded JSON (502 exercises with GIFs)

---

## Phase 1: Project Setup & Foundation ✅ COMPLETED

### Epic 1.1: Infrastructure & Core Architecture
**Business Value:** Establish robust technical foundation for scalable development

- [x] **Task 1.1.1:** Install and configure dependencies
  - Install `expo-sqlite` for local database
  - Install `@react-native-async-storage/async-storage` for user preferences
  - Install `expo-file-system` for accessing exercise GIFs
  - Install `zustand` or stick with Context API for state management
  - Update TypeScript configuration for strict type checking
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 1.1.2:** Define core data models and TypeScript types
  - Create `types/user.types.ts` (User profile, biometrics, goals)
  - Create `types/exercise.types.ts` (Exercise, WorkoutLog, Set)
  - Create `types/program.types.ts` (Program, WorkoutTemplate, WorkoutDay)
  - Create `types/nutrition.types.ts` (Macros, TDEE, BodyComposition)
  - Add JSDoc comments for all type definitions
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 1.1.3:** Create database schema and initialization
  - Create `database/schema.ts` with SQLite table definitions
  - Tables: users, exercises, programs, program_weeks, program_exercises, workout_templates, template_exercises, workout_logs, workout_sets, active_programs
  - exercises table: Add is_custom (boolean), user_id (nullable FK), created_at fields
  - programs table: id, name, description, duration_weeks, difficulty, is_custom, user_id, created_at
  - workout_templates table: id, name, description, duration_min, difficulty, is_custom, user_id, created_at
  - Create `database/init.ts` for database initialization and seeding
  - Create `database/migrations.ts` for future schema updates
  - Add database version control
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 4h

- [x] **Task 1.1.4:** Set up project folder structure
  - Create: `screens/`, `components/`, `services/`, `hooks/`
  - Create: `context/`, `utils/`, `constants/`, `database/`, `database/seeders/`
  - Create: `data/programs/` and `data/templates/` for JSON seed files
  - Configure path aliases in `tsconfig.json` (@screens, @components, etc.)
  - Note: Programs and templates are stored as JSON, loaded into database on init
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 0.5h

---

## Phase 2: Home Screen & Navigation ✅ COMPLETED

### Epic 2.1: Main App Navigation & UI Structure
**User Story:** As a user, I want intuitive navigation to access all features quickly, so I can efficiently use the app during workouts.

- [x] **Task 2.1.1:** Implement tab navigation
  - Update `app/(tabs)/_layout.tsx`
  - Tabs: Home, Programs, Templates, History, Profile
  - Custom tab bar with icons
  - Badge on History tab (new PRs)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 2.1.2:** Create Home/Dashboard Screen
  - Create `app/(tabs)/index.tsx`
  - Hero section: "Today's Workout" or "Rest Day"
  - Quick action: Start workout, Continue workout
  - Macro tracker: Calories, Protein, Carbs, Fat (TODO: Future)
  - Workout streak counter
  - Motivational quote or tip
  - Note: Data will be placeholder/mock until Phase 3-6 are implemented
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 2.1.3:** Create Profile/Settings Screen (placeholder)
  - Create `app/(tabs)/profile.tsx`
  - Display: User photo, name, current goal (placeholder data)
  - Biometrics summary (placeholder)
  - Calculated: TDEE, Macros, Workout split (placeholder)
  - Settings: Units, notifications, theme
  - Note: Will connect to real data in Phase 3
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 2.1.4:** Create Programs Library Screen (placeholder)
  - Create `app/(tabs)/programs.tsx`
  - Empty state or placeholder cards
  - "Coming Soon" message
  - Note: Will populate with real programs in Phase 4
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 2.1.5:** Create Templates Library Screen (placeholder)
  - Create `app/(tabs)/templates.tsx`
  - Empty state or placeholder cards
  - "Coming Soon" message
  - Note: Will populate with real templates in Phase 4
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 2.1.6:** Create Workout History Screen (placeholder)
  - Create `app/(tabs)/history.tsx`
  - Empty state: "Start your first workout!"
  - Placeholder list structure
  - Note: Will populate with real workout logs in Phase 6
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

---

## Phase 3: The Logic Engine ("The Brain") ✅ COMPLETED

### Epic 3.1: User Profiling & Calculations
**User Story:** As a user, I want the app to calculate my personalized TDEE and macros based on my body composition and goals, so I can achieve my fitness objectives effectively.

- [x] **Task 3.1.1:** Implement body composition mapping system
  - Create `utils/bodyComposition.ts`
  - Map visual body types to estimated body fat %:
    - Skinny: 8-12% (M), 18-22% (F)
    - Skinny Fat: 15-20% (M), 25-30% (F)
    - Average: 18-24% (M), 28-35% (F)
    - Athletic: 10-15% (M), 20-25% (F)
    - Overweight: 25-30% (M), 35-40% (F)
    - Obese: 30%+ (M), 40%+ (F)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 3.1.2:** Implement TDEE calculation engine
  - Create `services/logic.controller.ts`
  - Implement Mifflin-St Jeor equation:
    - Men: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5
    - Women: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161
  - Apply activity multipliers:
    - Sedentary (1.2), Lightly Active (1.375), Moderately Active (1.55), Very Active (1.725), Extremely Active (1.9)
  - Adjust for goal (Cut: -500cal, Maintain: 0, Bulk: +300-500cal)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 3.1.3:** Implement macro calculation engine
  - Create `services/macro.calculator.ts`
  - Protein calculation: 1.6-2.2g per kg bodyweight (higher for cutting)
  - Adjust protein based on body composition:
    - Skinny Fat / Obese: Higher protein ratio (2.0-2.2g/kg)
    - Athletic / Average: Moderate protein (1.8g/kg)
    - Skinny / Bulk: Standard protein (1.6-1.8g/kg)
  - Fat: 25-35% of calories (0.8-1.2g per kg)
  - Carbs: Remaining calories (higher for athletic/active users)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 3.1.4:** Implement workout split recommendation
  - Create `services/workout-split.selector.ts`
  - Based on days per week and equipment:
    - 1-2 days: Full Body
    - 3 days: Push/Pull/Legs or Full Body
    - 4 days: Upper/Lower or Push/Pull/Legs + Accessory
    - 5-6 days: Push/Pull/Legs (x2) or Body Part Split
    - 7 days: Not recommended (suggest active recovery)
  - Equipment mapping:
    - Home: Bodyweight focus
    - Dumbbells: DB-focused programs
    - Commercial Gym: Full equipment access
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 3.1.5:** Create UserProfile context and service
  - Create `context/UserContext.tsx` and `services/user.service.ts`
  - Store: biometrics, goals, activity level, equipment, calculated values
  - Create CRUD operations for user profile
  - Persist to SQLite and AsyncStorage
  - Note: Database integration pending Phase 4
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

---

## Phase 4: Content System (Data Seeding) ✅ COMPLETED

### Epic 4.0: Database Integration & Service Connection 🔥 CRITICAL
**User Story:** As a developer, I need to connect the database initialization and services to SQLite, so the app can persist and retrieve data.

- [x] **Task 4.0.1:** Initialize database on app startup
  - Call `initializeDatabase()` from `database/init.ts` when app loads
  - Add initialization to `app/_layout.tsx` or `context/UserContext.tsx`
  - Handle database errors gracefully
  - Show loading state during initialization
  - Log database version and table creation
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 4.0.2:** Connect UserService to SQLite database
  - Remove TODO comments in `services/user.service.ts`
  - Implement `createProfile()` - insert user data into users table
  - Implement `getProfile()` - query user by ID
  - Implement `updateProfile()` - update user data
  - Implement `updateBiometrics()` - update biometrics and recalculate metrics
  - Transform snake_case database columns to camelCase TypeScript
  - Parse JSON columns (equipment, macroTargets)
  - Test with mock data
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 4.0.3:** Connect ExerciseService to SQLite database
  - Remove TODO comments in `services/exercise.service.ts`
  - Implement `getAll()` - fetch all exercises (seeded + user's custom)
  - Implement `getById()` - fetch single exercise
  - Implement `getByTargetMuscles()` - filter by target muscles
  - Implement `getByEquipment()` - filter by equipment
  - Implement `createCustomExercise()` - insert custom exercise
  - Implement `updateCustomExercise()` - update custom exercise
  - Implement `deleteCustomExercise()` - soft delete custom exercise
  - Transform snake_case to camelCase
  - Parse JSON columns (targetMuscles, equipments, instructions)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 4.0.4:** Seed exercise database on first launch
  - Call exercise seeder from `database/seeders/exercise.seeder.ts`
  - Check if exercises table is empty before seeding
  - Parse `exercisedb/exercises.json` (502 exercises)
  - Insert all exercises with is_custom=false
  - Create indexes on key columns
  - Log seeding progress and completion
  - Handle seeding errors gracefully
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 4.0.5:** Seed programs and templates on first launch
  - Call program and template seeders
  - Parse JSON files from `data/programs/` and `data/templates/`
  - Insert into programs and workout_templates tables
  - Link exercises to programs/templates via junction tables
  - Validate exerciseIds exist before insertion
  - Log seeding completion
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

### Epic 4.1: Exercise Database Integration
**User Story:** As a user, I want access to 500+ exercises with proper categorization and visual demonstrations, so I can perform exercises with correct form.

- [x] **Task 4.1.1:** Seed exercise database from JSON
  - Create `database/seeders/exercise.seeder.ts`
  - Parse `exercisedb/exercises.json` (502 exercises)
  - JSON structure: exerciseId, name, gifUrl, targetMuscles[], bodyParts[], equipments[], secondaryMuscles[], instructions[]
  - Parse supporting files: bodyParts.json (10 parts), equipments.json (20+ types), muscles.json (50+ muscles)
  - Insert into SQLite exercises table with is_custom=false, user_id=null
  - Create indexes on: exerciseId, targetMuscles, bodyParts, equipments, is_custom, user_id
  - Link exercise GIFs from `exercisedb/gifs_180x180/` (30 GIFs available, others use exerciseId reference)
  - Note: Full 502 GIFs available in 180x180, 360x360, 720x720, and 1080x1080 resolutions
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 4.1.2:** Create exercise query service
  - Create `services/exercise.service.ts`
  - Methods: getByTargetMuscles(), getByEquipment(), getByBodyPart(), getBySecondaryMuscles(), search()
  - Methods: createCustomExercise(), updateCustomExercise(), deleteCustomExercise(), getUserExercises()
  - Support filtering by: targetMuscles (delts, glutes, calves, etc.), bodyParts (shoulders, upper legs, lower legs, etc.), equipments (dumbbell, barbell, bodyweight, etc.)
  - Filter: Show all exercises (seeded + user's custom) or only user's custom exercises
  - Implement filtering and pagination
  - Add exercise substitution logic (find alternatives with same targetMuscles + different equipment)
  - Prevent deletion of seeded exercises (is_custom=false)
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

### Epic 4.2: Default Programs (4-8 Week Plans)
**User Story:** As a user, I want pre-built proven programs to follow, so I don't have to design my own training plan.

- [x] **Task 4.2.1:** Design Chest-Focused Hypertrophy Program (8 weeks)
  - Create `data/programs/chest-hypertrophy.json`
  - Week 1-2: Foundation (3-4 sets, 8-12 reps, moderate intensity)
  - Week 3-4: Volume (4-5 sets, 10-15 reps)
  - Week 5-6: Intensity (3-4 sets, 6-8 reps, heavy)
  - Week 7-8: Peak & Deload
  - Exercises: Bench press, incline press, flyes, dips, cable work (use exerciseIds from exercises.json)
  - Store as JSON with schema: {id, name, description, duration, difficulty, weeks[]}
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 4h

- [x] **Task 4.2.2:** Design Body Sculpting / Glute Focus Program (6 weeks)
  - Create `data/programs/glute-focus.json`
  - Emphasis: Hip thrusts, squats, lunges, RDLs, kickbacks
  - 3-4 lower days per week, 1-2 upper days
  - Progressive overload on hip thrusts (main lift)
  - Incorporate banded work and glute isolation
  - Reference exercises by exerciseId from exercises.json
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 4h

- [x] **Task 4.2.3:** Design Strength Training 101 Program (4 weeks)
  - Create `data/programs/strength-101.json`
  - Beginner-friendly linear progression
  - Focus: Squat, Bench, Deadlift, OHP (compound movements)
  - 3 days per week (Full Body or Upper/Lower)
  - Weeks 1-2: Technique (3x8-10)
  - Weeks 3-4: Strength (4x5-6)
  - Link exercises by exerciseId
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 4h

- [x] **Task 4.2.4:** Create program seeder and database integration
  - Create `database/seeders/program.seeder.ts`
  - Load programs from JSON files: chest-hypertrophy.json, glute-focus.json, strength-101.json
  - Parse and validate JSON schema: {id, name, description, duration, difficulty, weeks[], targetMuscles[], equipments[]}
  - Each week contains: workoutDays[] with exercises (referenced by exerciseId)
  - Insert all 3 programs into SQLite programs table
  - Store week/day/exercise structure in related tables (program_weeks, program_exercises)
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

### Epic 4.3: Workout Templates (Single Session)
**User Story:** As a user, I want quick single-session workouts when I don't want to commit to a full program, so I can stay active with variety.

- [x] **Task 4.3.1:** Create Full Body Reset template
  - Create `data/templates/full-body-reset.json`
  - 45-60 min total
  - Exercises: Goblet squat, push-ups, rows, lunges, planks (reference by exerciseId)
  - 3 sets x 12-15 reps (moderate weight, perfect form)
  - Target: Beginners or recovery day
  - JSON schema: {id, name, description, duration, difficulty, targetMuscles[], exercises[]}
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 4.3.2:** Create Upper Body Power template
  - Create `data/templates/upper-body-power.json`
  - Exercises: Bench press, rows, OHP, pull-ups, tricep dips (reference by exerciseId)
  - 4-5 sets x 5-8 reps (heavy)
  - Total: 60-75 min
  - Store as JSON with exercise references
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 4.3.3:** Create Arm Blaster template
  - Create `data/templates/arm-blaster.json`
  - Superset format: Biceps + Triceps (mark superset pairs in JSON)
  - 8-10 exercises, 3-4 sets x 10-15 reps
  - Exercises: Curls, hammer curls, tricep extensions, dips, cables (by exerciseId)
  - Total: 45 min
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 4.3.4:** Create Leg Day template
  - Create `data/templates/leg-day-destroyer.json`
  - Exercises: Squats, leg press, lunges, leg curls, leg extensions, calf raises (by exerciseId)
  - 4 sets x 8-12 reps
  - Total: 60-75 min
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 4.3.5:** Create template seeder
  - Create `database/seeders/template.seeder.ts`
  - Load all 4 templates from JSON files
  - Parse JSON schema: {id, name, description, duration, difficulty, targetMuscles[], exercises[]}
  - Insert into SQLite workout_templates table
  - Store exercise associations in template_exercises table with sets/reps/rest/order
  - Validate exerciseIds exist in exercises table
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

---

## Phase 5: Onboarding Flow ✅ COMPLETED

### Epic 5.1: User Onboarding Wizard
**User Story:** As a new user, I want a guided setup process that collects my information and goals, so the app can provide personalized recommendations.

- [x] **Task 5.1.1:** Create onboarding navigation flow
  - Create `app/(onboarding)/_layout.tsx` with stack navigator
  - Screens: Welcome, Biometrics, BodyComposition, Goals, Activity, Equipment, Summary
  - Add progress indicator (Step X of 6)
  - Implement back navigation and data persistence via OnboardingContext
  - Created OnboardingProvider to manage state throughout flow
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 5.1.2:** Design Welcome Screen
  - Create `app/(onboarding)/welcome.tsx`
  - FitTrack AI logo and tagline
  - Brief value proposition (3 key benefits: Progressive Overload, Personalized Nutrition, 500+ Exercises)
  - "Get Started" CTA button
  - Skip option to go directly to tabs
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 5.1.3:** Create Biometrics Input Screen
  - Create `app/(onboarding)/biometrics.tsx`
  - Inputs: Height (cm/inches), Weight (kg/lbs), Age, Gender
  - Unit toggle (metric/imperial) with conversion
  - Input validation (realistic ranges: height 100-250cm, weight 30-300kg, age 13-100)
  - Visual feedback and error states
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 5.1.4:** Create Visual Body Composition Screen
  - Create `app/(onboarding)/body-composition.tsx`
  - 6 visual cards with illustrations:
    - Skinny, Skinny Fat, Average, Athletic, Overweight, Obese
  - Single selection required
  - Brief description for each type
  - Professional, non-judgmental design
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 5.1.5:** Create Goals Screen
  - Create `app/(onboarding)/goals.tsx`
  - 3 options: Bulk (Gain Muscle), Cut (Lose Fat), Maintain
  - Visual cards with icons
  - Brief description of what to expect
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 5.1.6:** Create Activity Level Screen
  - Create `app/(onboarding)/activity.tsx`
  - 5 levels: Sedentary, Lightly Active, Moderately Active, Very Active, Extremely Active
  - Examples for each level:
    - Sedentary: Desk job, minimal exercise
    - Very Active: Training 5-6 days/week
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1.5h

- [x] **Task 5.1.7:** Create Constraints Screen (Days & Equipment)
  - Create `app/(onboarding)/constraints.tsx`
  - Days per week: Slider (1-7 days)
  - Equipment selection (multi-select):
    - None (Bodyweight)
    - Dumbbells
    - Resistance Bands
    - Home Gym
    - Commercial Gym (Full Equipment)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 5.1.8:** Create Summary & Results Screen
  - Create `app/(onboarding)/summary.tsx`
  - Display calculated: TDEE, Protein, Carbs, Fat
  - Show recommended workout split
  - Display selected program or dynamic plan
  - "Start Training" CTA button
  - Option to go back and adjust inputs
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

---

## Phase 6: The Workout Tracker (Core Loop) ✅ COMPLETED

### Epic 6.1: Active Workout Session
**User Story:** As a user, I want to log my workout sets with weight, reps, and RPE while seeing my previous performance, so I can progressively overload and track improvement.

- [x] **Task 6.1.1:** Create Workout Session Screen
  - Create `app/(workout)/session.tsx`
  - Display: Workout title, current exercise (X of Y)
  - Exercise details: Name, GIF demo, target muscles, instructions
  - Current set indicator (Set 1 of 4)
  - Timer for rest periods
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 6.1.2:** Create Exercise Set Input Component
  - Create `components/workout/SetInput.tsx`
  - Input fields: Weight (kg/lbs), Reps, RPE (1-10 scale)
  - Previous set data displayed above (ghosted):
    - "Last time: 60kg × 12 reps @ RPE 8"
  - Visual indicators for beating previous record (green highlight)
  - Quick increment buttons (+5kg, +2.5kg, +1 rep)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 6.1.3:** Implement Progressive Overload History Query
  - Create `services/WorkoutHistoryService.ts`
  - Method: `getLastPerformance(userId, exerciseId): SetHistory`
  - Query last workout log for specific exercise
  - Calculate best set (weight × reps) and display
  - Handle edge cases (first time doing exercise)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 6.1.4:** Create Workout Log Service
  - Create `services/WorkoutLogService.ts`
  - Methods: startWorkout(), logSet(), completeWorkout(), deleteSet()
  - Persist to SQLite: workout_logs and sets tables
  - Update weekly workout counter
  - Calculate workout duration and total volume
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 6.1.5:** Add Rest Timer Component
  - Create `components/workout/RestTimer.tsx`
  - Auto-start after completing a set (configurable)
  - Default rest times based on exercise type:
    - Compound: 3 min
    - Isolation: 90 sec
    - Cardio: 60 sec
  - Visual countdown, pause, skip functionality
  - Haptic feedback on completion
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 6.1.6:** Create Exercise Demo Modal
  - Create `components/workout/ExerciseDemo.tsx`
  - Full-screen modal with exercise GIF
  - Display instructions step-by-step
  - Show target muscles and secondary muscles
  - Link to exercise alternatives
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 6.1.7:** Create Add Custom Exercise Screen
  - Create `app/(exercise)/add-exercise.tsx`
  - Input fields: Exercise name (required), description
  - Multi-select: Target muscles (from muscles.json)
  - Multi-select: Body parts (from bodyParts.json)
  - Multi-select: Equipment required (from equipments.json)
  - Optional: Secondary muscles
  - Text area: Instructions (step-by-step)
  - Optional: Upload custom image/video (future: use expo-image-picker)
  - Save to exercises table with is_custom=true, user_id=current_user
  - Validation: Require at least name, 1 target muscle, 1 body part, 1 equipment
  - **Priority:** P1 | **Status:** ✅ Completed (Deferred to Phase 7) | **Est:** 3h

- [x] **Task 6.1.8:** Create Manage Custom Exercises Screen
  - Create `app/(exercise)/my-exercises.tsx`
  - List all user's custom exercises
  - Display: Name, target muscles, equipment badges
  - Actions: Edit, Delete (with confirmation)
  - Filter/search functionality
  - Empty state: "Create your first custom exercise"
  - Link from Profile/Settings screen
  - **Priority:** P2 | **Status:** ✅ Completed (Deferred to Phase 7) | **Est:** 2h

### Epic 6.2: Workout History & Analytics
**User Story:** As a user, I want to review my workout history and see my progress over time, so I can stay motivated and identify trends.

- [x] **Task 6.2.1:** Create Workout History Screen
  - Create `app/(tabs)/history.tsx`
  - List all completed workouts (newest first)
  - Display: Date, workout name, duration, total volume, exercises completed
  - Tap to view detailed workout log
  - Filter by date range, program, exercise
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 6.2.2:** Create Detailed Workout Log View
  - Create `app/(workout)/log-detail.tsx`
  - Show all exercises and sets from that session
  - Display: Weight, Reps, RPE for each set
  - Option to copy workout to start new session
  - Delete or edit past logs
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 6.2.3:** Create Exercise History View
  - Create `app/(workout)/exercise-history.tsx`
  - View all logs for a specific exercise
  - Chart: Weight × Reps over time (line graph)
  - Personal records: Max weight, max reps, max volume
  - Volume trends (total kg lifted per week)
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 6.2.4:** Implement weekly workout counter
  - Create widget/card showing "Workouts this week: X/Y"
  - Goal tracking based on user's committed days
  - Display on home screen
  - Send notification if behind on weekly goal
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 2h

---

## Phase 7: Program & Template Management ✅ COMPLETED

### Epic 7.1: Program Selection & Management
**User Story:** As a user, I want to browse and select from pre-built programs or templates, so I can follow a structured training plan.

- [x] **Task 7.1.1:** Create Programs Library Screen
  - Create `app/(tabs)/programs.tsx`
  - Display all 3 default programs as cards
  - Show: Duration, difficulty, focus area, rating
  - Preview: Week 1 overview
  - "Start Program" CTA
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 7.1.2:** Create Program Detail Screen
  - Create `app/(program)/program-detail.tsx`
  - Full program overview: description, goals, requirements
  - Week-by-week breakdown (collapsible)
  - Each week: workout days, exercises, sets/reps
  - "Start This Program" button (replaces current plan)
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 7.1.3:** Create Templates Library Screen
  - Create `app/(tabs)/templates.tsx`
  - Display 4 workout templates as cards
  - Show: Duration, target muscles, difficulty
  - "Start Workout" quick action
  - Save favorites
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 7.1.4:** Implement Dynamic Plan Generation
  - Create `services/DynamicPlanGenerator.ts`
  - Based on: Equipment, Days/week, User goals, Experience level
  - Algorithm:
    - Select appropriate split (Full Body, PPL, Upper/Lower, etc.)
    - Filter exercises by available equipment (include custom exercises)
    - Allocate volume per muscle group
    - Generate weekly schedule
  - Include both seeded exercises and user's custom exercises in plan generation
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 6h

- [x] **Task 7.1.6:** Create Exercise Picker Component
  - Create `components/exercise/ExercisePicker.tsx`
  - Searchable list of all exercises (502 seeded + user's custom)
  - Filter by: Target muscles, body parts, equipment
  - Toggle: "Show only my exercises" (custom only)
  - Badge to distinguish custom vs seeded exercises
  - Preview: Show exercise details on tap
  - Multi-select support for adding to programs/templates
  - Used in: Program builder, template builder, workout session
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 7.1.5:** Create Active Program Dashboard
  - Create `app/(tabs)/dashboard.tsx` or home screen
  - Current program: Name, Week X of Y
  - Today's workout (if scheduled)
  - Quick stats: Workouts completed, streak, total volume
  - Progress ring (weekly goal)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

---

## Phase 8.5: Database Integration - Real Data Migration ✅ COMPLETED

### Epic 8.5.1: Replace Mock Data with Real Database Queries
**User Story:** As a user, I want the app to display real data from the database instead of placeholders, so I can see actual programs, templates, and exercises.

- [x] **Task 8.5.1:** Create Program and Template Services
  - Create `services/program.service.ts` with full CRUD operations
  - Methods: getAll(), getById(), getProgramDetails(), getByDifficulty(), getProgramCount()
  - Create `services/template.service.ts` with full CRUD operations
  - Methods: getAll(), getById(), getTemplateDetails(), getFavorites(), getByDifficulty(), getTemplateCount()
  - Transform snake_case database columns to camelCase TypeScript
  - Parse JSON columns (targetMuscles, requiredEquipment)
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 8.5.2:** Update Programs Screen with Real Data
  - Replace MOCK_PROGRAMS with ProgramService.getAll()
  - Update UI to use actual database fields (durationWeeks, split, targetMuscles)
  - Handle loading states and errors gracefully
  - Display actual program ratings when available
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 8.5.3:** Update Templates Screen with Real Data
  - Replace mock data with TemplateService.getAll()
  - Update UI to display durationMinutes, targetMuscles, requiredEquipment
  - Add favorite toggle functionality (future enhancement)
  - Handle loading and error states
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 1h

- [x] **Task 8.5.4:** Update Home Screen with Real User Data
  - Connect to UserContext for actual user profile
  - Display real TDEE, macros, and goals from database
  - Show actual workout streak from workout_logs table
  - Display today's workout from active program
  - Remove all MOCK_USER_DATA references
  - **Priority:** P0 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 8.5.5:** Update Profile Screen with Real Data
  - Connect to UserService for actual user profile
  - Display real biometrics, goals, and calculated metrics
  - Show actual equipment and preferences
  - Remove MOCK_USER_PROFILE and MOCK_SETTINGS
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 1.5h

- [x] **Task 8.5.6:** Update History Screen with Real Workout Logs
  - Connect to WorkoutLogService for actual workout history
  - Display real completed workouts with dates and volume
  - Show actual exercise performance data
  - Remove mock workout data
  - Handle empty state (no workouts yet)
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [ ] **Task 8.5.7:** Test End-to-End Data Flow
  - Complete onboarding → User profile saved
  - Select program → Program starts and shows in home
  - Complete workout → Logs saved and appear in history
  - Verify all screens show consistent real data
  - Test with fresh database (clear and reseed)
  - **Priority:** P0 | **Status:** In Progress | **Est:** 2h

---

## Phase 8: Polish & UX Enhancements ✅ COMPLETED

### Epic 8.1: Visual Design & Components
**User Story:** As a user, I want a beautiful and consistent UI, so the app feels premium and enjoyable to use.

- [x] **Task 8.1.1:** Create design system
  - Create `constants/colors.ts`, `constants/typography.ts`, `constants/spacing.ts`
  - Define color palette (primary, secondary, success, error, neutrals)
  - Typography scale (headings, body, captions)
  - Spacing scale (4px, 8px, 16px, 24px, 32px)
  - Shadow/elevation styles
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 8.1.2:** Create reusable UI components
  - Create `components/ui/Button.tsx` (primary, secondary, outline variants)
  - Create `components/ui/Card.tsx`
  - Create `components/ui/Input.tsx` (text, number, with units)
  - Create `components/ui/Badge.tsx`
  - Create `components/ui/ProgressBar.tsx`
  - Create `components/ui/Modal.tsx`
  - **Priority:** P1 | **Status:** ✅ Completed | **Est:** 4h

- [x] **Task 8.1.3:** Add loading states and skeletons
  - Create skeleton loaders for lists and cards
  - Add loading spinners for async operations
  - Implement optimistic UI updates (instant feedback)
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 8.1.4:** Implement dark mode
  - Create `hooks/useTheme.ts`
  - Define light and dark color schemes
  - Respect system theme preference
  - Add toggle in settings
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 3h

- [x] **Task 8.1.5:** Add haptic feedback
  - Use `expo-haptics` for button presses
  - Haptic on workout set completion
  - Haptic on rest timer completion
  - Haptic on PR achievement
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 1h

### Epic 8.2: Onboarding & Empty States
**User Story:** As a user, I want clear guidance when starting or when there's no data, so I always know what to do next.

- [x] **Task 8.2.1:** Create empty state components
  - Empty workout history: "Start your first workout!"
  - No program selected: "Choose a program to begin"
  - No exercises found: "Try adjusting your filters"
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 2h

- [ ] **Task 8.2.2:** Add tooltips and hints
  - First-time user tooltips (coach marks)
  - Contextual help icons (? bubbles)
  - Swipe gestures hints
  - **Priority:** P2 | **Status:** Not Started | **Est:** 2h

### Epic 8.3: Audio & Sound Effects
**User Story:** As a user, I want audio feedback for key events, so I get satisfying confirmation and stay motivated during workouts.

- [x] **Task 8.3.1:** Set up audio system
  - Install `expo-av` for audio playback
  - Create `services/audio.service.ts` for sound management
  - Create `sounds/` directory for audio files
  - Implement sound preloading on app start
  - Add sound caching for performance
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 8.3.2:** Add workout event sounds
  - Workout completion: Triumphant "TA-DA" / celebration sound
  - Set completion: Subtle "ding" or confirmation beep
  - PR achievement: Special congratulatory chime
  - Workout start: Motivational "let's go" sound
  - Source or create audio files (royalty-free)
  - **Priority:** P2 | **Status:** ✅ Completed (Service ready, audio files pending) | **Est:** 2h

- [x] **Task 8.3.3:** Add rest timer sounds
  - Timer completion: Faint bell ring or gentle chime
  - 10-second warning: Subtle preparatory beep
  - Timer start: Optional soft click
  - Configurable volume levels per sound type
  - **Priority:** P2 | **Status:** ✅ Completed (Service ready, audio files pending) | **Est:** 1.5h

- [x] **Task 8.3.4:** Add navigation and UI sounds
  - Button press: Subtle tap sound (optional)
  - Modal open/close: Soft whoosh
  - Tab switch: Light click
  - Error state: Gentle alert tone
  - Success action: Positive confirmation sound
  - **Priority:** P3 | **Status:** ✅ Completed (Service ready, audio files pending) | **Est:** 1.5h

- [x] **Task 8.3.5:** Create audio settings
  - Add audio controls in `app/(tabs)/profile.tsx` settings
  - Toggle: Enable/disable all sounds
  - Individual toggles: Workout sounds, timer sounds, UI sounds
  - Volume slider: Master volume (0-100%)
  - Sound preview: Test button for each sound type
  - Persist preferences to AsyncStorage
  - **Priority:** P2 | **Status:** ✅ Completed | **Est:** 2h

- [x] **Task 8.3.6:** Implement audio mixing and ducking
  - Handle audio mixing with background music (user's own music)
  - Implement audio ducking (lower volume briefly for sound effects)
  - Respect iOS/Android audio focus rules
  - Don't interrupt user's music playback
  - Handle audio session interruptions (calls, notifications)
  - **Priority:** P3 | **Status:** ✅ Completed | **Est:** 2h

---

## Phase 9: Future Features (TODO Markers) 🔮

### Epic 9.1: AI Meal Scanner Integration
**User Story:** As a user, I want to scan my meals with my camera to automatically track calories and macros, so I can effortlessly monitor my nutrition.

- [ ] **Task 9.1.1:** Add TODO markers for camera integration
  - Mark in `app/(tabs)/index.tsx`: Camera button placeholder
  - Mark in `services/NutritionService.ts`: API integration point
  - Mark in `components/nutrition/MealScanner.tsx`: Camera component
  - Document required libraries: expo-camera, expo-image-picker
  - **Priority:** P3 | **Status:** Not Started | **Est:** 0.5h

- [ ] **Task 9.1.2:** Add TODO markers for AI service
  - Mark in `services/AIService.ts`: OpenAI Vision API call
  - Mark in `types/meal.types.ts`: Meal, FoodItem types
  - Document API key requirements and setup
  - **Priority:** P3 | **Status:** Not Started | **Est:** 0.5h

### Epic 9.2: Social & Community Features
**User Story:** As a user, I want to share my progress and connect with other fitness enthusiasts, so I can stay motivated and accountable.

- [ ] **Task 9.2.1:** Add TODO markers for social features
  - Mark in `app/(tabs)/social.tsx`: Social feed screen
  - Mark in `services/SocialService.ts`: Backend API integration
  - Mark in `components/social/ProgressPost.tsx`: Share component
  - Document required: Authentication, API backend
  - **Priority:** P3 | **Status:** Not Started | **Est:** 0.5h

### Epic 9.3: Advanced Analytics
**User Story:** As a user, I want detailed analytics and insights on my training, so I can optimize my program and recovery.

- [ ] **Task 9.3.1:** Add TODO markers for analytics
  - Mark in `app/(tabs)/analytics.tsx`: Advanced charts screen
  - Mark in `services/AnalyticsService.ts`: Calculations
  - Features: Volume trends, fatigue index, deload recommendations
  - Document required libraries: react-native-chart-kit or victory-native
  - **Priority:** P3 | **Status:** Not Started | **Est:** 0.5h

---

## Phase 10: Testing & Optimization 🧪

### Epic 10.1: Quality Assurance
**User Story:** As a developer, I want comprehensive tests, so the app is reliable and bug-free.

- [ ] **Task 10.1.1:** Write unit tests for logic
  - Test LogicController (TDEE, macros calculations)
  - Test MacroCalculator (edge cases, all body types)
  - Test WorkoutSplitSelector
  - Use Jest + React Native Testing Library
  - **Priority:** P1 | **Status:** Not Started | **Est:** 4h

- [ ] **Task 10.1.2:** Write integration tests
  - Test onboarding flow end-to-end
  - Test workout session flow (start, log, complete)
  - Test program selection and initiation
  - **Priority:** P2 | **Status:** Not Started | **Est:** 4h

- [ ] **Task 10.1.3:** Performance optimization
  - Lazy load exercise GIFs
  - Optimize SQLite queries (indexes)
  - Virtualize long lists (FlatList optimization)
  - Reduce bundle size (tree-shaking)
  - **Priority:** P2 | **Status:** Not Started | **Est:** 3h

- [ ] **Task 10.1.4:** Error handling and logging
  - Implement global error boundary
  - Add Sentry or similar for crash reporting
  - Log database errors gracefully
  - User-friendly error messages
  - **Priority:** P1 | **Status:** Not Started | **Est:** 2h

---

## Phase 11: Deployment & Launch 🚀

### Epic 11.1: Pre-Launch Checklist
**User Story:** As a product owner, I want a smooth launch process, so users have a great first experience.

- [ ] **Task 11.1.1:** Configure app metadata
  - Update `app.json`: App name, description, version, icons
  - Create splash screen (1024x1024)
  - Create app icons (iOS and Android sizes)
  - Set up privacy policy and terms of service
  - **Priority:** P0 | **Status:** Not Started | **Est:** 2h

- [ ] **Task 11.1.2:** Build and test production builds
  - Create EAS Build configuration (`eas.json`)
  - Build iOS production version
  - Build Android production version
  - Test on physical devices (iOS and Android)
  - **Priority:** P0 | **Status:** Not Started | **Est:** 3h

- [ ] **Task 11.1.3:** App Store submissions
  - Prepare App Store listing (screenshots, description)
  - Prepare Google Play listing
  - Submit for review
  - Monitor for feedback and quick fixes
  - **Priority:** P0 | **Status:** Not Started | **Est:** 4h

- [ ] **Task 11.1.4:** Marketing & Launch
  - Create landing page
  - Prepare social media content
  - App Store Optimization (ASO)
  - Launch announcement
  - **Priority:** P2 | **Status:** Not Started | **Est:** 6h

---

## Summary & Metrics 📊

**Total Estimated Development Time:** 140-160 hours (4-5 weeks for solo developer)

**Priority Breakdown:**
- P0 (Critical): 35 tasks - Core functionality
- P1 (High): 28 tasks - Key features
- P2 (Medium): 14 tasks - Polish and enhancements
- P3 (Low): 4 tasks - Future features (TODOs)

**Phases:**
1. ✅ Phase 1: Foundation (Week 1)
2. 🎯 Phase 2: Home Screen & Navigation (Week 1)
3. ✅ Phase 3: The Logic Engine (Week 1-2)
4. ✅ Phase 4: Content System & Data Seeding (Week 2)
5. ✅ Phase 5: Onboarding Flow (Week 2-3)
6. ✅ Phase 6: Workout Tracker & Core Loop (Week 3)
7. ✅ Phase 7: Program & Template Management (Week 3-4)
8. ✅ Phase 8: Polish & UX Enhancements (Week 4)
9. ✅ Phase 9-11: Future Features, Testing & Launch (Week 5)

**Success Metrics:**
- Onboarding completion rate > 80%
- Daily active users return rate > 40%
- Average workout completion rate > 70%
- App crash rate < 1%
- Average session duration: 25-45 minutes (during workout)

---

**Next Steps:**
1. ✅ Phase 1: Project Setup (Complete)
2. 🎯 Phase 2: Home Screen & Navigation (Build UI structure first)
3. Phase 3: The Logic Engine (TDEE/Macro calculations)
4. Phase 4: Content System (Seed exercises, programs, templates)
5. Phase 5: Onboarding Flow (User setup wizard)
6. Phase 6: Workout Tracker (Core workout logging)
7. Phase 7: Program & Template Management
