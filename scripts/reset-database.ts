/**
 * Reset Database Script
 * Clears the database and triggers re-seeding on next app launch
 * 
 * Usage: 
 * 1. Run this via Expo: npx ts-node scripts/reset-database.ts
 * 2. Or manually delete: Delete the SQLite database file and restart the app
 */

import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME } from '../database/schema';

async function resetDatabase() {
  try {
    console.log('🗑️ Resetting database...');
    
    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    
    // Drop all tables in reverse order (respecting foreign keys)
    console.log('Dropping tables...');
    await db.execAsync(`
      DROP TABLE IF EXISTS workout_sets;
      DROP TABLE IF EXISTS workout_exercises;
      DROP TABLE IF EXISTS workout_logs;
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
    
    console.log('✅ All tables dropped');
    console.log('✅ Database reset complete!');
    console.log('');
    console.log('📱 Next steps:');
    console.log('1. Close the app completely');
    console.log('2. Restart with: npx expo start --clear');
    console.log('3. The database will be recreated and seeded automatically');
    
    await db.closeAsync();
  } catch (error) {
    console.error('❌ Reset failed:', error);
    throw error;
  }
}

// Only run if called directly
if (require.main === module) {
  resetDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { resetDatabase };
