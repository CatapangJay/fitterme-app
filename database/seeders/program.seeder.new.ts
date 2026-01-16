/**
 * This file is kept for reference/backup purposes.
 * The main program seeding logic is in program.seeder.ts
 * 
 * Seeds workout programs from JSON files into the database.
 * Populates programs, program_weeks, program_days, and program_exercises tables.
 */

/**
 * Seeds workout programs from JSON files into the database.
 * @param _db Database instance (unused, kept for interface compatibility)
 */
export async function seedPrograms(_db: any): Promise<void> {
  console.log('[Seeder] This seeder is deprecated. Use program.seeder.ts instead.');
}
