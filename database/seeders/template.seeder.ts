interface TemplateExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes: string;
}

interface TemplateData {
  id: string;
  name: string;
  description: string;
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  targetMuscles: string[];
  equipments: string[];
  exercises: TemplateExercise[];
}

/**
 * Seeds workout templates from JSON files into the database.
 * Populates workout_templates and template_exercises tables.
 */
class TemplateSeeder {
  private static readonly TEMPLATE_FILES = [
    'full-body-reset.json',
    'upper-body-power.json',
    'arm-blaster.json',
    'leg-day-destroyer.json'
  ];

  /**
   * Seeds all workout templates from JSON files
   * @param db Database instance
   * @returns Number of templates seeded
   */
  static async seedTemplates(db: any): Promise<number> {
    console.log('📋 Starting template seeding...');
    
    let templatesSeeded = 0;
    let hasError = false;
    let errorMessage = '';

    await db.withTransactionAsync(async () => {
      try {
        await db.runAsync('DELETE FROM template_exercises');
        await db.runAsync('DELETE FROM workout_templates');
        
        for (const fileName of this.TEMPLATE_FILES) {
          const templateData = await this.loadTemplateFile(fileName);
          await this.insertTemplate(db, templateData);
          templatesSeeded++;
          console.log(`✅ Seeded template: ${templateData.name}`);
        }
      } catch (error) {
        hasError = true;
        errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Error during template seeding:', error);
        throw error; // Throw to trigger transaction rollback
      }
    });

    if (hasError) {
      throw new Error(`Template seeding failed: ${errorMessage}`);
    }

    console.log(`✅ Successfully seeded ${templatesSeeded} templates`);
    return templatesSeeded;
  }

  /**
   * Loads template data from JSON file
   */
  private static async loadTemplateFile(fileName: string): Promise<TemplateData> {
    // In Expo, assets are bundled differently. Use require() instead
    const templates: Record<string, TemplateData> = {
      'full-body-reset.json': require('@/data/templates/full-body-reset.json'),
      'upper-body-power.json': require('@/data/templates/upper-body-power.json'),
      'arm-blaster.json': require('@/data/templates/arm-blaster.json'),
      'leg-day-destroyer.json': require('@/data/templates/leg-day-destroyer.json')
    };
    return templates[fileName];
  }

  /**
   * Inserts a template and all its exercises into the database
   */
  private static async insertTemplate(db: any, template: TemplateData): Promise<void> {
    // Insert main template record
    const templateId = await this.insertTemplateRecord(db, template);

    // Insert all exercises for this template
    await this.insertTemplateExercises(db, templateId, template.exercises);
  }

  /**
   * Inserts template record into workout_templates table
   */
  private static async insertTemplateRecord(db: any, template: TemplateData): Promise<string> {
    await db.runAsync(
      `INSERT INTO workout_templates (
        id,
        name,
        description,
        duration_minutes,
        difficulty,
        target_muscles,
        required_equipment,
        is_custom,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        template.id,
        template.name,
        template.description,
        template.duration,
        template.difficulty,
        JSON.stringify(template.targetMuscles),
        JSON.stringify(template.equipments),
        0, // is_custom = false (seeded template)
        new Date().toISOString()
      ]
    );

    return template.id;
  }

  /**
   * Inserts all exercises for a template into template_exercises table
   */
  private static async insertTemplateExercises(
    db: any,
    templateId: string,
    exercises: TemplateExercise[]
  ): Promise<void> {
    for (let i = 0; i < exercises.length; i++) {
      const exercise = exercises[i];
      
      // Verify exercise exists in exercises table
      const exerciseExists = await this.verifyExerciseExists(db, exercise.exerciseId);
      if (!exerciseExists) {
        console.warn(`⚠️ Exercise ${exercise.exerciseId} (${exercise.name}) not found in database`);
        continue; // Skip this exercise but continue with others
      }

      await db.runAsync(
        `INSERT INTO template_exercises (
          id,
          template_id,
          exercise_id,
          order_index,
          sets,
          reps,
          rest_seconds,
          notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `${templateId}_ex_${i + 1}`,
          templateId,
          exercise.exerciseId,
          i + 1, // 1-indexed order
          exercise.sets,
          exercise.reps,
          exercise.restSeconds,
          exercise.notes || ''
        ]
      );
    }
  }

  /**
   * Verifies an exercise exists in the exercises table
   */
  private static async verifyExerciseExists(db: any, exerciseId: string): Promise<boolean> {
    const result = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM exercises WHERE id = ?',
      [exerciseId]
    ) as { count: number } | undefined;
    return (result?.count || 0) > 0;
  }

  /**
   * Creates indexes on template tables for faster queries
   */
  static async createTemplateIndexes(db: any): Promise<void> {
    console.log('📊 Creating template indexes...');

    try {
      await db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_templates_difficulty ON workout_templates(difficulty);
        CREATE INDEX IF NOT EXISTS idx_template_exercises_template_id ON template_exercises(template_id);
        CREATE INDEX IF NOT EXISTS idx_template_exercises_exercise_id ON template_exercises(exercise_id);
      `);
      console.log('✅ Template indexes created');
    } catch (error) {
      console.error('Failed to create template indexes:', error);
      // Don't throw - indexes are optional optimization
    }
  }


}

// Export the main seeding function
// Export helper functions
export async function createTemplateIndexes(db: any): Promise<void> {
  await TemplateSeeder.createTemplateIndexes(db);
}

export async function getTemplateSeedingStats(db: any): Promise<any> {
  const templateCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM workout_templates');
  const exerciseCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM template_exercises');
  
  return {
    templates: templateCount?.count || 0,
    exercises: exerciseCount?.count || 0,
  };
}

export async function seedTemplates(db: any): Promise<void> {
  console.log('[Seeder] Starting template seeding...');
  
  try {
    // Seed all templates from JSON files
    const templatesSeeded = await TemplateSeeder.seedTemplates(db);
    await TemplateSeeder.createTemplateIndexes(db);
    
    console.log(`[Seeder] ✅ Template seeding complete (${templatesSeeded} templates seeded)`);
  } catch (error) {
    console.error('[Seeder] Template seeding failed:', error);
    // Don't throw - let app continue without templates
  }
}
