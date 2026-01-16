/**
 * Skeleton Card Component
 * Pre-built skeleton for card loading states
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, ComponentSpacing, Spacing } from '../../constants/spacing';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { Skeleton } from './skeleton';

export interface SkeletonCardProps {
  showAvatar?: boolean;
  showHeader?: boolean;
  lines?: number;
  style?: ViewStyle;
}

export function SkeletonCard({
  showAvatar = false,
  showHeader = true,
  lines = 3,
  style,
}: SkeletonCardProps) {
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
      {showHeader && (
        <View style={styles.header}>
          {showAvatar && (
            <Skeleton variant="circular" width={40} height={40} />
          )}
          <View style={styles.headerText}>
            <Skeleton variant="text" width="60%" height={20} />
            <Skeleton
              variant="text"
              width="40%"
              height={14}
              style={styles.subtitle}
            />
          </View>
        </View>
      )}

      <View style={styles.content}>
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            variant="text"
            width={index === lines - 1 ? '70%' : '100%'}
            height={14}
            style={styles.line}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    padding: ComponentSpacing.cardPadding,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerText: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  subtitle: {
    marginTop: Spacing.xs,
  },
  content: {
    gap: Spacing.xs,
  },
  line: {
    marginBottom: Spacing.xxs,
  },
});
