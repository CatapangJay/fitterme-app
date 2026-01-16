# Phase Structure Update

**Date:** January 12, 2026  
**Change:** Reorganized phases to prioritize UI/Navigation first

---

## New Phase Order

### ✅ Phase 1: Project Setup & Foundation
**Status:** Complete  
**Focus:** Infrastructure, types, database schema

**Completed:**
- Dependencies installed (expo-sqlite, async-storage, expo-file-system)
- TypeScript types defined (user, exercise, program, nutrition)
- Database schema created (11 tables)
- Project structure organized with path aliases

---

### 🎯 Phase 2: Home Screen & Navigation (NEW PRIORITY)
**Status:** Next Up  
**Focus:** Build app UI structure with placeholder content

**Tasks:**
- Implement tab navigation (Home, Programs, Templates, History, Profile)
- Create Home/Dashboard screen with placeholders
- Create Profile/Settings screen with mock data
- Create Programs Library screen (empty state)
- Create Templates Library screen (empty state)
- Create Workout History screen (empty state)

**Why This Order?**
- See the app structure and navigation flow immediately
- Validate UI/UX design early
- Pages will have placeholder/mock data until backend is ready
- Easier to iterate on design before connecting real logic

---

### Phase 3: The Logic Engine ("The Brain")
**Status:** Not Started  
**Focus:** TDEE, macro calculations, workout split recommendations

**Tasks:**
- Body composition mapping (visual types → BF%)
- TDEE calculation (Mifflin-St Jeor equation)
- Macro calculation (protein/carbs/fat based on goals)
- Workout split recommendation logic
- UserProfile context and service

**Note:** Once complete, connect to Phase 2 screens to replace mock data

---

### Phase 4: Content System (Data Seeding)
**Status:** Not Started  
**Focus:** Seed exercises, programs, and templates

**Tasks:**
- Seed 502 exercises from JSON
- Create exercise query service
- Design 3 default programs (Chest Hypertrophy, Glute Focus, Strength 101)
- Create 4 workout templates (Full Body, Upper Power, Arms, Legs)
- Program and template seeders

**Note:** Once complete, populate Programs and Templates screens from Phase 2

---

### Phase 5: Onboarding Flow
**Status:** Not Started  
**Focus:** User setup wizard

**Tasks:**
- Onboarding navigation flow (7 steps)
- Welcome, Biometrics, Body Composition, Goals, Activity, Equipment, Summary screens
- Connect to Phase 3 logic for calculations

---

### Phase 6: The Workout Tracker (Core Loop)
**Status:** Not Started  
**Focus:** Active workout sessions and logging

**Tasks:**
- Workout session screen
- Set input component with progressive overload
- Workout log service
- Rest timer
- Exercise demo modal
- Custom exercise creation
- Workout history and analytics

**Note:** Connect to History tab from Phase 2

---

### Phase 7: Program & Template Management
**Status:** Not Started  
**Focus:** Program selection and dynamic plan generation

**Tasks:**
- Programs library screen (connect to Phase 2 placeholder)
- Program detail screen
- Templates library screen (connect to Phase 2 placeholder)
- Dynamic plan generation
- Exercise picker component
- Active program dashboard

---

### Phase 8: Polish & UX Enhancements
**Status:** Not Started  
**Focus:** Design system, reusable components, dark mode

---

### Phase 9-11: Future Features, Testing & Launch
**Status:** Not Started  
**Focus:** TODO markers, testing, optimization, deployment

---

## Benefits of This Approach

✅ **Immediate Visual Feedback**
- See the app structure right away
- Validate navigation and user flow early
- Easier to get stakeholder feedback on UI/UX

✅ **Incremental Development**
- Build skeleton first, fill in functionality later
- Can test navigation and transitions before logic is ready
- Reduces risk of building wrong UI after logic is complete

✅ **Clear Separation of Concerns**
- UI layer (Phase 2) is independent of business logic (Phase 3)
- Data layer (Phase 4) is independent of UI
- Easy to iterate on each layer separately

✅ **Better Project Momentum**
- Quick wins with visible progress
- Motivation from seeing the app take shape
- Clear checkpoints for each phase

---

## Implementation Notes

**Phase 2 Guidelines:**
- Use placeholder/mock data for all screens
- Add `// TODO: Connect to real data in Phase 3/4` comments
- Focus on layout, navigation, and basic UI components
- Don't worry about data fetching yet
- Create empty states for lists/grids
- Use hardcoded values for stats and metrics

**Example Mock Data:**
```typescript
// Placeholder user data (Phase 2)
const mockUser = {
  name: "John Doe",
  tdee: 2400,
  proteinGrams: 180,
  carbsGrams: 250,
  fatGrams: 65,
};

// Will be replaced in Phase 3 with:
const user = useUser(); // Real Context API data
```

---

## Next Action

**Start Phase 2: Home Screen & Navigation**

Begin with Task 2.1.1: Implement tab navigation
