---
applyTo: "**"
---
# FitTrack AI - Coding Standards

## Project Architecture
- **No `src/` folder**: Import from top-level folders (`services/`, `types/`, `database/`, `components/`)
- **Offline-first**: All features work without network connection
- **Tech stack**: React Native 0.81.5, Expo SDK 54, TypeScript 5.9, SQLite (expo-sqlite 16.0)
- **Navigation**: Expo Router 6.0 with file-based routing in `/app/`
- **State**: React Context API (no Redux)

## Import Conventions
```typescript
// ✅ Correct imports
import { ExerciseService } from 'services/exercise.service';
import { Exercise } from 'types/exercise.types';
import { db } from 'database';
import { ThemedView } from 'components/themed-view';

// ❌ Never use src/
import { ExerciseService } from 'src/services/exercise.service';
```

## Database (SQLite)
- **Always use parameterized queries** to prevent SQL injection
- Use **snake_case** for table/column names: `workout_logs`, `target_muscles`, `user_id`
- Use **camelCase** in TypeScript: `workoutLogs`, `targetMuscles`, `userId`
- Wrap multi-statement operations in **transactions** with `db.withTransactionAsync()`
- Store arrays/objects as **JSON strings** in TEXT columns
- Parse JSON columns when transforming database rows to TypeScript types

```typescript
// ✅ Parameterized query
await db.executeSqlAsync('SELECT * FROM exercises WHERE id = ?', [exerciseId]);

// ❌ SQL injection risk
await db.executeSqlAsync(`SELECT * FROM exercises WHERE id = '${exerciseId}'`);

// ✅ Transaction for multiple operations
await db.withTransactionAsync(async () => {
  await db.executeSqlAsync('INSERT INTO workout_logs ...');
  await db.executeSqlAsync('INSERT INTO workout_sets ...');
});

// ✅ JSON parsing
const exercise = {
  ...row,
  targetMuscles: JSON.parse(row.target_muscles),
  equipments: JSON.parse(row.equipments)
};
```

## Service Layer
- Use **static methods** for stateless operations
- Return `null` for not-found instead of throwing errors
- Always wrap database operations in **try-catch** blocks
- Transform **snake_case** database columns to **camelCase** TypeScript
- Log errors with contextual information: `console.error('ServiceName.methodName error:', error)`

```typescript
export class ExerciseService {
  static async getById(id: string): Promise<Exercise | null> {
    try {
      const result = await db.executeSqlAsync('SELECT * FROM exercises WHERE id = ?', [id]);
      if (result.rows.length === 0) return null;
      return this.transformRow(result.rows[0]);
    } catch (error) {
      console.error('ExerciseService.getById error:', error);
      throw new Error(`Failed to fetch exercise: ${error.message}`);
    }
  }
}
```

## TypeScript
- Use **strict mode** (enabled in tsconfig.json)
- Define **explicit return types** for functions
- Use **interfaces** for object shapes, **types** for unions/intersections
- Import types from `/types/` folder
- Avoid `any` - use proper types or `unknown`

```typescript
// ✅ Explicit types
interface ExerciseCardProps {
  exercise: Exercise;
  onPress: (id: string) => void;
}

type Difficulty = 'beginner' | 'intermediate' | 'advanced';

async function getExercise(id: string): Promise<Exercise | null> { }
```

## React Native Components
- Use **ThemedView** and **ThemedText** from `components/` for consistent styling
- Use **IconSymbol** from `components/ui/icon-symbol` for SF Symbols
- Use **FlatList** for lists with more than 10 items
- Memoize expensive operations with **useMemo** and **useCallback**
- Use **React.memo** for components that re-render frequently

```typescript
import { ThemedView } from 'components/themed-view';
import { ThemedText } from 'components/themed-text';
import { IconSymbol } from 'components/ui/icon-symbol';

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{exercise.name}</ThemedText>
      <IconSymbol name="dumbbell.fill" size={24} />
    </ThemedView>
  );
}
```

## Navigation (Expo Router)
- Use `router.push()` for navigation
- Use `router.replace()` when user shouldn't go back (e.g., after onboarding)
- Pass params via `pathname` and `params` object
- Access params with `useLocalSearchParams<{ id: string }>()`

```typescript
import { router, useLocalSearchParams } from 'expo-router';

// Navigate
router.push('/workout-session');
router.push({ pathname: '/exercise/[id]', params: { id: exerciseId } });

// Access params
const { id } = useLocalSearchParams<{ id: string }>();
```

## Exercise Database
- **502 pre-seeded exercises** in `exercisedb/exercises.json`
- Reference exercises by **exerciseId** (e.g., "3eGE2JC")
- Custom exercises have `is_custom = 1` and `user_id` foreign key
- GIF resolutions: 180px, 360px, 720px, 1080px in `exercisedb/gifs_XXXxXXX/`
- Always include `userId` parameter to include user's custom exercises

```typescript
// Query exercises
const exercises = await ExerciseService.getAll(userId); // Seeded + custom
const chestExercises = await ExerciseService.getByTargetMuscles(['pecs']);
const homeExercises = await ExerciseService.getByEquipment(['dumbbell', 'bodyweight']);

// GIF path
const resolution = Platform.isPad ? '720x720' : '360x360';
const gifPath = `exercisedb/gifs_${resolution}/${exercise.gifUrl}`;
```

## Calculations (TDEE & Macros)
- Use **Mifflin-St Jeor equation** for BMR calculations
- Activity multipliers: sedentary (1.2) to extremelyActive (1.9)
- Goal adjustments: cut (-500), maintain (0), bulk (+300)
- Protein varies by body composition: 1.6-2.2 g/kg
- All calculation logic in `services/logic.controller.ts`

```typescript
// BMR (Males)
BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5

// TDEE
TDEE = BMR × activityMultiplier

// Adjusted calories
targetCalories = TDEE + goalAdjustment
```

## Progressive Overload
- Calculate volume as `weight_kg × reps`
- Compare current set to last performance via `WorkoutHistoryService.getLastPerformance()`
- Store `beat_previous` flag (0 or 1) in `workout_sets` table
- Show celebration UI when user beats previous record

## Naming Conventions
- **PascalCase**: Components, interfaces, types (`ExerciseCard`, `UserProfile`)
- **camelCase**: Variables, functions, methods (`totalVolume`, `calculateMacros`)
- **snake_case**: Database tables/columns (`workout_logs`, `target_muscles`)
- **UPPER_SNAKE_CASE**: Constants (`DATABASE_VERSION`, `MAX_SETS`)

## Error Handling
- Wrap all async operations in **try-catch**
- Log errors with context: `console.error('ServiceName.method error:', error)`
- Show user-friendly error messages with `Alert.alert()`
- Implement error boundaries in React components
- Re-throw errors in services after logging

## Performance
- Use **FlatList** with `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`
- Memoize expensive calculations with **useMemo**
- Memoize callbacks with **useCallback**
- Use **React.memo** for pure components
- Keep database queries under 50ms
- Use indexes on frequently queried columns

## Task Handling
- Ensure that there are no errors in the code before marking tasks complete
- Mark phases/tasks as **DONE** when fully completed
- Use `// TODO:` comments for incomplete features
- Update `docs/TASKS.md` with development progress
- Reference related files with relative paths in comments
- Whenever a new functionality is added, ensure corresponding tasks are created if not already present