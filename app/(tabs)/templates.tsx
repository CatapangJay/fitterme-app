import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { TemplateService, WorkoutTemplate } from '@/services/template.service';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function TemplatesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTemplates = useCallback(async () => {
    try {
      setIsLoading(true);
      // Load real templates from database
      const data = await TemplateService.getAll();
      setTemplates(data);
    } catch (error) {
      console.error('TemplatesScreen.loadTemplates error:', error);
      setTemplates([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleTemplatePress = (templateId: string) => {
    router.push({ pathname: '/(template)/[id]', params: { id: templateId } });
  };

  const handleToggleFavorite = async (templateId: string) => {
    try {
      // TODO: Implement TemplateService.toggleFavorite() in future enhancement
      setTemplates(prevTemplates =>
        prevTemplates.map(t =>
          t.id === templateId ? { ...t, isFavorite: !t.isFavorite } : t
        )
      );
    } catch (error) {
      console.error('TemplatesScreen.handleToggleFavorite error:', error);
    }
  };

  const handleCustomTemplatePress = () => {
    // TODO: Navigate to template builder in Phase 7
    // router.push('/template-builder');
  };

  const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
    const getBadgeColor = () => {
      if (difficulty === 'Beginner') return '#4CAF50';
      if (difficulty === 'Intermediate') return '#FF9800';
      return '#F44336';
    };

    return (
      <View style={[styles.badge, { backgroundColor: getBadgeColor() }]}>
        <ThemedText style={styles.badgeText}>{difficulty}</ThemedText>
      </View>
    );
  };

  const TemplateCard = ({ template }: { template: WorkoutTemplate }) => (
    <Pressable 
      style={[styles.templateCard, { backgroundColor: colors.cardBackground }]}
      onPress={() => handleTemplatePress(template.id)}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <ThemedText type="subtitle" style={styles.templateTitle}>
            {template.name}
          </ThemedText>
          <DifficultyBadge difficulty={template.difficulty} />
        </View>
        <Pressable 
          style={styles.favoriteButton}
          onPress={(e) => {
            e.stopPropagation();
            handleToggleFavorite(template.id);
          }}
        >
          <IconSymbol 
            name={template.isFavorite ? 'heart.fill' : 'heart'} 
            size={24} 
            color={template.isFavorite ? '#FF4444' : colors.icon} 
          />
        </Pressable>
      </View>

      {/* Description */}
      <ThemedText style={styles.templateDescription}>
        {template.description}
      </ThemedText>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <IconSymbol name="clock" size={16} color={colors.icon} />
          <ThemedText style={styles.statText}>{template.durationMinutes} min</ThemedText>
        </View>
        <View style={styles.statItem}>
          <IconSymbol name="list.bullet" size={16} color={colors.icon} />
          <ThemedText style={styles.statText}>{template.targetMuscles.length} muscles</ThemedText>
        </View>
      </View>

      {/* Target Muscles */}
      <View style={styles.musclesRow}>
        <IconSymbol name="figure.arms.open" size={16} color={colors.tint} />
        <ThemedText style={[styles.musclesText, { color: colors.tint }]}>
          {template.targetMuscles.slice(0, 3).join(', ')}
        </ThemedText>
      </View>

      {/* Quick Start Button */}
      <Pressable 
        style={[styles.startButton, { backgroundColor: colors.tint }]}
        onPress={(e) => {
          e.stopPropagation();
          handleTemplatePress(template.id);
        }}
      >
        <IconSymbol name="play.fill" size={18} color="#fff" />
        <ThemedText style={styles.startButtonText}>View Template</ThemedText>
      </Pressable>
    </Pressable>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title">Workout Templates</ThemedText>
        <ThemedText style={styles.subtitle}>
          Quick single-session workouts
        </ThemedText>
      </ThemedView>

      {/* Coming Soon Notice */}
      <ThemedView style={[styles.noticeCard, { backgroundColor: colors.cardBackground }]}>
        <IconSymbol name="info.circle" size={24} color={colors.tint} />
        <View style={styles.noticeContent}>
          <ThemedText style={styles.noticeTitle}>Preview Mode</ThemedText>
          <ThemedText style={styles.noticeText}>
            Templates are ready! Click any template to view details and start your workout
          </ThemedText>
        </View>
      </ThemedView>

      {/* Loading State */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <>
          {/* Filter Tabs (placeholder) */}
          <View style={styles.filterTabs}>
            <Pressable style={[styles.filterTab, styles.filterTabActive, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.filterTabTextActive}>All</ThemedText>
            </Pressable>
            <Pressable style={[styles.filterTab, { borderColor: colors.border }]}>
              <ThemedText style={styles.filterTabText}>Favorites</ThemedText>
            </Pressable>
            <Pressable style={[styles.filterTab, { borderColor: colors.border }]}>
              <ThemedText style={styles.filterTabText}>Upper Body</ThemedText>
            </Pressable>
            <Pressable style={[styles.filterTab, { borderColor: colors.border }]}>
              <ThemedText style={styles.filterTabText}>Lower Body</ThemedText>
            </Pressable>
          </View>

          {/* Templates List */}
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </>
      )}

      {/* Create Custom Template CTA */}
      <Pressable 
        style={[styles.customTemplateCard, { backgroundColor: colors.cardBackground, borderColor: colors.tint }]}
        onPress={handleCustomTemplatePress}
      >
        <IconSymbol name="plus.circle.fill" size={32} color={colors.tint} />
        <ThemedText type="subtitle" style={[styles.customTitle, { color: colors.tint }]}>
          Create Custom Template
        </ThemedText>
        <ThemedText style={styles.customDescription}>
          Build your own workout template with your favorite exercises
        </ThemedText>
        <View style={styles.customButton}>
          <ThemedText style={[styles.customButtonText, { color: colors.tint }]}>
            Coming Soon
          </ThemedText>
        </View>
      </Pressable>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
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
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabActive: {
    borderWidth: 0,
  },
  filterTabText: {
    fontSize: 14,
  },
  filterTabTextActive: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  templateCard: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  templateTitle: {
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  templateDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
    marginBottom: 12,
  },
  statsRow: {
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
    fontSize: 13,
    opacity: 0.8,
  },
  musclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  musclesText: {
    fontSize: 13,
    fontWeight: '600',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  customTemplateCard: {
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
