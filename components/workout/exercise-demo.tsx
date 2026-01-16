/**
 * Exercise Demo Modal
 * Full-screen modal displaying exercise GIF, instructions, and details
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Exercise } from '@/types/exercise.types';
import React from 'react';
import {
    Image,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

export interface ExerciseDemoProps {
  /** Exercise to display */
  exercise: Exercise;
  /** Whether modal is visible */
  visible: boolean;
  /** Callback when modal is closed */
  onClose: () => void;
  /** Optional: Callback when user wants to see alternatives */
  onViewAlternatives?: () => void;
}

export function ExerciseDemo({
  exercise,
  visible,
  onClose,
  onViewAlternatives,
}: ExerciseDemoProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  /**
   * Get GIF path based on device resolution
   */
  const getGifPath = (): string => {
    // Use 720x720 for tablets, 360x360 for phones
    // Platform.isPad only exists on iOS
    const resolution = Platform.OS === 'ios' && Platform.isPad ? '720x720' : '360x360';
    return `exercisedb/gifs_${resolution}/${exercise.gifUrl}`;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.tabIconDefault + '30' }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <IconSymbol name="xmark" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle" style={styles.headerTitle}>
            Exercise Demo
          </ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Exercise GIF */}
          <View style={[styles.gifContainer, { backgroundColor: colors.cardBackground }]}>
            <Image
              source={{ uri: getGifPath() }}
              style={styles.gif}
              resizeMode="contain"
            />
          </View>

          {/* Exercise Name */}
          <ThemedText type="title" style={styles.exerciseName}>
            {exercise.name}
          </ThemedText>

          {/* Target Muscles */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <IconSymbol name="figure.strengthtraining.traditional" size={20} color={colors.tint} />
              <ThemedText type="subtitle" style={{ marginLeft: 8 }}>
                Target Muscles
              </ThemedText>
            </View>
            <View style={styles.chipContainer}>
              {exercise.targetMuscles.map((muscle, index) => (
                <View
                  key={index}
                  style={[styles.chip, { backgroundColor: colors.tint + '20' }]}
                >
                  <ThemedText type="defaultSemiBold" style={{ fontSize: 13, color: colors.tint }}>
                    {muscle}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* Secondary Muscles */}
          {exercise.secondaryMuscles.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <IconSymbol name="figure.walk" size={20} color={colors.tabIconDefault} />
                <ThemedText type="subtitle" style={{ marginLeft: 8 }}>
                  Secondary Muscles
                </ThemedText>
              </View>
              <View style={styles.chipContainer}>
                {exercise.secondaryMuscles.map((muscle, index) => (
                  <View
                    key={index}
                    style={[styles.chip, { backgroundColor: colors.background }]}
                  >
                    <ThemedText
                      type="default"
                      style={{ fontSize: 13, color: colors.tabIconDefault }}
                    >
                      {muscle}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Equipment Required */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <IconSymbol name="dumbbell.fill" size={20} color={colors.text} />
              <ThemedText type="subtitle" style={{ marginLeft: 8 }}>
                Equipment
              </ThemedText>
            </View>
            <View style={styles.chipContainer}>
              {exercise.equipments.map((equipment, index) => (
                <View
                  key={index}
                  style={[styles.chip, { backgroundColor: colors.cardBackground }]}
                >
                  <ThemedText type="default" style={{ fontSize: 13 }}>
                    {equipment}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <IconSymbol name="list.number" size={20} color={colors.text} />
              <ThemedText type="subtitle" style={{ marginLeft: 8 }}>
                Instructions
              </ThemedText>
            </View>
            <View style={styles.instructions}>
              {exercise.instructions.map((instruction) => (
                <View key={instruction.step} style={styles.instructionItem}>
                  <View style={[styles.stepNumber, { backgroundColor: colors.tint }]}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={{ color: '#fff', fontSize: 14 }}
                    >
                      {instruction.step}
                    </ThemedText>
                  </View>
                  <ThemedText type="default" style={styles.instructionText}>
                    {instruction.text}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* View Alternatives Button */}
          {onViewAlternatives && (
            <TouchableOpacity
              style={[styles.alternativesButton, { backgroundColor: colors.cardBackground }]}
              onPress={onViewAlternatives}
            >
              <IconSymbol name="arrow.triangle.2.circlepath" size={20} color={colors.tint} />
              <ThemedText type="defaultSemiBold" style={{ color: colors.tint, marginLeft: 8 }}>
                View Alternative Exercises
              </ThemedText>
            </TouchableOpacity>
          )}
        </ScrollView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  gifContainer: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  gif: {
    width: 300,
    height: 300,
  },
  exerciseName: {
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  instructions: {
    gap: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  instructionText: {
    flex: 1,
    lineHeight: 22,
  },
  alternativesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
});
