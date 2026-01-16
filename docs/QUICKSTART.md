# FitTrack AI - Quick Start Guide

## 🚀 Setup Instructions

### 1. Install Required Dependencies

```bash
# Install SQLite
npx expo install expo-sqlite

# Install AsyncStorage
npx expo install @react-native-async-storage/async-storage

# Install File System (for accessing exercise GIFs)
npx expo install expo-file-system
```

**Note:** The exercise database is already included in `exercisedb/` with:
- 502 exercises in `exercises.json`
- Supporting data: bodyParts.json, equipments.json, muscles.json
- GIFs in 4 resolutions (180x180, 360x360, 720x720, 1080x1080)

### 2. Update tsconfig.json

Add path aliases for clean imports:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/types/*": ["./types/*"],
      "@/components/*": ["./components/*"],
      "@/services/*": ["./services/*"],
      "@/database/*": ["./database/*"],
      "@/utils/*": ["./utils/*"],
      "@/data/*": ["./data/*"],
      "@/screens/*": ["./screens/*"]
    }
  }
}
```

### 3. Initialize Database on App Start

In your root `app/_layout.tsx`:

```typescript
import { useEffect } from 'react';
import { initializeDatabase } from '@/database/init';

export default function RootLayout() {
  useEffect(() => {
    // Initialize database on app start
    initializeDatabase()
      .then(() => console.log('✅ Database ready with 502 exercises'))
      .catch((error) => console.error('❌ Database init failed:', error));
  }, []);

  return (
    // Your layout code
  );
}
```

### 4. File Structure Checklist

Ensure these directories exist:

```
types/          ✅ Created
services/       ✅ Created
database/       ✅ Created
data/
  ├── programs/   ✅ Created
  └── templates/  ✅ Created
utils/          ✅ Created
context/        ✅ Created
components/
  └── workout/    (Create this)
screens/
  └── onboarding/ ✅ Created
exercisedb/     ✅ Pre-existing (502 exercises)
```

### 5. Test the Logic Controller

Create a test file to verify calculations:

```typescript
// test-logic.ts
import { calculateUserMetrics } from '@/services/LogicController';

const biometrics = {
  height: 180,        // cm
  weight: 80,         // kg
  age: 25,
  gender: 'male' as const,
  bodyComposition: 'athletic' as const,
  unitSystem: 'metric' as const,
};

const goals = {
  goal: 'bulk' as const,
  activityLevel: 'moderately-active' as const,
  daysPerWeek: 4,
  equipment: ['commercial-gym'],
};

const metrics = calculateUserMetrics(biometrics, goals);
console.log('📊 Calculated Metrics:', metrics);

// Expected output:
// BMR: ~1800-1900 calories
// TDEE: ~2800 calories
// Target: ~3100 calories (bulk)
// Protein: ~144g (1.8g per kg)
// Carbs: ~400g
// Fat: ~85g
```

### 6. Run the App

```bash
# Start Expo dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

---

## 📊 Verify Database Seeding

After first launch, check the database:

```typescript
import { getDatabase } from '@/src/database/init';

const db = getDatabase();

// Check exercises
const exerciseCount = await db.getFirstAsync(
  'SELECT COUNT(*) as count FROM exercises'
);
console.log(`Exercises seeded: ${exerciseCount.count}`); // Should be 502

// Check programs
const programCount = await db.getFirstAsync(
  'SELECT COUNT(*) as count FROM programs'
);
console.log(`Programs seeded: ${programCount.count}`); // Should be 3

// Check templates
const templateCount = await db.getFirstAsync(
  'SELECT COUNT(*) as count FROM workout_templates'
);
console.log(`Templates seeded: ${templateCount.count}`); // Should be 4
```

---

## 🎯 Next Steps

### Implement Onboarding Flow

1. Create screens in `app/(onboarding)/`
2. Use `BodyCompositionScreen.tsx` as a template
3. Collect user data and call `calculateUserMetrics()`
4. Save to database:

```typescript
import { getDatabase } from '@/src/database/init';
import { calculateUserMetrics } from '@/src/services/LogicController';

const metrics = calculateUserMetrics(biometrics, goals);

const db = getDatabase();
await db.runAsync(
  `INSERT INTO users (
    id, created_at, updated_at,
    height, weight, age, gender, body_composition, unit_system,
    fitness_goal, activity_level, days_per_week, equipment,
    bmr, tdee, target_calories, protein_grams, carbs_grams, fat_grams,
    estimated_body_fat, recommended_split, onboarding_completed, preferences
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [
    'user-1',
    Date.now(),
    Date.now(),
    biometrics.height,
    biometrics.weight,
    biometrics.age,
    biometrics.gender,
    biometrics.bodyComposition,
    biometrics.unitSystem,
    goals.goal,
    goals.activityLevel,
    goals.daysPerWeek,
    JSON.stringify(goals.equipment),
    metrics.bmr,
    metrics.tdee,
    metrics.targetCalories,
    metrics.proteinGrams,
    metrics.carbsGrams,
    metrics.fatGrams,
    metrics.estimatedBodyFat,
    metrics.recommendedSplit,
    1,
    JSON.stringify({ darkMode: false, notifications: true }),
  ]
);
```

### Build Workout Tracker

1. Create `app/(workout)/session.tsx`
2. Use `SetInput.tsx` component
3. Query previous performance:

```typescript
import { getLastPerformance } from '@/src/services/WorkoutHistoryService';

const previousSet = await getLastPerformance('user-1', 'exercise-id');
```

4. Save completed sets:

```typescript
await db.runAsync(
  `INSERT INTO workout_sets (
    id, workout_log_id, exercise_id, set_number, weight, reps, rpe, completed_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  [
    generateId(),
    workoutLogId,
    exerciseId,
    setNumber,
    weight,
    reps,
    rpe,
    Date.now(),
  ]
);
```

---

## 🐛 Common Issues

### Issue: "Cannot find module 'expo-sqlite'"

**Solution:**
```bash
npx expo install expo-sqlite
npm start -- --clear
```

### Issue: Database not seeding

**Solution:**
```typescript
import { resetDatabase } from '@/src/database/init';

// Development only!
await resetDatabase();
```

### Issue: Type errors with JSON imports

**Solution:** Add to `expo-env.d.ts`:
```typescript
declare module "*.json" {
  const value: any;
  export default value;
}
```

---

## 📚 Resources

- **Complete Roadmap:** `docs/TASKS.md`
- **Implementation Guide:** `docs/IMPLEMENTATION.md`
- **Type Definitions:** `src/types/`
- **Exercise Database:** `exercisedb/exercises.json`

---

## ✅ Checklist Before Development

- [ ] Dependencies installed
- [ ] Database initialized
- [ ] Exercises seeded (502 total)
- [ ] Programs seeded (3 total)
- [ ] Templates seeded (4 total)
- [ ] LogicController tested
- [ ] Path aliases configured
- [ ] TypeScript strict mode enabled

---

## 🎉 You're Ready!

The foundation is complete. Start building screens and connecting the pieces!

**Priority Order:**
1. Onboarding flow (collect user data)
2. Home screen (display calculated metrics)
3. Workout session screen (core experience)
4. Program selection screen
5. History and analytics

Good luck! 💪
