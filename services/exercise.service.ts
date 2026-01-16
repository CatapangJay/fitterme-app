/**
 * Exercise Service
 * Handles CRUD operations for exercises (seeded + custom)
 * Provides filtering, search, and substitution functionality
 */

import { getDatabase } from '@/database/init';
import { Exercise } from '@/types/exercise.types';

export class ExerciseService {
  /**
   * Get exercise by ID
   */
  static async getById(exerciseId: string): Promise<Exercise | null> {
    try {
      const db = await getDatabase();
      const result = await db.getFirstAsync<any>(
        'SELECT * FROM exercises WHERE id = ?',
        [exerciseId]
      );
      
      if (!result) return null;
      return this.transformRow(result);
    } catch (error) {
      console.error('ExerciseService.getById error:', error);
      throw new Error(`Failed to fetch exercise: ${error}`);
    }
  }

  /**
   * Get all exercises (seeded + user's custom exercises)
   */
  static async getAll(userId?: string): Promise<Exercise[]> {
    try {
      const db = await getDatabase();
      const query = userId
        ? 'SELECT * FROM exercises WHERE is_custom = 0 OR user_id = ? ORDER BY name'
        : 'SELECT * FROM exercises WHERE is_custom = 0 ORDER BY name';
      const params = userId ? [userId] : [];
      const result = await db.getAllAsync<any>(query, params);
      return result.map(row => this.transformRow(row));
    } catch (error) {
      console.error('ExerciseService.getAll error:', error);
      throw new Error(`Failed to fetch exercises: ${error}`);
    }
  }

  /**
   * Search exercises by name
   */
  static async search(query: string, userId?: string): Promise<Exercise[]> {
    try {
      const db = await getDatabase();
      const sqlQuery = userId
        ? 'SELECT * FROM exercises WHERE (is_custom = 0 OR user_id = ?) AND name LIKE ? ORDER BY name'
        : 'SELECT * FROM exercises WHERE is_custom = 0 AND name LIKE ? ORDER BY name';
      const searchPattern = `%${query}%`;
      const params = userId ? [userId, searchPattern] : [searchPattern];
      const result = await db.getAllAsync<any>(sqlQuery, params);
      return result.map(row => this.transformRow(row));
    } catch (error) {
      console.error('ExerciseService.search error:', error);
      throw new Error(`Failed to search exercises: ${error}`);
    }
  }

  /**
   * Filter exercises by target muscles
   */
  static async getByTargetMuscles(
    targetMuscles: string[],
    userId?: string
  ): Promise<Exercise[]> {
    try {
      // Note: Since target_muscles is stored as JSON array, we need to use JSON functions
      // This is a simplified version - actual implementation would use JSON_EXTRACT
      const exercises = await this.getAll(userId);
      return exercises.filter((exercise) =>
        targetMuscles.some((muscle) => exercise.targetMuscles.includes(muscle as any))
      );
    } catch (error) {
      console.error('ExerciseService.getByTargetMuscles error:', error);
      throw new Error(`Failed to filter by target muscles: ${error}`);
    }
  }

  /**
   * Filter exercises by equipment
   */
  static async getByEquipment(
    equipment: string[],
    userId?: string
  ): Promise<Exercise[]> {
    try {
      const exercises = await this.getAll(userId);
      return exercises.filter((exercise) =>
        exercise.equipments.some((eq) => equipment.includes(eq))
      );
    } catch (error) {
      console.error('ExerciseService.getByEquipment error:', error);
      throw new Error(`Failed to filter by equipment: ${error}`);
    }
  }

  /**
   * Filter exercises by body part
   */
  static async getByBodyPart(
    bodyParts: string[],
    userId?: string
  ): Promise<Exercise[]> {
    try {
      const exercises = await this.getAll(userId);
      return exercises.filter((exercise) =>
        exercise.bodyParts.some((bp) => bodyParts.includes(bp))
      );
    } catch (error) {
      console.error('ExerciseService.getByBodyPart error:', error);
      throw new Error(`Failed to filter by body part: ${error}`);
    }
  }

