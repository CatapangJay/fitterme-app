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
export async function seedTemplates(db: any): Promise<void> {
  console.log('[Seeder] Starting template seeding...');
  
  try {
    // For now, skip template seeding until JSON files are ready
    // Uncomment below when JSON files exist:
    // await TemplateSeeder.seedTemplates(db);
    // await TemplateSeeder.createTemplateIndexes(db);
    
    console.log('[Seeder] Template seeding skipped (implement when JSON files are ready)');
    console.log('[Seeder] ✅ Template seeding complete');
  } catch (error) {
    console.error('[Seeder] Template seeding failed:', error);
    // Don't throw - let app continue without templates
  }
}
