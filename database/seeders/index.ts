/**
 * Database Seeders Index
 * Orchestrates all seeding operations for the database
 */

import * as SQLite from 'expo-sqlite';
import { isDatabaseSeeded, markDatabaseAsSeeded } from '../init';
import {
    createExerciseIndexes,
    getExerciseSeedingStats,
    seedExercises
} from './exercise.seeder';
import {
    createProgramIndexes,
    getProgramSeedingStats,
    seedPrograms
} from './program.seeder';
import {
    createTemplateIndexes,
    getTemplateSeedingStats,
    seedTemplates
} from './template.seeder';

/**
 * Seed all initial data into the database
 * This includes exercises, programs, and templates
 */
export async function seedDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    // Check if already seeded
    const isSeeded = await isDatabaseSeeded(db);
    if (isSeeded) {
      console.log('[Seeder] Database already seeded. Skipping...');
      return;
    }

    console.log('[Seeder] Starting database seeding...');

    // 1. Seed exercises first (programs and templates reference these)
    await seedExercises(db);
    await createExerciseIndexes(db);

    // 2. Seed workout programs
    await seedPrograms(db);
    await createProgramIndexes(db);

    // 3. Seed workout templates
    await seedTemplates(db);
    await createTemplateIndexes(db);

    // Display seeding statistics
    const exerciseStats = await getExerciseSeedingStats(db);
    const programStats = await getProgramSeedingStats(db);
    const templateStats = await getTemplateSeedingStats(db);

    console.log(`\n📊 Seeding Summary:`);
    console.log(`   • Exercises: ${exerciseStats.totalExercises} (${exerciseStats.seededExercises} seeded, ${exerciseStats.customExercises} custom)`);
    console.log(`   • Programs: ${programStats.programCount} programs, ${programStats.weekCount} weeks, ${programStats.exerciseCount} exercises`);
    console.log(`   • Templates: ${templateStats.templateCount} templates, ${templateStats.exerciseCount} exercises\n`);

    // Mark database as seeded
    await markDatabaseAsSeeded(db);
    
    console.log('[Seeder] Database seeding completed successfully.');
  } catch (error) {
    console.error('[Seeder] Error seeding database:', error);
    throw error;
  }
}

/**
 * Force re-seed database (useful for development)
 * WARNING: This will delete existing seeded data
 */
export async function reseedDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    console.log('[Seeder] Force reseeding database...');

    // Delete existing seeded data (custom data will be preserved)
    await db.execAsync(`
      DELETE FROM exercises WHERE is_custom = 0;
      DELETE FROM programs WHERE is_custom = 0;
      DELETE FROM workout_templates WHERE is_custom = 0;
    `);

    // Remove seeded flag
    await db.runAsync(
      'DELETE FROM database_metadata WHERE key = ?',
      ['seeded']
    );

    // Run seeding again
    await seedDatabase(db);

    console.log('[Seeder] Database reseeded successfully.');
  } catch (error) {
    console.error('[Seeder] Error reseeding database:', error);
    throw error;
  }
}
