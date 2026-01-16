/**
 * Database Initialization
 * Handles database creation, seeding, and version management
 */

import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, DATABASE_NAME, DATABASE_VERSION } from './schema';
import { seedTemplates } from './seeders/template.seeder';

/**
 * Initialize the database
 * Creates tables and runs initial seeding if needed
 */
export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  try {
    // Open database connection
    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    
    console.log('[Database] Initializing database...');

    // Check current database version
    const currentVersion = await getDatabaseVersion(db);
    console.log(`[Database] Current version: ${currentVersion}, Target version: ${DATABASE_VERSION}`);

    if (currentVersion === 0) {
      // Fresh installation - create tables and seed data
      console.log('[Database] Fresh installation detected. Creating tables...');
      await createTables(db);
      await setDatabaseVersion(db, DATABASE_VERSION);
      
      // Check if we need to seed data
      const isSeeded = await isDatabaseSeeded(db);
      if (!isSeeded) {
        console.log('[Database] Seeding initial data...');
        await seedInitialData(db);
        await markDatabaseAsSeeded(db);
      }
      
      console.log('[Database] Tables created successfully.');
    } else if (currentVersion < DATABASE_VERSION) {
      // Database needs migration
      console.log('[Database] Migration needed...');
      // TODO: Implement migrations in migrations.ts
      await setDatabaseVersion(db, DATABASE_VERSION);
    } else {
      console.log('[Database] Database is up to date.');
    }

    return db;
  } catch (error) {
    console.error('[Database] Initialization error:', error);
    throw error;
  }
}

/**
 * Create all database tables
 */
async function createTables(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    await db.execAsync(CREATE_TABLES_SQL);
    console.log('[Database] All tables created successfully.');
  } catch (error) {
    console.error('[Database] Error creating tables:', error);
    throw error;
  }
}

/**
 * Get current database version from metadata table
 */
async function getDatabaseVersion(db: SQLite.SQLiteDatabase): Promise<number> {
  try {
    // Create metadata table if it doesn't exist
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS database_metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const result = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM database_metadata WHERE key = ?',
      ['version']
    );

    return result ? parseInt(result.value, 10) : 0;
  } catch (error) {
    console.error('[Database] Error getting database version:', error);
    return 0;
  }
}

/**
 * Set database version in metadata table
 */
async function setDatabaseVersion(db: SQLite.SQLiteDatabase, version: number): Promise<void> {
  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO database_metadata (key, value) VALUES (?, ?)',
      ['version', version.toString()]
    );
    console.log(`[Database] Version set to ${version}`);
  } catch (error) {
    console.error('[Database] Error setting database version:', error);
    throw error;
  }
}

/**
 * Seed initial data (exercises, programs, templates)
 */
async function seedInitialData(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    console.log('[Database] Starting data seeding...');
    
    // Seed exercises first (required for programs and templates)
    //await seedExercises(db);
    
    // Seed programs and templates
    //await seedPrograms(db);
    await seedTemplates(db);
    
    console.log('[Database] ✅ All data seeded successfully');
  } catch (error) {
    console.error('[Database] Error seeding data:', error);
    throw error;
  }
}

/**
 * Check if database is seeded with initial data
 */
export async function isDatabaseSeeded(db: SQLite.SQLiteDatabase): Promise<boolean> {
  try {
    const result = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM database_metadata WHERE key = ?',
      ['seeded']
    );

    return result?.value === '1';
  } catch (error) {
    console.error('[Database] Error checking seed status:', error);
    return false;
  }
}

/**
 * Mark database as seeded
 */
export async function markDatabaseAsSeeded(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO database_metadata (key, value) VALUES (?, ?)',
      ['seeded', '1']
    );
    console.log('[Database] Marked as seeded');
  } catch (error) {
    console.error('[Database] Error marking as seeded:', error);
    throw error;
  }
}

/**
 * Reset database (drop all tables and recreate)
 * WARNING: This will delete all data!
 */
export async function resetDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    console.log('[Database] Resetting database...');
    
    // Drop all tables
    await db.execAsync(`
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
      DROP TABLE IF EXISTS database_metadata;
    `);

    console.log('[Database] All tables dropped.');
    
    // Recreate tables
    await createTables(db);
    await setDatabaseVersion(db, DATABASE_VERSION);
    
    console.log('[Database] Database reset complete.');
  } catch (error) {
    console.error('[Database] Error resetting database:', error);
    throw error;
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    await db.closeAsync();
    console.log('[Database] Database connection closed.');
  } catch (error) {
    console.error('[Database] Error closing database:', error);
    throw error;
  }
}

/**
 * Get database instance (singleton pattern)
 */
let dbInstance: SQLite.SQLiteDatabase | null = null;
let initializationPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let isInitialized = false;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  // If we have a valid instance, return it
  if (dbInstance && isInitialized) {
    try {
      // Test if database is still valid by running a simple query
      await dbInstance.getFirstAsync('SELECT 1');
      return dbInstance;
    } catch (error) {
      console.warn('[Database] Existing instance is invalid, reinitializing...');
      dbInstance = null;
      isInitialized = false;
    }
  }
  
  // If initialization is in progress, wait for it
  if (initializationPromise) {
    return initializationPromise;
  }
  
  // Start initialization
  initializationPromise = (async () => {
    try {
      console.log('[Database] Initializing database...');
      const db = await initializeDatabase();
      dbInstance = db;
      isInitialized = true;
      console.log('[Database] Database initialized successfully');
      return db;
    } catch (error) {
      console.error('[Database] Failed to initialize database:', error);
      dbInstance = null;
      isInitialized = false;
      initializationPromise = null;
      throw error;
    } finally {
      // Clear the promise after completion (success or failure)
      initializationPromise = null;
    }
  })();
  
  return initializationPromise;
}

/**
 * Check if database is ready
 */
export function isDatabaseReady(): boolean {
  return isInitialized && dbInstance !== null;
}

/**
 * Reset database instance (for testing/debugging)
 */
export function resetDatabaseInstance(): void {
  dbInstance = null;
  initializationPromise = null;
  isInitialized = false;
}

/**
 * Execute a raw SQL query (for debugging/testing)
 */
export async function executeRawSQL(
  db: SQLite.SQLiteDatabase,
  sql: string,
  params?: any[]
): Promise<any> {
  try {
    if (params) {
      return await db.runAsync(sql, params);
    } else {
      return await db.execAsync(sql);
    }
  } catch (error) {
    console.error('[Database] Error executing SQL:', error);
    throw error;
  }
}
