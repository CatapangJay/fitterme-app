/**
 * Debug Screen - View Database Contents
 * Shows seeded exercises, programs, and templates
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { getDatabase } from '@/database/init';
import { seedExercises } from '@/database/seeders/exercise.seeder';
import { seedPrograms } from '@/database/seeders/program.seeder';
import { seedTemplates } from '@/database/seeders/template.seeder';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

interface DatabaseStats {
  exercises: number;
  programs: number;
  templates: number;
  users: number;
  workoutLogs: number;
}

interface Exercise {
  id: string;
  name: string;
  bodyParts: string;
  equipments: string;
  targetMuscles: string;
  isCustom: boolean;
}

export default function DebugScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    loadDatabaseData();
  }, []);

  const resetDatabase = async () => {
    Alert.alert(
      'Reset Database',
      'This will delete all data and re-seed exercises and programs. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsResetting(true);
              const db = await getDatabase();

              console.log('🗑️ Clearing all tables...');
              await db.execAsync(`
                DELETE FROM workout_sets;
                DELETE FROM workout_logs;
                DELETE FROM active_programs;
                DELETE FROM program_exercises;
                DELETE FROM program_days;
                DELETE FROM program_weeks;
                DELETE FROM programs;
                DELETE FROM template_exercises;
                DELETE FROM workout_templates;
                DELETE FROM exercises;
                DELETE FROM users;
              `);

              console.log('🌱 Re-seeding exercises...');
              await seedExercises(db);

              console.log('🏋️ Re-seeding programs...');
              await seedPrograms(db);

              console.log('🏋️ Re-seeding templates...');
              await seedTemplates(db);

              console.log('✅ Database reset complete!');
              Alert.alert('Success', 'Database has been reset and re-seeded!');
              
              // Reload data
              await loadDatabaseData();
              setIsResetting(false);
            } catch (err: any) {
              console.error('Reset error:', err);
              Alert.alert('Error', `Failed to reset database: ${err?.message || 'Unknown error'}`);
              setIsResetting(false);
            }
          },
        },
      ]
    );
  };

  const loadDatabaseData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const db = await getDatabase();

      // Get counts for all tables
      const exerciseCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM exercises'
      );
      const programCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM programs'
      );
      const templateCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM workout_templates'
      );
      const userCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM users'
      );
      const workoutLogCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM workout_logs'
      );

      setStats({
        exercises: exerciseCount?.count || 0,
        programs: programCount?.count || 0,
        templates: templateCount?.count || 0,
        users: userCount?.count || 0,
        workoutLogs: workoutLogCount?.count || 0,
      });

      // Get first 20 exercises as sample
      const exercisesData = await db.getAllAsync<any>(
        'SELECT id, name, body_parts, equipments, target_muscles, is_custom FROM exercises LIMIT 20'
      );

      setExercises(
        exercisesData.map((row) => ({
          id: row.id,
          name: row.name,
          bodyParts: row.body_parts,
          equipments: row.equipments,
          targetMuscles: row.target_muscles,
          isCustom: row.is_custom === 1,
        }))
      );

      setIsLoading(false);
    } catch (err) {
      console.error('DebugScreen.loadDatabaseData error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load database data');
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
        <ThemedText style={styles.loadingText}>Loading database...</ThemedText>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.errorText}>Error: {error}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          🗄️ Database Debug
        </ThemedText>

        {/* Reset Button */}
        <Pressable
          style={[styles.resetButton, { backgroundColor: '#F44336' }]}
          onPress={resetDatabase}
          disabled={isResetting}
        >
          <ThemedText style={styles.resetButtonText}>
            {isResetting ? '🔄 Resetting...' : '🗑️ Reset & Re-seed Database'}
          </ThemedText>
        </Pressable>

        {/* Database Statistics */}
        <ThemedView style={[styles.section, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            📊 Database Statistics
          </ThemedText>
          <ThemedView style={styles.statsGrid}>
            <StatItem label="Exercises" value={stats?.exercises || 0} />
            <StatItem label="Programs" value={stats?.programs || 0} />
            <StatItem label="Templates" value={stats?.templates || 0} />
            <StatItem label="Users" value={stats?.users || 0} />
            <StatItem label="Workout Logs" value={stats?.workoutLogs || 0} />
          </ThemedView>
        </ThemedView>

        {/* Sample Exercises */}
        <ThemedView style={[styles.section, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            💪 Sample Exercises (First 20)
          </ThemedText>
          {exercises.map((exercise) => (
            <ThemedView key={exercise.id} style={styles.exerciseItem}>
              <ThemedText type="defaultSemiBold">
                {exercise.name} {exercise.isCustom && '⭐'}
              </ThemedText>
              <ThemedText style={styles.exerciseDetail}>ID: {exercise.id}</ThemedText>
              <ThemedText style={styles.exerciseDetail} numberOfLines={2}>
                Body Parts: {exercise.bodyParts}
              </ThemedText>
              <ThemedText style={styles.exerciseDetail} numberOfLines={2}>
                Equipment: {exercise.equipments}
              </ThemedText>
              <ThemedText style={styles.exerciseDetail} numberOfLines={2}>
                Muscles: {exercise.targetMuscles}
              </ThemedText>
            </ThemedView>
          ))}
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statItem}>
      <ThemedText type="title" style={styles.statValue}>
        {value}
      </ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    marginBottom: 20,
  },
  resetButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  resetButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 100,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  exerciseItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  exerciseDetail: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  loadingText: {
    marginTop: 12,
  },
  errorText: {
    color: '#F44336',
    padding: 20,
  },
});
