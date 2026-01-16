# FitTrack AI - Comprehensive Implementation Guide

## 🎯 Project Overview

**FitTrack AI** is a fully-featured mobile fitness application built with React Native (Expo) and TypeScript. The app provides personalized workout plans, intelligent macro tracking, and progressive overload tracking with a seamless user experience.

### Tech Stack Selected

- **Framework:** React Native with Expo (~54.0)
- **Language:** TypeScript 5.9
- **Navigation:** Expo Router (File-based routing)
- **Database:** Expo SQLite (Local storage)
- **State Management:** React Context + Hooks
- **Exercise Database:** 502 pre-seeded exercises from JSON with GIFs in 4 resolutions

---

## 📁 Project Structure

```
fitterme-app/
├── app/                          # Expo Router screens
│   ├── (tabs)/                   # Tab-based navigation
│   │   ├── index.tsx            # Home/Dashboard
│   │   ├── programs.tsx         # Programs library
│   │   ├── history.tsx          # Workout history
│   │   └── profile.tsx          # User profile
│   ├── (onboarding)/            # Onboarding flow
│   └── (workout)/               # Workout session screens
├── types/                       # TypeScript type definitions
│   ├── user.types.ts            # User, biometrics, goals
│   ├── exercise.types.ts        # Exercises, logs, sets
│   ├── program.types.ts         # Programs, templates, splits
│   └── nutrition.types.ts       # Macros, TDEE, meals
├── services/                    # Business logic
│   ├── LogicController.ts       # 🧠 TDEE & Macro calculations
│   └── WorkoutHistoryService.ts # Progressive overload tracking
├── database/                    # SQLite setup
│   ├── schema.ts                # Database schema
│   └── init.ts                  # Database initialization & seeding
├── data/                        # Seed data
│   ├── programs/                # Default programs
│   └── templates/               # Workout templates
├── utils/                       # Utility functions
│   └── bodyComposition.ts       # Body comp mapping
├── components/                  # React components
│   └── workout/
│       └── SetInput.tsx         # 💪 Core workout tracker component
├── screens/
│   └── onboarding/
│       └── BodyCompositionScreen.tsx
├── exercisedb/                  # 📚 Exercise database (pre-existing)
│   ├── exercises.json           # 502 exercises with full details
│   ├── bodyParts.json           # 10 body part categories
│   ├── equipments.json          # 20+ equipment types
│   ├── muscles.json             # 50+ specific muscles
│   ├── gifs_180x180/            # Mobile/thumbnail GIFs
│   ├── gifs_360x360/            # Standard resolution GIFs
│   ├── gifs_720x720/            # HD GIFs
│   └── gifs_1080x1080/          # Full HD GIFs
│       └── onboarding/
│           └── BodyCompositionScreen.tsx
├── exercisedb/                  # Exercise database (502 exercises)
│   ├── exercises.json
│   ├── bodyParts.json
│   ├── equipments.json
│   └── gifs_*/                  # Exercise GIF demonstrations
└── docs/
    └── TASKS.md                 # 📋 Complete product roadmap
```

---

## 🚀 Getting Started

### Prerequisites

```bash
Node.js 18+ and npm
Expo CLI
```

### Installation

```bash
# Install dependencies
npm install

# Install SQLite for Expo
npx expo install expo-sqlite

# Install AsyncStorage
npx expo install @react-native-async-storage/async-storage

# Start development server
npm start
```

### First Run

1. **Database Initialization:** On first launch, the app will:
   - Create SQLite tables
   - Seed 502 exercises from JSON
   - Seed 3 default programs
   - Seed 4 workout templates

2. **Onboarding:** New users will be guided through:
   - Biometrics input (height, weight, age, gender)
   - Visual body composition selection
   - Goal setting (bulk, cut, maintain)
   - Activity level
   - Equipment availability
   - Days per week

---

## 🧠 Core Features

### 1. The Logic Engine (The "Brain")

**File:** `src/services/LogicController.ts`

#### TDEE Calculation (Mifflin-St Jeor Equation)

```typescript
// Men: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5
// Women: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161
// TDEE = BMR × Activity Multiplier
```

#### Activity Multipliers
- Sedentary: 1.2
- Lightly Active: 1.375
- Moderately Active: 1.55
- Very Active: 1.725
- Extremely Active: 1.9

#### Goal Adjustments
- Cut: -500 calories
- Maintain: 0 calories
- Bulk: +300-400 calories

#### Macro Calculation

**Priority Hierarchy:**
1. **Protein:** Based on body composition (1.6-2.2g per kg)
   - Skinny Fat / Obese: 2.0-2.2g/kg (high)
   - Athletic / Average: 1.8g/kg (moderate)
   - Skinny / Bulk: 1.6-1.8g/kg (standard)

2. **Fat:** 25-35% of calories (0.8-1.2g per kg)

3. **Carbs:** Remaining calories
   - Adjusted based on body composition and activity level
   - Higher carbs for athletic/active users
   - Lower carbs for cutting/sedentary users

#### Body Composition Mapping

**File:** `src/utils/bodyComposition.ts`

