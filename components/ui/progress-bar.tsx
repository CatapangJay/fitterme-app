/**
 * ProgressBar Component
 * Visual progress indicator
 */

import React from 'react';
import {
    StyleSheet,
    Text,
    TextStyle,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';

export interface ProgressBarProps {
  progress: number; // 0-100
  showLabel?: boolean;
  label?: string;
  height?: number;
  color?: string;
  backgroundColor?: string;
  animated?: boolean;
  style?: ViewStyle;
  labelStyle?: TextStyle;
}

export function ProgressBar({
  progress,
  showLabel = false,
  label,
  height = 8,
  color,
  backgroundColor,
  animated = true,
  style,
  labelStyle,
}: ProgressBarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Clamp progress between 0 and 100
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  const progressColor = color || colors.progressFill;
  const bgColor = backgroundColor || colors.progressBackground;

  return (
    <View style={[styles.container, style]}>
      {(showLabel || label) && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.text }, labelStyle]}>
            {label || `${Math.round(clampedProgress)}%`}
          </Text>
        </View>
      )}
      
      <View
        style={[
          styles.track,
          {
            height,
            backgroundColor: bgColor,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clampedProgress}%`,
              backgroundColor: progressColor,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  label: {
    ...TextStyles.caption,
  },
  track: {
    width: '100%',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: BorderRadius.full,
  },
});
