# Database Structure

This folder contains all database-related code for FitTrack AI.

## Files

- **schema.ts** - SQLite table definitions and indexes
- **init.ts** - Database initialization and connection management
- **migrations.ts** - Schema migration system for version updates
- **index.ts** - Central export point for database operations

## Folders

- **seeders/** - Data seeding scripts for initial content (exercises, programs, templates)

## Database Tables

### Core Tables
- `users` - User profiles, biometrics, and calculated macros
- `exercises` - Exercise library (502 seeded + user custom exercises)
- `programs` - Multi-week training programs (seeded + custom)
- `workout_templates` - Single-session workout templates (seeded + custom)

### Program Structure
- `program_weeks` - Weeks within programs
- `program_days` - Workout days within weeks
- `program_exercises` - Exercises within workout days
- `template_exercises` - Exercises within templates

### Workout Tracking
- `workout_logs` - Completed workout sessions
- `workout_sets` - Individual sets (weight, reps, RPE)
- `active_programs` - User's currently active program assignment

### Metadata
- `database_metadata` - Version and seeding status

## Usage

```typescript
import { getDatabase, initializeDatabase } from '@database';

// Get database instance (singleton)
const db = await getDatabase();

// Or initialize manually
const db = await initializeDatabase();
```

## Seeding

The database is automatically seeded on first run with:
- 502 exercises from `exercisedb/exercises.json`
- 3 default programs from `data/programs/`
- 4 workout templates from `data/templates/`

To force reseed (development only):
```typescript
import { reseedDatabase } from '@database/seeders';
await reseedDatabase(db);
```
