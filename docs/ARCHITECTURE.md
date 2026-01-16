# FitTrack AI - Architecture Diagrams

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     FitTrack AI Application                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              UI Layer (React Native)                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │  │
│  │  │Onboarding│  │Dashboard │  │ Workout  │            │  │
│  │  │  Screens │  │  Screen  │  │ Tracker  │ ...        │  │
│  │  └──────────┘  └──────────┘  └──────────┘            │  │
│  └───────────────────────────────────────────────────────┘  │
│                         ↓                                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           Service Layer (Business Logic)              │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │  │
│  │  │    Logic     │  │   Workout    │  │  Exercise  │ │  │
│  │  │  Controller  │  │   History    │  │  Service   │ │  │
│  │  │  (TDEE/Macro)│  │   Service    │  │            │ │  │
│  │  └──────────────┘  └──────────────┘  └────────────┘ │  │
│  └───────────────────────────────────────────────────────┘  │
│                         ↓                                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Data Layer (SQLite)                       │  │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  │  │
│  │  │Users │  │Exer- │  │Pro-  │  │Work- │  │Sets  │  │  │
│  │  │Table │  │cises │  │grams │  │outs  │  │Table │  │  │
│  │  └──────┘  └──────┘  └──────┘  └──────┘  └──────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow: Onboarding

```
User Input (Height, Weight, Age, Gender, Body Type)
              ↓
    BodyComposition Utility
    (Maps visual type → BF%)
              ↓
       Logic Controller
   ┌─────────────────────┐
   │ Calculate BMR       │ (Mifflin-St Jeor)
   │ Calculate TDEE      │ (BMR × Activity)
   │ Calculate Macros    │ (Body comp aware)
   │ Recommend Split     │ (Days + Equipment)
   └─────────────────────┘
              ↓
     Store in SQLite
         (users table)
              ↓
    Navigate to Dashboard
```

---

## 💪 Data Flow: Workout Tracking

```
User starts workout from Template/Program
              ↓
    Load Exercise List
              ↓
    For each exercise:
    ┌───────────────────────────────────────┐
    │ 1. Query Last Performance             │
    │    (WorkoutHistoryService)            │
    │                                        │
    │ 2. Display in SetInput Component      │
    │    "Last time: 60kg × 12 reps"        │
    │                                        │
    │ 3. User inputs: Weight, Reps, RPE     │
    │                                        │
    │ 4. Check if beats previous            │
    │    (didBeatRecord())                  │
    │                                        │
    │ 5. Save to workout_sets table         │
    │                                        │
    │ 6. Show celebration if PR! 🎉        │
    └───────────────────────────────────────┘
              ↓
    Complete Workout
              ↓
    Calculate total volume
              ↓
    Save workout_logs entry
              ↓
    Update weekly counter
```

---

## 🧠 Logic Controller Flow

```
calculateUserMetrics(biometrics, goals)
        ↓
┌───────────────────┐
│ Step 1: BMR       │
│ Mifflin-St Jeor   │
└───────────────────┘
        ↓
┌───────────────────┐
│ Step 2: TDEE      │
│ BMR × Activity    │
└───────────────────┘
        ↓
┌───────────────────┐
│ Step 3: Adjust    │
│ Cut: -500 cal     │
│ Bulk: +300 cal    │
└───────────────────┘
        ↓
┌───────────────────────────────────┐
│ Step 4: Calculate Macros          │
│                                    │
│ Protein: Body comp (1.6-2.2g/kg) │
│ Fat: 25-35% calories              │
│ Carbs: Remaining calories         │
└───────────────────────────────────┘
        ↓
┌───────────────────────────────────┐
│ Step 5: Recommend Split           │
│                                    │
│ Based on: Days/week + Equipment   │
└───────────────────────────────────┘
        ↓
    Return CalculatedMetrics
```

---

## 🗄️ Database Relationships