| Body Type | Male BF% | Female BF% | Protein Priority |
|-----------|----------|------------|------------------|
| Skinny | 8-12% | 18-22% | Moderate |
| Skinny Fat | 15-20% | 25-30% | High |
| Average | 18-24% | 28-35% | Moderate |
| Athletic | 10-15% | 20-25% | Moderate |
| Overweight | 25-30% | 35-40% | High |
| Obese | 30%+ | 40%+ | Highest |

#### Workout Split Recommendation

Based on days per week and equipment:

- **1-2 days:** Full Body
- **3 days:** Full Body or Push/Pull/Legs
- **4 days:** Upper/Lower
- **5 days:** Push/Pull/Legs + Upper
- **6 days:** Push/Pull/Legs (x2)
- **7 days:** Active Recovery Recommended

---

### 2. The Content System (Pre-Loaded Data)

#### A. Exercise Database (502 Exercises)

**Source:** `exercisedb/exercises.json`

Each exercise includes:
- Exercise ID
- Name
- GIF URL (multiple resolutions)
- Target muscles (primary)
- Secondary muscles
- Body parts worked
- Required equipment
- Step-by-step instructions

**Database Table:** `exercises`

#### B. Default Programs (3 Programs)

1. **Chest-Focused Hypertrophy** (8 weeks)
   - File: `src/data/programs/chestHypertrophy.ts`
   - Split: Push/Pull/Legs
   - Frequency: 5 days/week
   - Phases: Foundation → Volume → Intensity → Deload

2. **Body Sculpting / Glute Focus** (6 weeks)
   - File: `src/data/programs/gluteFocus.ts`
   - Split: Custom (3-4 lower, 1-2 upper)
   - Frequency: 5 days/week
   - Focus: Hip thrusts, squats, lunges, isolation

3. **Strength Training 101** (4 weeks)
   - File: `src/data/programs/strength101.ts`
   - Split: Full Body
   - Frequency: 3 days/week
   - Focus: Squat, Bench, Deadlift, OHP

**Database Table:** `programs`

#### C. Workout Templates (4 Templates)

1. **Full Body Reset** - Beginner-friendly, 45-60 min
2. **Upper Body Power** - Heavy compound lifts, 60-75 min
3. **Arm Blaster** - Superset arm workout, 45 min
4. **Leg Day** - Complete lower body, 60-75 min

**Database Table:** `workout_templates`

---

### 3. The Workout Tracker (Core Loop) 💪

**File:** `src/components/workout/SetInput.tsx`

#### Key Features

1. **Previous Performance Display**
   ```
   Last time: 60kg × 12 reps @ RPE 8
   ```

2. **Input Fields:**
   - Weight (kg/lbs with +/- buttons)
   - Reps (with +/- buttons)
   - RPE (Rate of Perceived Exertion: 6-10)

3. **Progressive Overload Tracking:**
   - Queries last performance from database
   - Calculates volume (weight × reps)
   - Shows "New Record!" banner if current beats previous

4. **Database Storage:**
   - Each set saved to `workout_sets` table
   - Links to `workout_logs` table
   - Indexed by exercise_id for fast history queries

#### Workout History Service

**File:** `src/services/WorkoutHistoryService.ts`

**Key Functions:**

```typescript
// Get last performance for progressive overload
getLastPerformance(userId, exerciseId): Promise<WorkoutSet | null>

// Get best set (highest volume) for PRs
getBestSet(userId, exerciseId): Promise<WorkoutSet | null>

// Get complete exercise history with charts
getExerciseHistory(userId, exerciseId): Promise<ExerciseHistory | null>

// Get workouts completed this week (for goal tracking)
getWorkoutsThisWeek(userId): Promise<number>

// Check if current set beats previous record
didBeatRecord(currentWeight, currentReps, lastPerformance): boolean
```

---

## 📊 Database Schema

### Tables

1. **users** - User profiles and calculated metrics
2. **exercises** - Exercise library (502 exercises)
3. **programs** - Multi-week training programs
4. **workout_templates** - Single-session workouts
5. **workout_logs** - Completed workout sessions
6. **workout_sets** - Individual sets performed
7. **active_programs** - User's currently active program

### Key Indexes

```sql
-- Fast exercise filtering
CREATE INDEX idx_exercises_name ON exercises(name);
CREATE INDEX idx_exercises_equipment ON exercises(equipments);

-- Fast workout history queries
CREATE INDEX idx_workout_logs_user_date ON workout_logs(user_id, workout_date DESC);

-- Progressive overload queries
CREATE INDEX idx_workout_sets_exercise ON workout_sets(exercise_id, completed_at DESC);
```

---

## 🎨 User Interface Components

### Onboarding Flow

**Example:** `src/screens/onboarding/BodyCompositionScreen.tsx`

Features:
- Visual body type selection
- Real-time body fat % estimation
- Personalized recommendations
- Professional, non-judgmental design

### Workout Tracker

**Component:** `src/components/workout/SetInput.tsx`

Features:
- Previous performance display
- Quick increment/decrement buttons
- RPE selector (6-10 scale)
- New record detection and celebration
- Haptic feedback on completion

