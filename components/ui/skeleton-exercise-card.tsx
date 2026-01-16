/**
 * Skeleton Exercise Card Component
 * Skeleton loader for exercise cards during data loading
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, ComponentSpacing, Spacing } from '../../constants/spacing';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { Skeleton } from './skeleton';

export interface SkeletonExerciseCardProps {
  style?: ViewStyle;
}

export function SkeletonExerciseCard({ style }: SkeletonExerciseCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBackground,
          borderColor: colors.borderLight,
        },
        style,
      ]}
    >
      {/* Thumbnail */}
      <Skeleton
        variant="rectangular"
        width={80}
        height={80}
        borderRadius={BorderRadius.sm}
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Title */}
        <Skeleton variant="text" width="80%" height={18} />

        {/* Metadata */}
        <View style={styles.metadata}>
          <Skeleton variant="text" width={60} height={12} />
          <Skeleton variant="text" width={80} height={12} />
        </View>

        {/* Tags */}
        <View style={styles.tags}>
          <Skeleton variant="text" width={50} height={20} borderRadius={12} />
          <Skeleton variant="text" width={70} height={20} borderRadius={12} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: ComponentSpacing.cardPadding,
    gap: Spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  metadata: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
});
