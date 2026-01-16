import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Program, ProgramService } from '@/services/program.service';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function ProgramsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [isLoading, setIsLoading] = useState(true);
  const [programs, setPrograms] = useState<Program[]>([]);

  /**
   * Load programs from database on mount
   */
  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    try {
      setIsLoading(true);
      
      // Load from ProgramService
      const programsData = await ProgramService.getAll();
      setPrograms(programsData);
      
      setIsLoading(false);
    } catch (error) {
      console.error('ProgramsScreen.loadPrograms error:', error);
      setPrograms([]);
      setIsLoading(false);
    }
  };

  const handleProgramPress = (programId: string) => {
    router.push(`/(program)/program-detail?id=${programId}`);
  };

  const handleCustomProgramPress = () => {
    router.push('/(program)/create-plan');
  };

  const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
    const getBadgeColor = () => {
      if (difficulty === 'beginner') return '#4CAF50';
      if (difficulty === 'intermediate') return '#FF9800';
      return '#F44336';
    };

    return (
      <View style={[styles.badge, { backgroundColor: getBadgeColor() }]}>
        <ThemedText style={styles.badgeText}>{difficulty}</ThemedText>
      </View>
    );
  };

  const ProgramCard = ({ program }: { program: Program }) => (
    <Pressable 
      style={[styles.programCard, { backgroundColor: colors.cardBackground }]}
      onPress={() => {/* TODO: Navigate to program detail in Phase 7 */}}
    >
      {/* Header */}
      <View style={styles.programHeader}>
        <View style={styles.programTitleRow}>
          <ThemedText type="subtitle" style={styles.programTitle}>
            {program.name}
          </ThemedText>
          <DifficultyBadge difficulty={program.difficulty} />
        </View>
        <ThemedText style={styles.programDescription}>
          {program.description}
        </ThemedText>
      </View>

      {/* Stats */}
      <View style={styles.programStats}>
        <View style={styles.statItem}>
          <IconSymbol name="calendar" size={18} color={colors.icon} />
          <ThemedText style={styles.statText}>{program.durationWeeks} weeks</ThemedText>
        </View>
        <View style={styles.statItem}>
          <IconSymbol name="figure.run" size={18} color={colors.icon} />
          <ThemedText style={styles.statText}>{program.split}</ThemedText>
        </View>
        {program.rating && (
          <View style={styles.statItem}>
            <IconSymbol name="star.fill" size={18} color="#FFD700" />
            <ThemedText style={styles.statText}>{program.rating.toFixed(1)}</ThemedText>
          </View>
        )}
      </View>

      {/* Focus Area */}
      <View style={styles.focusArea}>
        <IconSymbol name="target" size={18} color={colors.tint} />
        <ThemedText style={[styles.focusText, { color: colors.tint }]}>
          {program.targetMuscles.slice(0, 3).join(', ')}
        </ThemedText>
      </View>

      {/* Action Button */}
      <Pressable 
        style={[styles.startButton, { backgroundColor: colors.tint }]}
        onPress={() => handleProgramPress(program.id)}
      >
        <ThemedText style={styles.startButtonText}>View Program</ThemedText>
        <IconSymbol name="chevron.right" size={20} color="#fff" />
      </Pressable>
    </Pressable>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title">Training Programs</ThemedText>
        <ThemedText style={styles.subtitle}>
          Choose a structured program to follow
        </ThemedText>
      </ThemedView>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={{ marginTop: 16, opacity: 0.7 }}>Loading programs...</ThemedText>
        </View>
      )}

      {/* Programs List */}
      {!isLoading && programs.map((program) => (
        <ProgramCard key={program.id} program={program} />
      ))}

      {/* Custom Program CTA */}
      {!isLoading && (
        <Pressable 
          style={[styles.customProgramCard, { backgroundColor: colors.cardBackground, borderColor: colors.tint }]}
          onPress={handleCustomProgramPress}
        >
          <IconSymbol name="wand.and.stars" size={32} color={colors.tint} />
          <ThemedText type="subtitle" style={[styles.customTitle, { color: colors.tint }]}>
            Generate Custom Program
          </ThemedText>
          <ThemedText style={styles.customDescription}>
            Create a personalized program based on your goals and equipment
          </ThemedText>
          <View style={styles.customButton}>
            <ThemedText style={[styles.customButtonText, { color: colors.tint }]}>
              Coming Soon
            </ThemedText>
          </View>
        </Pressable>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
  },
  noticeCard: {
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  noticeText: {
    fontSize: 14,
    opacity: 0.7,
  },
  programCard: {
    margin: 16,
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  programHeader: {
    marginBottom: 16,
  },
  programTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 12,
  },
  programTitle: {
    flex: 1,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  programDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  programStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    opacity: 0.8,
  },
  focusArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  focusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  customProgramCard: {
    margin: 16,
    marginTop: 8,
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  customTitle: {
    marginTop: 12,
    marginBottom: 8,
  },
  customDescription: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 16,
  },
  customButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  customButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