---

## 🔮 Future Features (TODO Markers)

### AI Meal Scanner Integration

**Location:** `src/types/nutrition.types.ts`

```typescript
// TODO: Future - Meal Scanner Integration
export interface FoodItem {
  // Will be populated by OpenAI Vision API
}

export interface MealLog {
  imageUrl?: string;  // Photo of meal
  // Camera integration will populate this automatically
}
```

**Required:**
- `expo-camera`
- `expo-image-picker`
- OpenAI Vision API integration
- Backend API for food recognition

### Social & Community Features

**Planned Features:**
- Progress posts and sharing
- Follow other users
- Workout challenges
- Leaderboards

### Advanced Analytics

**Planned Features:**
- Volume trends over time
- Fatigue index calculations
- Deload recommendations
- Muscle group balance analysis
- Chart library: react-native-chart-kit or victory-native

---

## 📱 Expo Router Setup

### File-Based Routing

```
app/
├── (tabs)/
│   ├── _layout.tsx          # Tab navigation
│   ├── index.tsx            # Home screen
│   ├── programs.tsx         # Programs library
│   ├── history.tsx          # Workout history
│   └── profile.tsx          # User profile
├── (onboarding)/
│   ├── _layout.tsx          # Onboarding stack
│   ├── welcome.tsx
│   ├── biometrics.tsx
│   ├── body-composition.tsx
│   ├── goals.tsx
│   └── summary.tsx
└── (workout)/
    ├── session.tsx          # Active workout
    ├── log-detail.tsx       # View past workout
    └── exercise-history.tsx # Exercise history & charts
```

---

## 🧪 Testing

### Unit Tests

```bash
# Test LogicController
npm test src/services/LogicController.test.ts

# Test MacroCalculator
npm test src/services/MacroCalculator.test.ts
```

### Integration Tests

- Onboarding flow end-to-end
- Workout session flow (start → log → complete)
- Program selection and initiation

---

## 🚀 Build & Deploy

### Development Build

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web
npm run web
```

### Production Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

---

## 📋 Next Steps

### Immediate Priorities (P0)

1. ✅ Complete data models and types
2. ✅ Implement LogicController (TDEE/Macros)
3. ✅ Create seed data (programs & templates)
4. ✅ Set up database schema and initialization
5. ⏳ Build onboarding flow screens
6. ⏳ Implement workout tracker screen
7. ⏳ Create program/template library screens

### Phase 2 (P1)

8. Implement workout history and analytics
9. Add exercise demo modal with GIFs
10. Create rest timer component
11. Build program progress tracking
12. Add dark mode support

### Phase 3 (P2)

13. Polish UI/UX with animations
14. Add haptic feedback throughout
15. Implement notifications
16. Create empty states and onboarding tooltips

---

## 📚 Documentation

- **Full Task Breakdown:** See `docs/TASKS.md`
- **Type Definitions:** See `src/types/`
- **Database Schema:** See `src/database/schema.ts`
- **Seed Data Examples:** See `src/data/programs/` and `src/data/templates/`

---

## 🎓 Key Concepts

### Progressive Overload

The core principle of strength training. The app tracks:
- Last weight × reps for each exercise
- Automatically suggests beating previous performance
- Celebrates new records with visual feedback

### TDEE (Total Daily Energy Expenditure)

```
TDEE = BMR × Activity Multiplier ± Goal Adjustment
```

Used to calculate daily calorie and macro targets.

### RPE (Rate of Perceived Exertion)

Scale of 1-10 measuring workout intensity:
- 10 = Absolute max effort
- 8-9 = Very hard, 1-2 reps left
- 7 = Challenging, 3 reps left
- 6 = Moderate effort

### Volume

```
Volume = Weight × Reps × Sets
```

Key metric for tracking training load over time.

---

## 🤝 Contributing

When adding new features:

1. Add types in `src/types/`
2. Implement business logic in `src/services/`
3. Update database schema if needed in `src/database/schema.ts`
4. Create UI components in `src/components/`
5. Add screens in `app/` using Expo Router
6. Update `docs/TASKS.md` with progress

---

## 📄 License

This project is part of the FitTrack AI application.

---

## 💡 Tips for Development

1. **SQLite Debugging:** Use Expo's SQLite debugging tools
2. **Type Safety:** Enable strict mode in `tsconfig.json`
3. **Performance:** Use `React.memo` for list items
4. **Testing:** Test calculations with edge cases
5. **UX:** Always show loading states and error boundaries

---

## 🔥 Key Differentiators

1. **Visual Body Composition:** No manual body fat % input
2. **Smart Macros:** Body composition-aware calculations
3. **Progressive Overload:** Built into the core tracking experience
4. **Pre-Loaded Content:** 502 exercises, 3 programs, 4 templates
5. **Offline-First:** All data stored locally in SQLite
6. **Future-Ready:** TODO markers for AI meal scanning

---

**Built with ❤️ using React Native, TypeScript, and Expo**

For questions or support, refer to `docs/TASKS.md` for the complete product roadmap.
