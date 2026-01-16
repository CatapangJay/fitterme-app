/**
 * Exercise Database Seeder
 * Seeds 502 exercises from exercisedb/exercises.json into SQLite
 */

import bodyParts from '@/exercisedb/bodyParts.json';
import equipments from '@/exercisedb/equipments.json';
import exercises from '@/exercisedb/exercises.json';
import muscles from '@/exercisedb/muscles.json';
// TODO: Import db once database initialization is complete

/**
 * Exercise data structure from JSON
 */
interface ExerciseJSON {
  exerciseId: string;
  name: string;
  gifUrl: string;
  targetMuscles: string[];
  bodyParts: string[];
  equipments: string[];
  secondaryMuscles: string[];
  instructions: string[];
}

/**
 * Seed all exercises from JSON into database
 */
export async function seedExercises(db: any): Promise<void> {
  try {
    console.log('Starting exercise seeding...');
    console.log(`Total exercises to seed: ${exercises.length}`);

    // Use transaction for better performance
    let seededCount = 0;
    // await db.withTransactionAsync(async () => {
      for (const exercise of exercises as ExerciseJSON[]) {
        // Validate required fields
        if (!exercise.exerciseId || !exercise.name) {
          console.warn(`Skipping invalid exercise: ${JSON.stringify(exercise)}`);
          continue;
        }

        // Insert exercise into database
        await db.runAsync(
          `INSERT INTO exercises (
            id,
            name,
            gif_url,
            target_muscles,
            body_parts,
            equipments,
            secondary_muscles,
            instructions,
            is_custom,
            user_id,
            created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            exercise.exerciseId,
            exercise.name,
            exercise.gifUrl,
            JSON.stringify(exercise.targetMuscles),
            JSON.stringify(exercise.bodyParts),
            JSON.stringify(exercise.equipments),
            JSON.stringify(exercise.secondaryMuscles),
            JSON.stringify(exercise.instructions),
            0, // is_custom = false (seeded exercise)
            null, // user_id = null (not user-created)
            new Date().toISOString(),
          ]
        );

        seededCount++;

        // Log progress every 50 exercises
        if (seededCount % 50 === 0) {
          console.log(`Seeded ${seededCount}/${exercises.length} exercises...`);
        }
      }
    
    console.log(`✅ Successfully seeded ${seededCount} exercises`);

    // Create indexes after transaction completes
    await createExerciseIndexes(db);

    console.log('Exercise seeding complete!');
  } catch (error) {
    console.error('Exercise seeding failed:', error);
    throw error;
  }
}

/**
 * Create database indexes for optimized queries
 */
export async function createExerciseIndexes(db: any): Promise<void> {
  try {
    console.log('Creating exercise indexes...');

    // Create all indexes in a single execAsync call for better performance
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_exercises_id 
        ON exercises(id);
      
      CREATE INDEX IF NOT EXISTS idx_exercises_name 
        ON exercises(name COLLATE NOCASE);
      
      CREATE INDEX IF NOT EXISTS idx_exercises_custom_user 
        ON exercises(is_custom, user_id);
      
      CREATE INDEX IF NOT EXISTS idx_exercises_created_at 
        ON exercises(created_at DESC);
    `);

    console.log('✅ Exercise indexes created');
  } catch (error) {
    console.error('Failed to create indexes:', error);
    // Don't throw - indexes are optional optimization
  }
}

/**
 * Seed supporting data (body parts, equipment, muscles)
 * This is reference data for filters and UI
 */
export async function seedSupportingData(): Promise<void> {
  try {
    console.log('Seeding supporting data...');

    // Note: Supporting data is stored as JSON files and used directly in the app
    // No need to seed into database unless we need to query them
    console.log(`Body Parts available: ${bodyParts.length}`);
    console.log(`Equipment types available: ${equipments.length}`);
    console.log(`Muscle groups available: ${muscles.length}`);

    console.log('✅ Supporting data ready');
  } catch (error) {
    console.error('Failed to seed supporting data:', error);
    throw error;
  }
}

/**
 * Get seeding statistics
 */
export async function getExerciseSeedingStats(db: any): Promise<{
  totalExercises: number;
  seededExercises: number;
  customExercises: number;
}> {
  try {
    const totalResult = await db.executeSqlAsync(
      'SELECT COUNT(*) as count FROM exercises'
    );
    const seededResult = await db.executeSqlAsync(
      'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
    );
    const customResult = await db.executeSqlAsync(
      'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 1'
    );

    return {
      totalExercises: totalResult.rows[0].count,
      seededExercises: seededResult.rows[0].count,
      customExercises: customResult.rows[0].count,
    };
  } catch (error) {
    console.error('Failed to get seeding stats:', error);
    return {
      totalExercises: 0,
      seededExercises: 0,
      customExercises: 0,
    };
  }
}

/**
 * Check if exercises have already been seeded
 */
export async function isExerciseSeeded(db: any): Promise<boolean> {
  try {
    const result = await db.executeSqlAsync(
      'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
    );
    return result.rows[0].count > 0;
  } catch (error) {
    console.error('Failed to check if exercises are seeded:', error);
    return false;
  }
}

/**
 * Clear all seeded exercises (keep custom exercises)
 * Used for re-seeding or testing
 */
export async function clearSeededExercises(db: any): Promise<void> {
  try {
    console.log('Clearing seeded exercises...');
    await db.executeSqlAsync('DELETE FROM exercises WHERE is_custom = 0');
    console.log('✅ Seeded exercises cleared');
  } catch (error) {
    console.error('Failed to clear seeded exercises:', error);
    throw error;
  }
}

/**
 * Export supporting data for direct use in app
 */
export const BODY_PARTS = bodyParts.map((bp: any) => bp.name);
export const EQUIPMENTS = equipments.map((eq: any) => eq.name);
export const MUSCLES = muscles.map((m: any) => m.name);
