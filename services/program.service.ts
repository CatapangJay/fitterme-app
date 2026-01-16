/**
 * Program Service
 * Handles CRUD operations for workout programs (seeded + custom)
 */

import { getDatabase } from '@/database/init';

export interface Program {
  id: string;
  name: string;
  description: string;
  durationWeeks: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  split: string;
  targetMuscles: string[];
  requiredEquipment: string[];
  isCustom: boolean;
  userId?: string;
  imageUrl?: string;
  rating?: number;
  createdAt: Date;
}

export interface ProgramWeek {
  id: string;
  programId: string;
  weekNumber: number;
  name: string;
  description?: string;
  focus?: string;
}

export interface ProgramDay {
  id: string;
  weekId: string;
  dayNumber: number;
  name: string;
  description?: string;
  estimatedDuration: number;
  targetMuscles: string[];
}

export interface ProgramExercise {
  id: string;
  dayId: string;
  exerciseId: string;
  orderNum: number;
  sets: number;
  reps: string;
  restSeconds: number;
  tempo?: string;
  notes?: string;
  isSupersetWith?: number;
}

export class ProgramService {
  /**
   * Get all programs (seeded + user's custom programs)
   */
  static async getAll(userId?: string): Promise<Program[]> {
    try {
      const db = await getDatabase();
      const query = userId
        ? 'SELECT * FROM programs WHERE is_custom = 0 OR user_id = ? ORDER BY difficulty, name'
        : 'SELECT * FROM programs WHERE is_custom = 0 ORDER BY difficulty, name';
      const params = userId ? [userId] : [];
      const result = await db.getAllAsync<any>(query, params);
      return result.map(row => this.transformProgramRow(row));
    } catch (error) {
      console.error('ProgramService.getAll error:', error);
      throw new Error(`Failed to fetch programs: ${error}`);
    }
  }

  /**
   * Get program by ID
   */
  static async getById(programId: string): Promise<Program | null> {
    try {
      const db = await getDatabase();
      const result = await db.getFirstAsync<any>(
        'SELECT * FROM programs WHERE id = ?',
        [programId]
      );
      
      if (!result) return null;
      return this.transformProgramRow(result);
    } catch (error) {
      console.error('ProgramService.getById error:', error);
      throw new Error(`Failed to fetch program: ${error}`);
    }
  }

  /**
   * Get program with all weeks, days, and exercises
   */
  static async getProgramDetails(programId: string): Promise<{
    program: Program;
    weeks: (ProgramWeek & { days: (ProgramDay & { exercises: ProgramExercise[] })[] })[];
  } | null> {
    try {
      const db = await getDatabase();
      
      // Get program
      const program = await this.getById(programId);
      if (!program) return null;

      // Get weeks
      const weeksResult = await db.getAllAsync<any>(
        'SELECT * FROM program_weeks WHERE program_id = ? ORDER BY week_number',
        [programId]
      );

      const weeks = [];
      for (const weekRow of weeksResult) {
        const week = this.transformWeekRow(weekRow);
        
        // Get days for this week
        const daysResult = await db.getAllAsync<any>(
          'SELECT * FROM program_days WHERE week_id = ? ORDER BY day_number',
          [week.id]
        );

        const days = [];
        for (const dayRow of daysResult) {
          const day = this.transformDayRow(dayRow);
          
          // Get exercises for this day
          const exercisesResult = await db.getAllAsync<any>(
            'SELECT * FROM program_exercises WHERE day_id = ? ORDER BY order_num',
            [day.id]
          );
          
          const exercises = exercisesResult.map(row => this.transformExerciseRow(row));
          days.push({ ...day, exercises });
        }

        weeks.push({ ...week, days });
      }

      return { program, weeks };
    } catch (error) {
      console.error('ProgramService.getProgramDetails error:', error);
      throw new Error(`Failed to fetch program details: ${error}`);
    }
  }

  /**
   * Filter programs by difficulty
   */
  static async getByDifficulty(
    difficulty: 'beginner' | 'intermediate' | 'advanced',
    userId?: string
  ): Promise<Program[]> {
    try {
      const db = await getDatabase();
      const query = userId
        ? 'SELECT * FROM programs WHERE difficulty = ? AND (is_custom = 0 OR user_id = ?) ORDER BY name'
        : 'SELECT * FROM programs WHERE difficulty = ? AND is_custom = 0 ORDER BY name';
      const params = userId ? [difficulty, userId] : [difficulty];
      const result = await db.getAllAsync<any>(query, params);
      return result.map(row => this.transformProgramRow(row));
    } catch (error) {
      console.error('ProgramService.getByDifficulty error:', error);
      throw new Error(`Failed to filter by difficulty: ${error}`);
    }
  }

