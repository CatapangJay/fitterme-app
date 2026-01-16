/**
 * Template Service
 * Handles CRUD operations for workout templates (single-session workouts)
 */

import { getDatabase } from '@/database/init';

export interface WorkoutTemplate {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  targetMuscles: string[];
  requiredEquipment: string[];
  isCustom: boolean;
  userId?: string;
  imageUrl?: string;
  rating?: number;
  isFavorite: boolean;
  createdAt: Date;
}

export interface TemplateExercise {
  id: string;
  templateId: string;
  exerciseId: string;
  orderIndex: number;
  sets: number;
  reps: string;
  restSeconds: number;
  notes?: string;
}

export class TemplateService {
  /**
   * Get all templates (seeded + user's custom templates)
   */
  static async getAll(userId?: string): Promise<WorkoutTemplate[]> {
    try {
      const db = await getDatabase();
      const query = userId
        ? 'SELECT * FROM workout_templates WHERE is_custom = 0 OR user_id = ? ORDER BY difficulty, name'
        : 'SELECT * FROM workout_templates WHERE is_custom = 0 ORDER BY difficulty, name';
      const params = userId ? [userId] : [];
      const result = await db.getAllAsync<any>(query, params);
      return result.map(row => this.transformTemplateRow(row));
    } catch (error) {
      console.error('TemplateService.getAll error:', error);
      throw new Error(`Failed to fetch templates: ${error}`);
    }
  }

  /**
   * Get template by ID
   */
  static async getById(templateId: string): Promise<WorkoutTemplate | null> {
    try {
      const db = await getDatabase();
      const result = await db.getFirstAsync<any>(
        'SELECT * FROM workout_templates WHERE id = ?',
        [templateId]
      );
      
      if (!result) return null;
      return this.transformTemplateRow(result);
    } catch (error) {
      console.error('TemplateService.getById error:', error);
      throw new Error(`Failed to fetch template: ${error}`);
    }
  }

  /**
   * Get template with all exercises
   */
  static async getTemplateDetails(templateId: string): Promise<{
    template: WorkoutTemplate;
    exercises: TemplateExercise[];
  } | null> {
    try {
      const db = await getDatabase();
      
      // Get template
      const template = await this.getById(templateId);
      if (!template) return null;

      // Get exercises
      const exercisesResult = await db.getAllAsync<any>(
        'SELECT * FROM template_exercises WHERE template_id = ? ORDER BY order_index',
        [templateId]
      );

      const exercises = exercisesResult.map(row => this.transformExerciseRow(row));

      return { template, exercises };
    } catch (error) {
      console.error('TemplateService.getTemplateDetails error:', error);
      throw new Error(`Failed to fetch template details: ${error}`);
    }
  }

  /**
   * Get favorite templates
   */
  static async getFavorites(userId: string): Promise<WorkoutTemplate[]> {
    try {
      const db = await getDatabase();
      const result = await db.getAllAsync<any>(
        'SELECT * FROM workout_templates WHERE (is_custom = 0 OR user_id = ?) AND is_favorite = 1 ORDER BY name',
        [userId]
      );
      return result.map(row => this.transformTemplateRow(row));
    } catch (error) {
      console.error('TemplateService.getFavorites error:', error);
      throw new Error(`Failed to fetch favorite templates: ${error}`);
    }
  }

  /**
   * Filter templates by difficulty
   */
  static async getByDifficulty(
    difficulty: 'beginner' | 'intermediate' | 'advanced',
    userId?: string
  ): Promise<WorkoutTemplate[]> {
    try {
      const db = await getDatabase();
      const query = userId
        ? 'SELECT * FROM workout_templates WHERE difficulty = ? AND (is_custom = 0 OR user_id = ?) ORDER BY name'
        : 'SELECT * FROM workout_templates WHERE difficulty = ? AND is_custom = 0 ORDER BY name';
      const params = userId ? [difficulty, userId] : [difficulty];
      const result = await db.getAllAsync<any>(query, params);
      return result.map(row => this.transformTemplateRow(row));
    } catch (error) {
      console.error('TemplateService.getByDifficulty error:', error);
      throw new Error(`Failed to filter by difficulty: ${error}`);
    }
  }

  /**
   * Get template count
   */
  static async getTemplateCount(userId?: string): Promise<{
    total: number;
    seeded: number;
    custom: number;
    favorites: number;
  }> {
    try {
      const db = await getDatabase();
      
      const totalQuery = userId
        ? 'SELECT COUNT(*) as count FROM workout_templates WHERE is_custom = 0 OR user_id = ?'
        : 'SELECT COUNT(*) as count FROM workout_templates WHERE is_custom = 0';
      const totalParams = userId ? [userId] : [];
      const totalResult = await db.getFirstAsync<{ count: number }>(totalQuery, totalParams);
      
      const seededResult = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM workout_templates WHERE is_custom = 0'
      );
      
      const customQuery = userId
        ? 'SELECT COUNT(*) as count FROM workout_templates WHERE is_custom = 1 AND user_id = ?'
        : 'SELECT COUNT(*) as count FROM workout_templates WHERE is_custom = 1';
      const customParams = userId ? [userId] : [];
      const customResult = await db.getFirstAsync<{ count: number }>(customQuery, customParams);

      const favoritesQuery = userId
        ? 'SELECT COUNT(*) as count FROM workout_templates WHERE (is_custom = 0 OR user_id = ?) AND is_favorite = 1'
        : 'SELECT COUNT(*) as count FROM workout_templates WHERE is_favorite = 1';
      const favoritesParams = userId ? [userId] : [];
      const favoritesResult = await db.getFirstAsync<{ count: number }>(favoritesQuery, favoritesParams);

      return {
        total: totalResult?.count || 0,
        seeded: seededResult?.count || 0,
        custom: customResult?.count || 0,
        favorites: favoritesResult?.count || 0,
      };
    } catch (error) {
      console.error('TemplateService.getTemplateCount error:', error);
      return { total: 0, seeded: 0, custom: 0, favorites: 0 };
    }
  }

  /**
   * Transform database row to WorkoutTemplate object
   */
  private static transformTemplateRow(row: any): WorkoutTemplate {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      durationMinutes: row.duration_minutes,
      difficulty: row.difficulty,
      targetMuscles: JSON.parse(row.target_muscles),
      requiredEquipment: JSON.parse(row.required_equipment),
      isCustom: row.is_custom === 1,
      userId: row.user_id,
      imageUrl: row.image_url,
      rating: row.rating,
      isFavorite: row.is_favorite === 1,
      createdAt: new Date(row.created_at),
    };
  }

  private static transformExerciseRow(row: any): TemplateExercise {
    return {
      id: row.id,
      templateId: row.template_id,
      exerciseId: row.exercise_id,
      orderIndex: row.order_index,
      sets: row.sets,
      reps: row.reps,
      restSeconds: row.rest_seconds,
      notes: row.notes,
    };
  }
}