  /**
   * Get user's custom exercises only
   */
  static async getUserExercises(userId: string): Promise<Exercise[]> {
    try {
      const db = await getDatabase();
      const result = await db.getAllAsync<any>(
        'SELECT * FROM exercises WHERE is_custom = 1 AND user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      return result.map(row => this.transformRow(row));
    } catch (error) {
      console.error('ExerciseService.getUserExercises error:', error);
      throw new Error(`Failed to fetch user exercises: ${error}`);
    }
  }

  /**
   * Create custom exercise
   */
  static async createCustomExercise(
    exercise: Omit<Exercise, 'id' | 'createdAt'>,
    userId: string
  ): Promise<Exercise> {
    try {
      const db = await getDatabase();
      const id = Date.now().toString();
      const now = new Date().toISOString();

      await db.runAsync(
        `INSERT INTO exercises (
          id, name, gif_url, target_muscles, body_parts, equipments,
          secondary_muscles, instructions, is_custom, user_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          exercise.name,
          exercise.gifUrl || '',
          JSON.stringify(exercise.targetMuscles),
          JSON.stringify(exercise.bodyParts),
          JSON.stringify(exercise.equipments),
          JSON.stringify(exercise.secondaryMuscles || []),
          JSON.stringify(exercise.instructions || []),
          1, // is_custom = true
          userId,
          now,
        ]
      );

      const newExercise: Exercise = {
        ...exercise,
        id,
        createdAt: new Date(now),
      };

      return newExercise;
    } catch (error) {
      console.error('ExerciseService.createCustomExercise error:', error);
      throw new Error(`Failed to create custom exercise: ${error}`);
    }
  }

  /**
   * Update custom exercise
   * Only allows updating user's own custom exercises
   */
  static async updateCustomExercise(
    exerciseId: string,
    updates: Partial<Exercise>,
    userId: string
  ): Promise<Exercise> {
    try {
      const db = await getDatabase();
      
      // Verify ownership
      const exercise = await this.getById(exerciseId);
      if (!exercise) {
        throw new Error('Exercise not found');
      }
      if (!exercise.isCustom) {
        throw new Error('Cannot update seeded exercise');
      }

      const fields: string[] = [];
      const values: any[] = [];
      
      if (updates.name) {
        fields.push('name = ?');
        values.push(updates.name);
      }
      if (updates.targetMuscles) {
        fields.push('target_muscles = ?');
        values.push(JSON.stringify(updates.targetMuscles));
      }
      if (updates.bodyParts) {
        fields.push('body_parts = ?');
        values.push(JSON.stringify(updates.bodyParts));
      }
      if (updates.equipments) {
        fields.push('equipments = ?');
        values.push(JSON.stringify(updates.equipments));
      }
      if (updates.instructions) {
        fields.push('instructions = ?');
        values.push(JSON.stringify(updates.instructions));
      }
      
      values.push(exerciseId, userId);
      
      await db.runAsync(
        `UPDATE exercises SET ${fields.join(', ')} WHERE id = ? AND user_id = ? AND is_custom = 1`,
        values
      );

      return { ...exercise, ...updates };
    } catch (error) {
      console.error('ExerciseService.updateCustomExercise error:', error);
      throw new Error(`Failed to update custom exercise: ${error}`);
    }
  }

  /**
   * Delete custom exercise
   * Only allows deleting user's own custom exercises
   */
  static async deleteCustomExercise(
    exerciseId: string,
    userId: string
  ): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        'DELETE FROM exercises WHERE id = ? AND user_id = ? AND is_custom = 1',
        [exerciseId, userId]
      );
      
      if (result.changes === 0) {
        throw new Error('Cannot delete seeded exercise or exercise not found');
      }
    } catch (error) {
      console.error('ExerciseService.deleteCustomExercise error:', error);
      throw new Error(`Failed to delete custom exercise: ${error}`);
    }
  }

  /**
   * Find exercise substitutions/alternatives
   * Returns exercises with same target muscles but different equipment
   */
  static async findSubstitutions(
    exerciseId: string,
    userId?: string
  ): Promise<Exercise[]> {
    try {
      const originalExercise = await this.getById(exerciseId);
      if (!originalExercise) {
        throw new Error('Exercise not found');
      }

      // Find exercises with same target muscles but different equipment
      const allExercises = await this.getByTargetMuscles(
        originalExercise.targetMuscles,
        userId
      );

      // Filter out the original exercise and keep only different equipment
      return allExercises.filter(
        (exercise) =>
          exercise.id !== exerciseId &&
          !exercise.equipments.every((eq) =>
            originalExercise.equipments.includes(eq)
          )
      );
    } catch (error) {
      console.error('ExerciseService.findSubstitutions error:', error);
      throw new Error(`Failed to find substitutions: ${error}`);
    }
  }

  /**
   * Get exercise count by category
   */
  static async getExerciseCount(userId?: string): Promise<{
    total: number;
    seeded: number;
    custom: number;
  }> {
    try {
      const db = await getDatabase();
      
      const totalQuery = userId
        ? 'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0 OR user_id = ?'
        : 'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0';
      const totalParams = userId ? [userId] : [];
      const totalResult = await db.getFirstAsync<{ count: number }>(totalQuery, totalParams);
      
      const seededResult = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
      );
      
      const customQuery = userId
        ? 'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 1 AND user_id = ?'
        : 'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 1';
      const customParams = userId ? [userId] : [];
      const customResult = await db.getFirstAsync<{ count: number }>(customQuery, customParams);

      return {
        total: totalResult?.count || 0,
        seeded: seededResult?.count || 0,
        custom: customResult?.count || 0,
      };
    } catch (error) {
      console.error('ExerciseService.getExerciseCount error:', error);
      return { total: 0, seeded: 0, custom: 0 };
    }
  }

  /**
   * Transform database row to Exercise object
   * Converts snake_case to camelCase and parses JSON fields
   */
  private static transformRow(row: any): Exercise {
    return {
      id: row.id,
      name: row.name,
      gifUrl: row.gif_url,
      targetMuscles: JSON.parse(row.target_muscles),
      bodyParts: JSON.parse(row.body_parts),
      equipments: JSON.parse(row.equipments),
      secondaryMuscles: JSON.parse(row.secondary_muscles),
      instructions: JSON.parse(row.instructions),
      isCustom: row.is_custom === 1,
      createdAt: new Date(row.created_at),
    };
  }
}