```
┌─────────────┐
│    users    │
│ (profile)   │
└──────┬──────┘
       │
       │ 1:N
       │
┌──────┴───────────┐
│  workout_logs    │
│  (sessions)      │
└──────┬───────────┘
       │
       │ 1:N
       │
┌──────┴───────────┐         ┌──────────────────────────────┐
│  workout_sets    │────N:1──│  exercises (502 total)       │
│  (individual)    │         │  - exerciseId (unique)       │
└──────────────────┘         │  - name                      │
                              │  - gifUrl (4 resolutions)    │
                              │  - targetMuscles[]           │
                              │  - bodyParts[]               │
                              │  - equipments[]              │
                              │  - secondaryMuscles[]        │
                              │  - instructions[]            │
                              │  - is_custom (boolean)       │
                              │  - user_id (nullable FK)     │
                              │  - created_at                │
                              │                              │
                              │  Seeded: 502 (is_custom=0)   │
                              │  Custom: User-added (is_custom=1) │
                              └──────────────────────────────┘

┌─────────────────┐
│    programs     │
│  (multi-week)   │
│  - Loaded from  │
│    JSON seeds   │
└────────┬────────┘
         │
         │ 1:N
         ↓
┌─────────────────┐
│  program_weeks  │
│  program_exer.  │
└─────────────────┘

┌─────────────────┐
│workout_templates│
│ (single-session)│
│  - Loaded from  │
│    JSON seeds   │
└────────┬────────┘
         │
         │ 1:N
         ↓
┌─────────────────┐
│ template_exer.  │
└─────────────────┘

┌─────────────────┐         ┌─────────────┐
│active_programs  │────1:1──│    users    │
│  (user's plan)  │         │             │
└─────────────────┘         └─────────────┘
```

---

## 📱 Screen Navigation Flow

```
App Launch
    ↓
Is onboarded?
    ├─ NO → Onboarding Flow
    │       ├─ Welcome
    │       ├─ Biometrics
    │       ├─ Body Composition ⭐
    │       ├─ Goals
    │       ├─ Activity Level
    │       ├─ Equipment
    │       └─ Summary
    │           ↓
    │       Save to DB
    │           ↓
    └─ YES → Dashboard (Home)
                ↓
        ┌───────┴───────┐
        │               │
    Programs        Templates
        │               │
        └───────┬───────┘
                │
        Start Workout
                ↓
        Workout Session
                ↓
        Complete & Save
                ↓
        History Updated
```

---

## 🎨 Component Hierarchy

```
App
├── (tabs)
│   ├── index (Dashboard)
│   │   ├── MacroCard
│   │   ├── WorkoutStreakWidget
│   │   └── QuickActionButton
│   │
│   ├── programs
│   │   ├── ProgramCard[]
│   │   └── ProgramDetail
│   │       └── WeekBreakdown
│   │
│   ├── templates
│   │   └── TemplateCard[]
│   │
│   ├── history
│   │   ├── WorkoutLogCard[]
│   │   └── ExerciseHistory
│   │       └── VolumeChart
│   │
│   └── profile
│       ├── BiometricsDisplay
│       └── SettingsSection
│
├── (onboarding)
│   ├── BiometricsScreen
│   ├── BodyCompositionScreen ⭐
│   └── SummaryScreen
│
└── (workout)
    ├── SessionScreen
    │   ├── ExerciseCard
    │   └── SetInput ⭐
    │       ├── PreviousPerformance
    │       ├── WeightInput
    │       ├── RepsInput
    │       └── RPESelector
    │
    └── ExerciseDemoModal
        └── GifPlayer
```

---

## 🔄 State Management Flow

```
┌─────────────────────────────────────────────────────┐
│                  React Context API                   │
├─────────────────────────────────────────────────────┤
│                                                       │
│  UserContext                                         │
│  ├─ Profile (biometrics, goals)                     │
│  ├─ Calculated Metrics (TDEE, macros)               │
│  └─ Preferences (units, theme)                      │
│                                                       │
│  WorkoutContext                                      │
│  ├─ Active Workout Session                          │
│  ├─ Current Exercise                                │
│  └─ Completed Sets                                  │
│                                                       │
│  ProgramContext                                      │
│  ├─ Active Program                                  │
│  ├─ Current Week                                    │
│  └─ Progress                                        │
│                                                       │
└─────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Architecture (Future)

```
┌─────────────────────────────────────────────────────┐
│              Mobile Clients                          │
│     ┌─────────┐    ┌─────────┐    ┌─────────┐     │
│     │   iOS   │    │ Android │    │   Web   │     │
│     └────┬────┘    └────┬────┘    └────┬────┘     │
│          │              │              │            │
└──────────┼──────────────┼──────────────┼───────────┘
           │              │              │
           │              │              │
    ┌──────┴──────────────┴──────────────┴──────┐
    │         Local SQLite Database              │
    │         (Offline-First)                    │
    └────────────────────────────────────────────┘
                        │
                        │ (Future: Optional Sync)
                        ↓
    ┌────────────────────────────────────────────┐
    │            Cloud Backend (Future)          │
    │  ┌──────────────┐    ┌──────────────┐    │
    │  │  Firebase/   │    │   OpenAI     │    │
    │  │  Supabase    │    │   Vision API │    │
    │  └──────────────┘    └──────────────┘    │
    └────────────────────────────────────────────┘
```

---

## 📈 Progressive Overload Visualization

```
Workout Session Timeline:

