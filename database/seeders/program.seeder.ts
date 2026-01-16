interface ProgramExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  rpe: string;
  notes: string;
}

interface ProgramWorkout {
  day: number;
  name: string;
  exercises: ProgramExercise[];
}

interface ProgramWeek {
  weekNumber: number;
  phase: string;
  workouts: ProgramWorkout[];
}

interface ProgramData {
  id: string;
  name: string;
  description: string;
  durationWeeks: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  targetMuscles: string[];
  equipments: string[];
  frequency: number;
  note: string;
  weeks: ProgramWeek[];
}

/**
 * Seeds workout programs from JSON files into the database.
 * Populates programs, program_weeks, and program_exercises tables.
 */
class ProgramSeeder {
  private static readonly PROGRAM_FILES = [
    'chest-hypertrophy.json',
    'glute-focus.json',
    'strength-101.json'
  ];

  /**
   * Seeds all workout programs from JSON files
   * @param db Database instance
   * @returns Number of programs seeded
   */
  static async seedPrograms(db: any): Promise<number> {
    console.log('🏋️ Starting program seeding...');
    
    let programsSeeded = 0;
    let hasError = false;
    let errorMessage = '';

    await db.withTransactionAsync(async () => {
      try {
        for (const fileName of this.PROGRAM_FILES) {
          const programData = await this.loadProgramFile(fileName);
          await this.insertProgram(db, programData);
          programsSeeded++;
          console.log(`✅ Seeded program: ${programData.name}`);
        }
      } catch (error) {
        hasError = true;
        errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Error during program seeding:', error);
        throw error; // Throw to trigger transaction rollback
      }
    });

    if (hasError) {
      throw new Error(`Program seeding failed: ${errorMessage}`);
    }

    console.log(`✅ Successfully seeded ${programsSeeded} programs`);
    return programsSeeded;
  }

  /**
   * Loads program data from JSON file
   */
  private static async loadProgramFile(fileName: string): Promise<ProgramData> {
    // In Expo, assets are bundled differently. Use require() instead
    const programs: Record<string, ProgramData> = {
      'chest-hypertrophy.json': require('@/data/programs/chest-hypertrophy.json'),
      'glute-focus.json': require('@/data/programs/glute-focus.json'),
      'strength-101.json': require('@/data/programs/strength-101.json')
    };
    return programs[fileName];
  }

