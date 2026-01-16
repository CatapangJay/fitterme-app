/**
 * Database Schema Definition
 * SQLite table schemas for FitTrack AI
 */

/**
 * Database version for migration tracking
 */
export const DATABASE_VERSION = 1;

/**
 * Database name
 */
export const DATABASE_NAME = 'fittrack.db';

/**
 * SQL statements for creating all tables
 */
export const CREATE_TABLES_SQL = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  photo_url TEXT,
  height_cm REAL NOT NULL,
  weight_kg REAL NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK(gender IN ('male', 'female', 'other')),
  body_composition TEXT NOT NULL CHECK(body_composition IN ('skinny', 'skinnyFat', 'average', 'athletic', 'overweight', 'obese')),
  body_fat_percentage REAL NOT NULL,
  fitness_goal TEXT NOT NULL CHECK(fitness_goal IN ('bulk', 'cut', 'maintain')),
  activity_level TEXT NOT NULL CHECK(activity_level IN ('sedentary', 'lightlyActive', 'moderatelyActive', 'veryActive', 'extremelyActive')),
  days_per_week INTEGER NOT NULL CHECK(days_per_week BETWEEN 1 AND 7),
  equipment TEXT NOT NULL, -- JSON array of equipment
  tdee REAL NOT NULL,
  target_calories REAL NOT NULL,
  protein_grams REAL NOT NULL,
  fat_grams REAL NOT NULL,
  carbs_grams REAL NOT NULL,
  recommended_split TEXT NOT NULL,
  active_program_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Exercises table (seeded + custom)
CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  gif_url TEXT NOT NULL,
  target_muscles TEXT NOT NULL, -- JSON array
  secondary_muscles TEXT NOT NULL, -- JSON array
  body_parts TEXT NOT NULL, -- JSON array
  equipments TEXT NOT NULL, -- JSON array
  instructions TEXT NOT NULL, -- JSON array of {step, text}
  is_custom INTEGER NOT NULL DEFAULT 0 CHECK(is_custom IN (0, 1)),
  user_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Programs table (seeded + custom)
CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
  split TEXT NOT NULL,
  target_muscles TEXT NOT NULL, -- JSON array
  required_equipment TEXT NOT NULL, -- JSON array
  is_custom INTEGER NOT NULL DEFAULT 0 CHECK(is_custom IN (0, 1)),
  user_id TEXT,
  image_url TEXT,
  rating REAL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Program weeks
CREATE TABLE IF NOT EXISTS program_weeks (
  id TEXT PRIMARY KEY,
  program_id TEXT NOT NULL,
  week_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  focus TEXT,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
);

-- Program workout days
CREATE TABLE IF NOT EXISTS program_days (
  id TEXT PRIMARY KEY,
  week_id TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  estimated_duration INTEGER NOT NULL,
  target_muscles TEXT NOT NULL, -- JSON array
  FOREIGN KEY (week_id) REFERENCES program_weeks(id) ON DELETE CASCADE
);

-- Program exercises (exercises within workout days)
CREATE TABLE IF NOT EXISTS program_exercises (
  id TEXT PRIMARY KEY,
  day_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  order_num INTEGER NOT NULL,
  sets INTEGER NOT NULL,
  reps TEXT NOT NULL,
  rest_seconds INTEGER NOT NULL,
  tempo TEXT,
  notes TEXT,
  is_superset_with INTEGER,
  FOREIGN KEY (day_id) REFERENCES program_days(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Workout templates table (single-session workouts)
CREATE TABLE IF NOT EXISTS workout_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
  target_muscles TEXT NOT NULL, -- JSON array
  required_equipment TEXT NOT NULL, -- JSON array
  is_custom INTEGER NOT NULL DEFAULT 0 CHECK(is_custom IN (0, 1)),
  user_id TEXT,
  image_url TEXT,
  rating REAL,
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK(is_favorite IN (0, 1)),
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Template exercises
CREATE TABLE IF NOT EXISTS template_exercises (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  order_num INTEGER NOT NULL,
  sets INTEGER NOT NULL,
  reps TEXT NOT NULL,
  rest_seconds INTEGER NOT NULL,
  tempo TEXT,
  notes TEXT,
  is_superset_with INTEGER,
  FOREIGN KEY (template_id) REFERENCES workout_templates(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Active programs (user's current program assignment)
CREATE TABLE IF NOT EXISTS active_programs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  current_week INTEGER NOT NULL DEFAULT 1,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  completed_workouts INTEGER NOT NULL DEFAULT 0,
  total_workouts INTEGER NOT NULL,
  progress_percentage REAL NOT NULL DEFAULT 0,
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK(is_completed IN (0, 1)),
  completed_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
);

-- Workout logs (completed workouts)
CREATE TABLE IF NOT EXISTS workout_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  program_id TEXT,
  template_id TEXT,
  week_number INTEGER,
  day_number INTEGER,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  duration_minutes INTEGER,
  total_volume_kg REAL,
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE SET NULL,
  FOREIGN KEY (template_id) REFERENCES workout_templates(id) ON DELETE SET NULL
);

-- Workout sets (individual sets within workout logs)
CREATE TABLE IF NOT EXISTS workout_sets (
  id TEXT PRIMARY KEY,
  workout_log_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  set_number INTEGER NOT NULL,
  weight_kg REAL NOT NULL,
  reps INTEGER NOT NULL,
  rpe INTEGER NOT NULL CHECK(rpe BETWEEN 1 AND 10),
  completed_at TEXT NOT NULL,
  FOREIGN KEY (workout_log_id) REFERENCES workout_logs(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_exercises_user ON exercises(user_id, is_custom);
CREATE INDEX IF NOT EXISTS idx_exercises_target_muscles ON exercises(target_muscles);
CREATE INDEX IF NOT EXISTS idx_exercises_equipments ON exercises(equipments);
CREATE INDEX IF NOT EXISTS idx_programs_user ON programs(user_id, is_custom);
CREATE INDEX IF NOT EXISTS idx_templates_user ON workout_templates(user_id, is_custom);
CREATE INDEX IF NOT EXISTS idx_workout_logs_user ON workout_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON workout_logs(started_at);
CREATE INDEX IF NOT EXISTS idx_workout_sets_log ON workout_sets(workout_log_id);
CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise ON workout_sets(exercise_id);
CREATE INDEX IF NOT EXISTS idx_active_programs_user ON active_programs(user_id);
`;

/**
 * SQL statement to drop all tables (for reset/testing)
 */
export const DROP_TABLES_SQL = `
DROP TABLE IF EXISTS workout_sets;
DROP TABLE IF EXISTS workout_logs;
DROP TABLE IF EXISTS active_programs;
DROP TABLE IF EXISTS template_exercises;
DROP TABLE IF EXISTS workout_templates;
DROP TABLE IF EXISTS program_exercises;
DROP TABLE IF EXISTS program_days;
DROP TABLE IF EXISTS program_weeks;
DROP TABLE IF EXISTS programs;
DROP TABLE IF EXISTS exercises;
DROP TABLE IF EXISTS users;
`;