  /**
   * Get program count
   */
  static async getProgramCount(userId?: string): Promise<{
    total: number;
    seeded: number;
    custom: number;
  }> {
    try {
      const db = await getDatabase();
      
      const totalQuery = userId
        ? 'SELECT COUNT(*) as count FROM programs WHERE is_custom = 0 OR user_id = ?'
        : 'SELECT COUNT(*) as count FROM programs WHERE is_custom = 0';
      const totalParams = userId ? [userId] : [];
      const totalResult = await db.getFirstAsync<{ count: number }>(totalQuery, totalParams);
      
      const seededResult = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM programs WHERE is_custom = 0'
      );
      
      const customQuery = userId
        ? 'SELECT COUNT(*) as count FROM programs WHERE is_custom = 1 AND user_id = ?'
        : 'SELECT COUNT(*) as count FROM programs WHERE is_custom = 1';
      const customParams = userId ? [userId] : [];
      const customResult = await db.getFirstAsync<{ count: number }>(customQuery, customParams);

      return {
        total: totalResult?.count || 0,
        seeded: seededResult?.count || 0,
        custom: customResult?.count || 0,
      };
    } catch (error) {
      console.error('ProgramService.getProgramCount error:', error);
      return { total: 0, seeded: 0, custom: 0 };
    }
  }

  /**
   * Get user's active program (if any)
   */
  static async getActiveProgram(userId: string): Promise<{
    program: Program;
    currentWeek: number;
    startDate: Date;
    completedWorkouts: number;
    totalWorkouts: number;
    progressPercentage: number;
    todaysWorkout?: {
      dayNumber: number;
      name: string;
      exercises: number;
      estimatedDuration: number;
    };
  } | null> {
    try {
      console.log('[ProgramService] Getting database instance...');
      const db = await getDatabase();
      console.log('[ProgramService] Database instance obtained');
      
      // Get active program record
      console.log('[ProgramService] Querying active program for user:', userId);
      const activeResult = await db.getFirstAsync<any>(
        `SELECT ap.*, p.*
         FROM active_programs ap
         JOIN programs p ON ap.program_id = p.id
         WHERE ap.user_id = ? AND ap.is_completed = 0
         ORDER BY ap.start_date DESC
         LIMIT 1`,
        [userId]
      );

      if (!activeResult) {
        console.log('[ProgramService] No active program found');
        return null;
      }

      console.log('[ProgramService] Active program found:', activeResult.program_id);

      const program = this.transformProgramRow({
        id: activeResult.program_id,
        name: activeResult.name,
        description: activeResult.description,
        duration_weeks: activeResult.duration_weeks,
        difficulty: activeResult.difficulty,
        split: activeResult.split,
        target_muscles: activeResult.target_muscles,
        required_equipment: activeResult.required_equipment,
        is_custom: activeResult.is_custom,
        user_id: activeResult.user_id,
        image_url: activeResult.image_url,
        rating: activeResult.rating,
        created_at: activeResult.created_at,
      });

      // Calculate today's workout day number (simplified - assumes workout every day)
      const startDate = new Date(activeResult.start_date);
      const today = new Date();
      const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const currentDayInWeek = (daysDiff % 7) + 1;

      // Get today's workout if it exists
      let todaysWorkout;
      const dayResult = await db.getFirstAsync<any>(
        `SELECT pd.*, COUNT(pe.id) as exercise_count
         FROM program_weeks pw
         JOIN program_days pd ON pw.id = pd.week_id
         LEFT JOIN program_exercises pe ON pd.id = pe.day_id
         WHERE pw.program_id = ? AND pw.week_number = ? AND pd.day_number = ?
         GROUP BY pd.id`,
        [activeResult.program_id, activeResult.current_week, currentDayInWeek]
      );

      if (dayResult) {
        todaysWorkout = {
          dayNumber: dayResult.day_number,
          name: dayResult.name,
          exercises: dayResult.exercise_count,
          estimatedDuration: dayResult.estimated_duration,
        };
      }

      console.log('[ProgramService] Returning active program data');
      return {
        program,
        currentWeek: activeResult.current_week,
        startDate: new Date(activeResult.start_date),
        completedWorkouts: activeResult.completed_workouts,
        totalWorkouts: activeResult.total_workouts,
        progressPercentage: activeResult.progress_percentage,
        todaysWorkout,
      };
    } catch (error: any) {
      console.error('[ProgramService] getActiveProgram error:', error);
      console.error('[ProgramService] Error stack:', error.stack);
      throw new Error(`Failed to get active program: ${error.message || error}`);
    }
  }

  /**
   * Start a program for a user
   */
  static async startProgram(userId: string, programId: string): Promise<void> {
    try {
      const db = await getDatabase();

      // First, mark any existing active programs as completed
      await db.runAsync(
        'UPDATE active_programs SET is_completed = 1, completed_at = ? WHERE user_id = ? AND is_completed = 0',
        [new Date().toISOString(), userId]
      );

      // Get program details to calculate total workouts
      const program = await this.getById(programId);
      if (!program) {
        throw new Error('Program not found');
      }

      // Count total workout days in the program
      const countResult = await db.getFirstAsync<{ total: number }>(
        `SELECT COUNT(pd.id) as total
         FROM program_weeks pw
         JOIN program_days pd ON pw.id = pd.week_id
         WHERE pw.program_id = ?`,
        [programId]
      );
      const totalWorkouts = countResult?.total || 0;

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + program.durationWeeks * 7);

      // Create new active program record
      const id = `ap_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      await db.runAsync(
        `INSERT INTO active_programs (
          id, user_id, program_id, current_week, start_date, end_date, 
          completed_workouts, total_workouts, progress_percentage, is_completed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, userId, programId, 1, startDate.toISOString(), endDate.toISOString(), 0, totalWorkouts, 0, 0]
      );
    } catch (error) {
      console.error('ProgramService.startProgram error:', error);
      throw new Error(`Failed to start program: ${error}`);
    }
  }

  /**
   * Transform database row to Program object
   */
  /**
   * Get exercises for today's workout
   */
  static async getTodaysWorkoutExercises(userId: string, programId: string): Promise<{
    dayId: string;
    dayName: string;
    exercises: (ProgramExercise & { exerciseDetails?: any })[];
  } | null> {
    try {
      const db = await getDatabase();
      
      // Get active program to determine current week
      const activeResult = await db.getFirstAsync<any>(
        `SELECT current_week, start_date FROM active_programs
         WHERE user_id = ? AND program_id = ? AND is_completed = 0
         ORDER BY start_date DESC LIMIT 1`,
        [userId, programId]
      );

      if (!activeResult) return null;

      // Calculate today's workout day number
      const startDate = new Date(activeResult.start_date);
      const today = new Date();
      const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const currentDayInWeek = (daysDiff % 7) + 1;

      // Get today's workout day
      const dayResult = await db.getFirstAsync<any>(
        `SELECT pd.id, pd.name
         FROM program_weeks pw
         JOIN program_days pd ON pw.id = pd.week_id
         WHERE pw.program_id = ? AND pw.week_number = ? AND pd.day_number = ?
         LIMIT 1`,
        [programId, activeResult.current_week, currentDayInWeek]
      );

      if (!dayResult) return null;

      // Get exercises for this day
      const exercisesResult = await db.getAllAsync<any>(
        'SELECT * FROM program_exercises WHERE day_id = ? ORDER BY order_num',
        [dayResult.id]
      );

      const exercises = exercisesResult.map(row => this.transformExerciseRow(row));

      return {
        dayId: dayResult.id,
        dayName: dayResult.name,
        exercises,
      };
    } catch (error) {
      console.error('ProgramService.getTodaysWorkoutExercises error:', error);
      throw new Error(`Failed to get today's workout exercises: ${error}`);
    }
  }

  private static transformProgramRow(row: any): Program {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      durationWeeks: row.duration_weeks,
      difficulty: row.difficulty,
      split: row.split,
      targetMuscles: JSON.parse(row.target_muscles),
      requiredEquipment: JSON.parse(row.required_equipment),
      isCustom: row.is_custom === 1,
      userId: row.user_id,
      imageUrl: row.image_url,
      rating: row.rating,
      createdAt: new Date(row.created_at),
    };
  }

  private static transformWeekRow(row: any): ProgramWeek {
    return {
      id: row.id,
      programId: row.program_id,
      weekNumber: row.week_number,
      name: row.name,
      description: row.description,
      focus: row.focus,
    };
  }

  private static transformDayRow(row: any): ProgramDay {
    return {
      id: row.id,
      weekId: row.week_id,
      dayNumber: row.day_number,
      name: row.name,
      description: row.description,
      estimatedDuration: row.estimated_duration,
      targetMuscles: JSON.parse(row.target_muscles),
    };
  }

  private static transformExerciseRow(row: any): ProgramExercise {
    return {
      id: row.id,
      dayId: row.day_id,
      exerciseId: row.exercise_id,
      orderNum: row.order_num,
      sets: row.sets,
      reps: row.reps,
      restSeconds: row.rest_seconds,
      tempo: row.tempo,
      notes: row.notes,
      isSupersetWith: row.is_superset_with,
    };
  }
}