  /**
   * Verifies that an exercise exists in the exercises table
   */
  private static async verifyExerciseExists(db: any, exerciseId: string): Promise<boolean> {
    const result = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM exercises WHERE id = ?',
      [exerciseId]
    ) as { count: number } | undefined;
    return (result?.count || 0) > 0;
  }

  /**
   * Inserts a program and all its weeks/exercises into the database
   */
  private static async insertProgram(db: any, program: ProgramData): Promise<void> {
    // Insert main program record
    const programId = await this.insertProgramRecord(db, program);

    // Insert all weeks with their workouts
    for (const week of program.weeks) {
      const weekId = await this.insertProgramWeek(db, programId, week);

      // Insert all exercises for each workout in this week
      for (const workout of week.workouts) {
        await this.insertProgramExercises(db, weekId, workout);
      }
    }
  }

  /**
   * Inserts program record into programs table
   */
  private static async insertProgramRecord(db: any, program: ProgramData): Promise<string> {
    await db.runAsync(
      `INSERT INTO programs (
        id,
        name,
        description,
        duration_weeks,
        difficulty,
        split,
        target_muscles,
        required_equipment,
        is_custom,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        program.id,
        program.name,
        program.description,
        program.durationWeeks,
        program.difficulty,
        'custom', // Default split value
        JSON.stringify(program.targetMuscles),
        JSON.stringify(program.equipments),
        0, // is_custom = false (seeded program)
        new Date().toISOString()
      ]
    );

    return program.id;
  }

  /**
   * Inserts program week into program_weeks table
   */
  private static async insertProgramWeek(
    db: any,
    programId: string,
    week: ProgramWeek
  ): Promise<string> {
    const weekId = `${programId}_week_${week.weekNumber}`;
    
    await db.runAsync(
      `INSERT INTO program_weeks (
        id,
        program_id,
        week_number,
        name,
        description
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        weekId,
        programId,
        week.weekNumber,
        week.phase,
        `${week.workouts.length} workouts this week`
      ]
    );

    return weekId;
  }

  /**
   * Inserts all exercises for a workout into program_days table
   */
  private static async insertProgramExercises(
    db: any,
    weekId: string,
    workout: ProgramWorkout
  ): Promise<void> {
    const dayId = `${weekId}_day_${workout.day}`;
    
    // Insert program day
    await db.runAsync(
      `INSERT INTO program_days (
        id,
        week_id,
        day_number,
        name,
        description,
        estimated_duration,
        target_muscles
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dayId,
        weekId,
        workout.day,
        workout.name,
        `${workout.exercises.length} exercises`,
        workout.exercises.reduce((sum, ex) => sum + (ex.sets * 2), 0), // Rough estimate in minutes
        JSON.stringify([])
      ]
    );

    // Insert exercises for this day
    for (let i = 0; i < workout.exercises.length; i++) {
      const exercise = workout.exercises[i];
      
      // Verify exercise exists in exercises table
      const exerciseExists = await ProgramSeeder.verifyExerciseExists(db, exercise.exerciseId);
      if (!exerciseExists) {
        console.warn(`⚠️ Exercise ${exercise.exerciseId} (${exercise.name}) not found in database`);
        continue; // Skip this exercise but continue with others
      }

      await db.runAsync(
        `INSERT INTO program_exercises (
          id,
          day_id,
          exercise_id,
          order_num,
          sets,
          reps,
          rest_seconds,
          tempo,
          notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `${dayId}_ex_${i + 1}`,
          dayId,
          exercise.exerciseId,
          i + 1, // 1-indexed order
          exercise.sets,
          exercise.reps,
          exercise.restSeconds,
          exercise.rpe || null,
          exercise.notes || null
        ]
      );
    }
  }

  static async createProgramIndexes(db: any): Promise<void> {
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_programs_difficulty ON programs(difficulty);
      CREATE INDEX IF NOT EXISTS idx_program_weeks_program_id ON program_weeks(program_id);
      CREATE INDEX IF NOT EXISTS idx_program_days_week_id ON program_days(week_id);
      CREATE INDEX IF NOT EXISTS idx_program_exercises_day_id ON program_exercises(day_id);
      CREATE INDEX IF NOT EXISTS idx_program_exercises_exercise_id ON program_exercises(exercise_id);
    `);

    console.log('✅ Program indexes created');
  }
}

// Export helper functions
export async function createProgramIndexes(db: any): Promise<void> {
  await ProgramSeeder.createProgramIndexes(db);
}

export async function getProgramSeedingStats(db: any): Promise<any> {
  const programCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM programs');
  const weekCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM program_weeks');
  const dayCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM program_days');
  const exerciseCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM program_exercises');
  
  return {
    programs: programCount?.count || 0,
    weeks: weekCount?.count || 0,
    days: dayCount?.count || 0,
    exercises: exerciseCount?.count || 0,
  };
}

// Export the main seeding function
export async function seedPrograms(db: any): Promise<void> {
  console.log('[Seeder] Starting program seeding...');
  
  try {
    // Seed all programs from JSON files
    const programsSeeded = await ProgramSeeder.seedPrograms(db);
    await ProgramSeeder.createProgramIndexes(db);
    
    console.log(`[Seeder] ✅ Program seeding complete (${programsSeeded} programs seeded)`);
  } catch (error) {
    console.error('[Seeder] Program seeding failed:', error);
    // Don't throw - let app continue without programs
  }
}
