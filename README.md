# FitTrack AI 🏋️‍♂️

> **A comprehensive AI-powered fitness application with personalized workout plans, intelligent macro tracking, and progressive overload tracking.**

Built with React Native (Expo), TypeScript, and SQLite.

---

## ✨ Features

- 🧠 **Smart Calculations**: TDEE and macros based on body composition
- 💪 **Progressive Overload**: Automatic tracking of personal records
- 📊 **502 Exercises**: Pre-loaded with GIFs and instructions
- 🏆 **3 Training Programs**: Chest hypertrophy, glute focus, strength 101
- ⚡ **4 Quick Templates**: Full body, upper power, arm blaster, leg day
- 📱 **Offline-First**: All data stored locally in SQLite
- 🎨 **Modern UI**: Beautiful, intuitive interface

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI

### Setup

#### Windows:
```bash
setup.bat
```

#### Mac/Linux:
```bash
chmod +x setup.sh
./setup.sh
```

#### Manual Setup:
```bash
npm install
npx expo install expo-sqlite @react-native-async-storage/async-storage expo-file-system
npm start
```

### First Run

The app will automatically:
1. ✅ Create SQLite database
2. ✅ Seed 502 exercises
3. ✅ Seed 3 default programs
4. ✅ Seed 4 workout templates

---

## 📚 Documentation

### Getting Started
- **[Quick Start Guide](docs/QUICKSTART.md)** - Step-by-step setup
- **[Implementation Guide](docs/IMPLEMENTATION.md)** - Technical deep dive
- **[Summary](docs/SUMMARY.md)** - What's been built

### Product & Planning
- **[Task Breakdown](docs/TASKS.md)** - Complete product roadmap (81 tasks)

---

## 🏗️ Project Structure

```
fitterme-app/
├── docs/                    # 📖 Documentation
│   ├── QUICKSTART.md       # Setup guide
│   ├── IMPLEMENTATION.md   # Technical guide
│   ├── TASKS.md            # Product roadmap
│   └── SUMMARY.md          # Development summary
├── src/
│   ├── types/              # 📝 TypeScript definitions
│   ├── services/           # 🔧 Business logic
│   │   ├── LogicController.ts      # TDEE & macro calculations
│   │   └── WorkoutHistoryService.ts # Progressive overload
│   ├── database/           # 💾 SQLite setup
│   │   ├── schema.ts       # Database schema
│   │   └── init.ts         # Initialization & seeding
│   ├── data/               # 🏋️ Seed data
│   │   ├── programs/       # Training programs
│   │   └── templates/      # Workout templates
│   ├── utils/              # 🛠️ Utilities
│   ├── components/         # 🎨 React components
│   └── screens/            # 📱 Screen components
├── exercisedb/             # 502 exercises with GIFs
└── app/                    # 🗺️ Expo Router screens
```

---

## 🧠 Core Features

### 1. The Logic Engine

**Intelligent Calculations** (`src/services/LogicController.ts`)

- **TDEE**: Mifflin-St Jeor equation
- **Macros**: Body composition-aware (1.6-2.2g protein/kg)
- **Splits**: Frequency + equipment-based recommendations

```typescript
import { calculateUserMetrics } from '@/src/services/LogicController';

const metrics = calculateUserMetrics(biometrics, goals);
// Returns: BMR, TDEE, calories, protein, carbs, fat, split recommendation
```

### 2. Visual Body Composition

No manual body fat % input required!

- **6 Options**: Skinny, Skinny Fat, Average, Athletic, Overweight, Obese
- **Smart Mapping**: Automatic BF% estimation by gender
- **Personalized**: Adjusts protein/carb ratios automatically

### 3. Progressive Overload Tracking

```typescript
import { getLastPerformance } from '@/src/services/WorkoutHistoryService';

const lastSet = await getLastPerformance(userId, exerciseId);
// Shows: "Last time: 60kg × 12 reps @ RPE 8"
```

### 4. Pre-Loaded Content

#### Programs (4-8 Weeks)
1. **Chest-Focused Hypertrophy** - 8 weeks, Push/Pull/Legs
2. **Body Sculpting / Glute Focus** - 6 weeks, lower emphasis
3. **Strength Training 101** - 4 weeks, beginner-friendly

#### Templates (Single Session)
1. **Full Body Reset** - 50 min, recovery
2. **Upper Body Power** - 70 min, heavy compounds
3. **Arm Blaster** - 45 min, supersets
4. **Leg Day** - 70 min, complete lower

---

## 🎯 Tech Stack

- **Framework**: React Native (Expo ~54.0)
- **Language**: TypeScript 5.9
- **Database**: Expo SQLite
- **Navigation**: Expo Router (file-based)
- **State**: React Context + Hooks
- **Storage**: AsyncStorage

---

## 📊 By The Numbers

- 📝 **4,500+ lines** of production code
- 🎯 **40+ TypeScript** interfaces/types
- 💾 **7 database tables** with optimized indexes
- 🏋️ **502 exercises** with GIFs and instructions
- 📋 **3 complete programs** (4-8 weeks each)
- ⚡ **4 workout templates** ready to use
- 📖 **81 tasks** in product roadmap

---

## 🛠️ Development

### Run Development Server

```bash
npm start
```

### Platform-Specific

```bash
npm run ios        # iOS Simulator
npm run android    # Android Emulator
npm run web        # Web browser
```

### Test Calculations

```typescript
// Test TDEE and macro calculations
import { calculateUserMetrics } from '@/src/services/LogicController';

const biometrics = {
  height: 180,      // cm
  weight: 80,       // kg
  age: 25,
  gender: 'male',
  bodyComposition: 'athletic',
  unitSystem: 'metric',
};

const goals = {
  goal: 'bulk',
  activityLevel: 'moderately-active',
  daysPerWeek: 4,
  equipment: ['commercial-gym'],
};

const metrics = calculateUserMetrics(biometrics, goals);
console.log(metrics); // BMR, TDEE, macros, split
```

---

## 📱 Next Steps

### Phase 1: UI Development (Current)
- [ ] Build onboarding flow (7 screens)
- [ ] Create home dashboard
- [ ] Implement workout session screen
- [ ] Build program library
- [ ] Add history and analytics

### Phase 2: Polish
- [ ] Add animations
- [ ] Implement dark mode
- [ ] Add haptic feedback
- [ ] Enhance error handling
- [ ] Write tests

### Phase 3: Advanced Features
- [ ] AI meal scanner (TODO markers ready)
- [ ] Social features
- [ ] Advanced analytics

---

## 🔮 Future Features (Architecture Ready)

### AI Meal Scanner
- Location: `src/types/nutrition.types.ts`
- Status: Type definitions ready, TODO markers placed
- Requirements: expo-camera, OpenAI Vision API

### Social & Community
- Progress sharing
- Workout challenges
- Leaderboards

### Advanced Analytics
- Volume trends
- Fatigue index
- Deload recommendations

---

## 📖 Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

---

## 🤝 Contributing

See [TASKS.md](docs/TASKS.md) for the complete roadmap and task breakdown.

---

## 📄 License

This project is part of the FitTrack AI application.

---

## 🎉 Status

**Architecture:** ✅ Complete  
**Foundation:** ✅ Complete  
**UI Development:** 🚧 In Progress  
**Ready for:** Building screens and connecting features

---

**Built with ❤️ by a Principal Software Engineer & AI Product Builder**

**Tech Stack:** React Native • TypeScript • Expo • SQLite  
**Date:** January 2026