Exercise: Barbell Bench Press

Set 1:  ┌────────────────────────────────┐
        │ Previous: 60kg × 10 reps       │ ← Query from DB
        │ Current:  62.5kg × 10 reps     │ ← User input
        │ ✅ NEW RECORD! +25 volume      │ ← Calculated
        └────────────────────────────────┘

Set 2:  ┌────────────────────────────────┐
        │ Previous: 60kg × 10 reps       │
        │ Current:  62.5kg × 9 reps      │
        │ ✅ NEW RECORD! +12.5 volume    │
        └────────────────────────────────┘

Set 3:  ┌────────────────────────────────┐
        │ Previous: 60kg × 9 reps        │
        │ Current:  62.5kg × 8 reps      │
        │ ✅ NEW RECORD! +10 volume      │
        └────────────────────────────────┘

Total Volume: 1,687.5 kg (Previous: 1,620 kg)
Progress: +67.5 kg (+4.2%) 📈
```

---

## 🎯 Key Performance Indicators (KPIs)

```
User Engagement
    ├─ Onboarding Completion Rate: Target >80%
    ├─ Daily Active Users (DAU): Target 40%+
    ├─ Workout Completion Rate: Target 70%+
    └─ Average Session Duration: 25-45 min

Technical Performance
    ├─ App Crash Rate: <1%
    ├─ Database Query Time: <50ms
    ├─ Screen Load Time: <300ms
    └─ Bundle Size: <25MB

User Success Metrics
    ├─ Workouts per Week: Match goal (3-6)
    ├─ Progressive Overload: 70%+ beat records
    ├─ Program Completion: 60%+ finish
    └─ User Retention (30 days): 50%+
```

---

## 🔮 Future Architecture Additions

```
Current: Offline-First
        ↓
    Local SQLite

Future: Hybrid
        ↓
┌───────────────────┐
│  Local SQLite     │ (Primary)
│  (Instant access) │
└────────┬──────────┘
         │
         │ Sync when online
         ↓
┌───────────────────┐
│  Cloud Backend    │ (Backup + Multi-device)
│  (Firebase/       │
│   Supabase)       │
└───────────────────┘

Additional Features:
├─ AI Meal Scanner (OpenAI Vision)
├─ Social Feed (Backend API)
├─ Advanced Analytics (Cloud Processing)
└─ Multi-device Sync (Real-time DB)
```

---

**Legend:**
- ⭐ = Core/Critical Component
- → = Data Flow
- ├─ = Hierarchical Relationship
- 1:N = One-to-Many Relationship
- N:1 = Many-to-One Relationship

**Note:** All service, type, and utility imports use top-level folders (e.g., `services/`, `types/`, `database/`) rather than a `src/` parent folder.

---

## 📚 Exercise Database Structure

### Available Data Files

```
exercisedb/
├── exercises.json (502 exercises)
├── bodyParts.json (10 body parts)
├── equipments.json (20+ equipment types)
├── muscles.json (50+ specific muscles)
└── gifs_XXXxXXX/ (4 resolution folders)
    ├── gifs_180x180/  (mobile/thumbnail)
    ├── gifs_360x360/  (standard)
    ├── gifs_720x720/  (high quality)
    └── gifs_1080x1080/ (premium)
```

### Exercise JSON Schema

```json
{
  "exerciseId": "3eGE2JC",           // Unique identifier
  "name": "dumbbell front raise",   // Exercise name
  "gifUrl": "3eGE2JC.gif",          // Filename (available in all resolutions)
  "targetMuscles": ["delts"],       // Primary muscles worked
  "bodyParts": ["shoulders"],       // Body region
  "equipments": ["dumbbell"],       // Required equipment
  "secondaryMuscles": [             // Supporting muscles
    "biceps",
    "trapezius"
  ],
  "instructions": [                 // Step-by-step guide
    "Step:1 Stand with your feet shoulder-width apart...",
    "Step:2 Keeping your arms straight...",
    "Step:3 Pause for a moment at the top...",
    "Step:4 Repeat for the desired number of repetitions."
  ]
}
```

### Body Parts Categories (10 total)
- neck
- shoulders
- chest
- back
- upper arms
- lower arms
- waist
- upper legs
- lower legs
- cardio

### Equipment Types (20+ available)
- bodyweight / assisted
- dumbbell
- barbell / olympic barbell
- kettlebell
- cable
- resistance band
- medicine ball
- stability ball / bosu ball
- smith machine
- sled machine
- leverage machine
- trap bar
- ez barbell
- wheel roller
- stationary bike / elliptical machine / stepmill machine
- and more...

### Target Muscles Examples
- delts (shoulders)
- glutes
- calves
- quads
- hamstrings
- pecs (chest)
- lats (back)
- biceps / triceps
- abs / core
- traps
- and 40+ more specific muscles

### Usage in App

```typescript
// Query exercises by target muscle (includes custom)
const shoulderExercises = await ExerciseService.getByTargetMuscles(['delts']);

