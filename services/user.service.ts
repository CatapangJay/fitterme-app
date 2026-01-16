/**
 * User Profile Service
 * Handles CRUD operations for user profiles in SQLite database
 */

import { getDatabase } from '@/database/init';
import { calculateCompleteTDEE } from '@/services/logic.controller';
import { calculateMacros } from '@/services/macro.calculator';
import { recommendWorkoutSplit } from '@/services/workout-split.selector';
import { Biometrics, FitnessGoal, MacroTargets, UserProfile } from '@/types/user.types';

export class UserService {
  /**
   * Create a new user profile
   * Calculates TDEE and macros automatically
   */
  static async createProfile(profile: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserProfile> {
    try {
      console.log('[UserService] Starting createProfile...');
      
      const now = new Date();
      const id = Date.now().toString(); // Simple ID generation

      console.log('[UserService] Calculating TDEE...');
      // Calculate TDEE using user's biometrics and goals
      const tdeeResult = calculateCompleteTDEE(
        profile.biometrics.weightKg,
        profile.biometrics.heightCm,
        profile.biometrics.age,
        profile.biometrics.gender,
        profile.goals.activityLevel,
        profile.goals.fitnessGoal
      );

      console.log('[UserService] Calculating macros...');
      // Calculate macros using TDEE and user profile
      const macroResult = calculateMacros(
        tdeeResult.tdee,
        profile.biometrics.weightKg,
        profile.biometrics.bodyComposition,
        profile.goals.fitnessGoal,
        profile.biometrics.gender
      );

      // Create macro targets object
      const macroTargets: MacroTargets = {
        tdee: tdeeResult.tdee,
        targetCalories: macroResult.targetCalories,
        proteinGrams: macroResult.proteinGrams,
        fatGrams: macroResult.fatGrams,
        carbsGrams: macroResult.carbsGrams,
      };

      console.log('[UserService] Recommending workout split...');
      // Recommend workout split
      const workoutSplitInfo = recommendWorkoutSplit(
        profile.goals.daysPerWeek,
        profile.goals.equipment as any
      );

      const fullProfile: UserProfile = {
        ...profile,
        id,
        macroTargets,
        recommendedSplit: workoutSplitInfo.split,
        createdAt: now,
        updatedAt: now,
      };

      console.log('[UserService] Getting database connection...');
      // Insert into SQLite database
      const db = await getDatabase();
      
      if (!db) {
        throw new Error('Database not available');
      }

      console.log('[UserService] Inserting into database...');
      await db.runAsync(
        `INSERT INTO users (
          id, name, email, photo_url, height_cm, weight_kg, age, gender,
          body_composition, body_fat_percentage, fitness_goal, activity_level,
          days_per_week, equipment, tdee, target_calories, protein_grams,
          fat_grams, carbs_grams, recommended_split, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          profile.name || '',
          profile.email || '',
          profile.photoUrl || '',
          profile.biometrics.heightCm,
          profile.biometrics.weightKg,
          profile.biometrics.age,
          profile.biometrics.gender,
          profile.biometrics.bodyComposition,
          profile.biometrics.bodyFatPercentage,
          profile.goals.fitnessGoal,
          profile.goals.activityLevel,
          profile.goals.daysPerWeek,
          JSON.stringify(profile.goals.equipment),
          macroTargets.tdee,
          macroTargets.targetCalories,
          macroTargets.proteinGrams,
          macroTargets.fatGrams,
          macroTargets.carbsGrams,
          workoutSplitInfo.split,
          now.toISOString(),
          now.toISOString(),
        ]
      );

      console.log('[UserService] Profile created successfully:', fullProfile.id);
      return fullProfile;
    } catch (error) {
      console.error('UserService.createProfile error:', error);
      throw new Error(`Failed to create profile: ${error}`);
    }
  }

  /**
   * Get user profile by ID
   */
  static async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const db = await getDatabase();
      const result = await db.getFirstAsync<any>(
        'SELECT * FROM users WHERE id = ?',
        [userId]
      );
      
      if (!result) return null;
      return this.transformRow(result);
    } catch (error) {
      console.error('UserService.getProfile error:', error);
      throw new Error(`Failed to fetch profile: ${error}`);
    }
  }

  /**
   * Update user profile
   * Recalculates TDEE and macros if relevant fields changed
   */
  static async updateProfile(
    userId: string,
    updates: Partial<Omit<UserProfile, 'id' | 'createdAt'>>
  ): Promise<UserProfile> {
    try {
      // Get current profile
      const currentProfile = await this.getProfile(userId);
      if (!currentProfile) {
        throw new Error('Profile not found');
      }

      // Check if we need to recalculate TDEE/macros
      const needsRecalculation = updates.biometrics || updates.goals;

      let macroTargets = currentProfile.macroTargets;
      let recommendedSplit = currentProfile.recommendedSplit;

      if (needsRecalculation) {
        const biometrics = updates.biometrics || currentProfile.biometrics;
        const goals = updates.goals || currentProfile.goals;

        const tdeeResult = calculateCompleteTDEE(
          biometrics.weightKg,
          biometrics.heightCm,
          biometrics.age,
          biometrics.gender,
          goals.activityLevel,
          goals.fitnessGoal
        );

        const macroResult = calculateMacros(
          tdeeResult.tdee,
          biometrics.weightKg,
          biometrics.bodyComposition,
          goals.fitnessGoal,
          biometrics.gender
        );

        macroTargets = {
          tdee: tdeeResult.tdee,
          targetCalories: macroResult.targetCalories,
          proteinGrams: macroResult.proteinGrams,
          fatGrams: macroResult.fatGrams,
          carbsGrams: macroResult.carbsGrams,
        };
      }

      // Check if workout split needs updating
      if (updates.goals) {
        const goals = updates.goals || currentProfile.goals;

        const workoutSplitInfo = recommendWorkoutSplit(goals.daysPerWeek, goals.equipment as any);
        recommendedSplit = workoutSplitInfo.split;
      }

      const updatedProfile: UserProfile = {
        ...currentProfile,
        ...updates,
        macroTargets,
        recommendedSplit,
        updatedAt: new Date(),
      };

      // Update in SQLite database
      const db = await getDatabase();
      await db.runAsync(
        `UPDATE users SET
          name = ?, email = ?, photo_url = ?, height_cm = ?, weight_kg = ?,
          age = ?, gender = ?, body_composition = ?, body_fat_percentage = ?,
          fitness_goal = ?, activity_level = ?, days_per_week = ?, equipment = ?,
          tdee = ?, target_calories = ?, protein_grams = ?, fat_grams = ?,
          carbs_grams = ?, recommended_split = ?, updated_at = ?
        WHERE id = ?`,
        [
          updatedProfile.name || '',
          updatedProfile.email || '',
          updatedProfile.photoUrl || '',
          updatedProfile.biometrics.heightCm,
          updatedProfile.biometrics.weightKg,
          updatedProfile.biometrics.age,
          updatedProfile.biometrics.gender,
          updatedProfile.biometrics.bodyComposition,
          updatedProfile.biometrics.bodyFatPercentage,
          updatedProfile.goals.fitnessGoal,
          updatedProfile.goals.activityLevel,
          updatedProfile.goals.daysPerWeek,
          JSON.stringify(updatedProfile.goals.equipment),
          updatedProfile.macroTargets.tdee,
          updatedProfile.macroTargets.targetCalories,
          updatedProfile.macroTargets.proteinGrams,
          updatedProfile.macroTargets.fatGrams,
          updatedProfile.macroTargets.carbsGrams,
          updatedProfile.recommendedSplit,
          updatedProfile.updatedAt.toISOString(),
          userId,
        ]
      );

      console.log('UserService.updateProfile: Profile updated', updatedProfile);
      return updatedProfile;
    } catch (error) {
      console.error('UserService.updateProfile error:', error);
      throw new Error(`Failed to update profile: ${error}`);
    }
  }

  /**
   * Update user biometrics (weight, height, age)
   * This is a convenience method for frequent weight updates
   */
  static async updateBiometrics(
    userId: string,
    biometrics: Partial<Biometrics>
  ): Promise<UserProfile> {
    try {
      const currentProfile = await this.getProfile(userId);
      if (!currentProfile) {
        throw new Error('Profile not found');
      }

      const updatedBiometrics: Biometrics = {
        ...currentProfile.biometrics,
        ...biometrics,
      };

      return await this.updateProfile(userId, { biometrics: updatedBiometrics });
    } catch (error) {
      console.error('UserService.updateBiometrics error:', error);
      throw new Error(`Failed to update biometrics: ${error}`);
    }
  }

  /**
   * Update user weight (most common biometric update)
   */
  static async updateWeight(userId: string, weightKg: number): Promise<UserProfile> {
    return await this.updateBiometrics(userId, { weightKg });
  }

  /**
   * Update user goal
   */
  static async updateGoal(userId: string, fitnessGoal: FitnessGoal): Promise<UserProfile> {
    const currentProfile = await this.getProfile(userId);
    if (!currentProfile) {
      throw new Error('Profile not found');
    }

    const updatedGoals = {
      ...currentProfile.goals,
      fitnessGoal,
    };

    return await this.updateProfile(userId, { goals: updatedGoals });
  }

  /**
   * Recalculate TDEE and macros for existing profile
   */
  static async recalculateMetrics(userId: string): Promise<UserProfile> {
    try {
      const profile = await this.getProfile(userId);
      if (!profile) {
        throw new Error('Profile not found');
      }

      const tdeeResult = calculateCompleteTDEE(
        profile.biometrics.weightKg,
        profile.biometrics.heightCm,
        profile.biometrics.age,
        profile.biometrics.gender,
        profile.goals.activityLevel,
        profile.goals.fitnessGoal
      );

      const macroResult = calculateMacros(
        tdeeResult.tdee,
        profile.biometrics.weightKg,
        profile.biometrics.bodyComposition,
        profile.goals.fitnessGoal,
        profile.biometrics.gender
      );

      const macroTargets = {
        tdee: tdeeResult.tdee,
        targetCalories: macroResult.targetCalories,
        proteinGrams: macroResult.proteinGrams,
        fatGrams: macroResult.fatGrams,
        carbsGrams: macroResult.carbsGrams,
      };

      return await this.updateProfile(userId, {
        macroTargets,
      });
    } catch (error) {
      console.error('UserService.recalculateMetrics error:', error);
      throw new Error(`Failed to recalculate metrics: ${error}`);
    }
  }

  /**
   * Delete user profile
   */
  static async deleteProfile(userId: string): Promise<void> {
    try {
      const db = await getDatabase();
      await db.runAsync('DELETE FROM users WHERE id = ?', [userId]);
      console.log('UserService.deleteProfile: Profile deleted', userId);
    } catch (error) {
      console.error('UserService.deleteProfile error:', error);
      throw new Error(`Failed to delete profile: ${error}`);
    }
  }

  /**
   * Transform database row to UserProfile object
   * Converts snake_case to camelCase and parses JSON fields
   */
  private static transformRow(row: any): UserProfile {
    return {
      id: row.id,
      name: row.name || '',
      email: row.email || '',
      photoUrl: row.photo_url || '',
      biometrics: {
        heightCm: row.height_cm,
        weightKg: row.weight_kg,
        age: row.age,
        gender: row.gender,
        bodyComposition: row.body_composition,
        bodyFatPercentage: row.body_fat_percentage,
      },
      goals: {
        fitnessGoal: row.fitness_goal,
        activityLevel: row.activity_level,
        daysPerWeek: row.days_per_week,
        equipment: JSON.parse(row.equipment),
      },
      macroTargets: {
        tdee: row.tdee,
        targetCalories: row.target_calories,
        proteinGrams: row.protein_grams,
        fatGrams: row.fat_grams,
        carbsGrams: row.carbs_grams,
      },
      recommendedSplit: row.recommended_split,
      activeProgramId: row.active_program_id || undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
