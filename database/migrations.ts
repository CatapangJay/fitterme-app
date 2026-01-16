/**
 * Database Migrations
 * Handles schema updates between database versions
 */

import * as SQLite from 'expo-sqlite';

/**
 * Migration interface
 */
interface Migration {
  /** Version number this migration upgrades to */
  version: number;
  /** Migration description */
  description: string;
  /** SQL statements to execute */
  up: string[];
  /** Rollback SQL statements (optional) */
  down?: string[];
}

/**
 * All database migrations
 * Add new migrations here as the schema evolves
 */
const migrations: Migration[] = [
  // Example migration (not needed yet, but shows the pattern)
  // {
  //   version: 2,
  //   description: 'Add profile_photo column to users table',
  //   up: [
  //     'ALTER TABLE users ADD COLUMN profile_photo TEXT;'
  //   ],
  //   down: [
  //     'ALTER TABLE users DROP COLUMN profile_photo;'
  //   ]
  // },
];

/**
 * Run all pending migrations
 */
export async function runMigrations(
  db: SQLite.SQLiteDatabase,
  currentVersion: number,
  targetVersion: number
): Promise<void> {
  try {
    console.log(`[Migrations] Running migrations from v${currentVersion} to v${targetVersion}...`);

    // Get migrations to run
    const pendingMigrations = migrations.filter(
      (m) => m.version > currentVersion && m.version <= targetVersion
    );

    if (pendingMigrations.length === 0) {
      console.log('[Migrations] No migrations to run.');
      return;
    }

    // Sort by version
    pendingMigrations.sort((a, b) => a.version - b.version);

    // Run each migration in order
    for (const migration of pendingMigrations) {
      console.log(`[Migrations] Running migration v${migration.version}: ${migration.description}`);
      
      try {
        // Execute all SQL statements in the migration
        for (const sql of migration.up) {
          await db.execAsync(sql);
        }
        
        console.log(`[Migrations] Migration v${migration.version} completed successfully.`);
      } catch (error) {
        console.error(`[Migrations] Migration v${migration.version} failed:`, error);
        throw new Error(`Migration v${migration.version} failed: ${error}`);
      }
    }

    console.log('[Migrations] All migrations completed successfully.');
  } catch (error) {
    console.error('[Migrations] Error running migrations:', error);
    throw error;
  }
}

/**
 * Rollback a specific migration
 * WARNING: Use with caution, may result in data loss
 */
export async function rollbackMigration(
  db: SQLite.SQLiteDatabase,
  version: number
): Promise<void> {
  try {
    const migration = migrations.find((m) => m.version === version);
    
    if (!migration) {
      throw new Error(`Migration v${version} not found.`);
    }

    if (!migration.down || migration.down.length === 0) {
      throw new Error(`Migration v${version} does not have a rollback script.`);
    }

    console.log(`[Migrations] Rolling back migration v${version}: ${migration.description}`);

    // Execute rollback SQL statements
    for (const sql of migration.down) {
      await db.execAsync(sql);
    }

    console.log(`[Migrations] Rollback of v${version} completed successfully.`);
  } catch (error) {
    console.error(`[Migrations] Error rolling back migration v${version}:`, error);
    throw error;
  }
}

/**
 * Get list of all available migrations
 */
export function getAvailableMigrations(): Migration[] {
  return [...migrations].sort((a, b) => a.version - b.version);
}

/**
 * Get pending migrations for a given current version
 */
export function getPendingMigrations(currentVersion: number): Migration[] {
  return migrations
    .filter((m) => m.version > currentVersion)
    .sort((a, b) => a.version - b.version);
}