// Query by equipment availability
const dumbbellExercises = await ExerciseService.getByEquipment(['dumbbell', 'bodyweight']);

// Get only user's custom exercises
const myExercises = await ExerciseService.getUserExercises(userId);

// Create custom exercise
await ExerciseService.createCustomExercise({
  name: 'My Special Cable Fly',
  targetMuscles: ['pecs'],
  bodyParts: ['chest'],
  equipments: ['cable'],
  instructions: ['Step:1 Set cable height...'],
  userId: currentUserId
});

// Load appropriate GIF resolution
const gifPath = exercise.is_custom && exercise.customImageUrl
  ? exercise.customImageUrl
  : `exercisedb/gifs_360x360/${exercise.gifUrl}`;

// Display instructions
exercise.instructions.map(step => (
  <Text>{step.replace('Step:', 'Step ')}</Text>
));
```

---

## 📦 Programs & Templates Architecture

### Data-Driven Approach

Programs and templates are **stored as JSON files** and loaded into the database on initialization. This approach offers:

✅ **Flexibility** - Easy to add/modify without code changes  
✅ **Scalability** - Future: Users can create custom programs  
✅ **Portability** - JSON can be imported/exported  
✅ **Version Control** - Track changes to programs over time

### Program JSON Schema

```json
{
  "id": "chest-hypertrophy-8wk",
  "name": "Chest Hypertrophy Blast",
  "description": "8-week chest-focused program...",
  "durationWeeks": 8,
  "difficulty": "intermediate",
  "targetMuscles": ["pecs", "delts", "triceps"],
  "equipments": ["barbell", "dumbbell", "cable"],
  "weeks": [
    {
      "weekNumber": 1,
      "phase": "Foundation",
      "workoutDays": [
        {
          "dayNumber": 1,
          "name": "Chest & Triceps",
          "exercises": [
            {
              "exerciseId": "3eGE2JC",  // Reference to exercises.json
              "sets": 4,
              "reps": "8-12",
              "restSeconds": 120,
              "rpe": 7,
              "notes": "Focus on form"
            }
          ]
        }
      ]
    }
  ]
}
```

### Template JSON Schema

```json
{
  "id": "full-body-reset",
  "name": "Full Body Reset",
  "description": "50-minute beginner-friendly workout",
  "durationMin": 50,
  "difficulty": "beginner",
  "targetMuscles": ["full body"],
  "equipments": ["dumbbell", "bodyweight"],
  "exercises": [
    {
      "exerciseId": "2Qh2J1e",
      "order": 1,
      "sets": 3,
      "reps": "12-15",
      "restSeconds": 90,
      "rpe": 6,
      "isSuperset": false,
      "supersetWith": null
    }
  ]
}
```

### Database Tables

**programs** table:
- id (PK)
- name
- description
- duration_weeks
- difficulty
- created_at

**program_weeks** table:
- id (PK)
- program_id (FK)
- week_number
- phase_name

**program_exercises** table:
- id (PK)
- program_week_id (FK)
- exercise_id (FK → exercises.exerciseId)
- day_number
- order
- sets, reps, rest_seconds, rpe

**workout_templates** table:
- id (PK)
- name
- description
- duration_min
- difficulty

**template_exercises** table:
- id (PK)
- template_id (FK)
- exercise_id (FK → exercises.exerciseId)
- order
- sets, reps, rest_seconds, rpe
- is_superset, superset_with

### Seeding Flow

```
App Initialization
        ↓
Load exercises.json → exercises table (502 rows, is_custom=false)
        ↓
Load programs/*.json → programs + program_weeks + program_exercises tables
        ↓
Load templates/*.json → workout_templates + template_exercises tables
        ↓
Database Ready
        ↓
User adds custom exercises → exercises table (is_custom=true, user_id=X)
```

### Custom Exercise Flow

```
User Profile → "My Custom Exercises"
        ↓
    Add New Exercise
        ↓
    Fill Form:
    - Name (required)
    - Target muscles (multi-select)
    - Body parts (multi-select)
    - Equipment (multi-select)
    - Instructions (text)
    - Optional: Upload image
        ↓
    Save → exercises table
    (is_custom=true, user_id=current_user)
        ↓
    Exercise Picker shows:
    [502 seeded + user's custom]
        ↓
    Can be used in:
    - Workout sessions
    - Custom programs
    - Custom templates
```
