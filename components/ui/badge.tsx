/**
 * Badge Component
 * Small status indicators and labels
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

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export type BadgeSize = 'small' | 'medium' | 'large';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Badge({
  label,
  variant = 'default',
  size = 'medium',
  icon,
  style,
  textStyle,
}: BadgeProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Determine badge colors based on variant
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return {
          background: colors.primary,
          text: '#FFFFFF',
        };
      case 'secondary':
        return {
          background: colors.secondary,
          text: '#FFFFFF',
        };
      case 'success':
        return {
          background: colors.success,
          text: '#FFFFFF',
        };
      case 'error':
        return {
          background: colors.error,
          text: '#FFFFFF',
        };
      case 'warning':
        return {
          background: colors.warning,
          text: '#FFFFFF',
        };
      case 'info':
        return {
          background: colors.info,
          text: '#FFFFFF',
        };
      case 'default':
      default:
        return {
          background: colors.surfaceSecondary,
          text: colors.text,
        };
    }
  };

  // Determine size styles
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: {
            paddingVertical: Spacing.xxs,
            paddingHorizontal: Spacing.xs,
          },
          text: TextStyles.captionMedium,
        };
      case 'large':
        return {
          container: {
            paddingVertical: Spacing.xs,
            paddingHorizontal: Spacing.md,
          },
          text: TextStyles.bodySmallMedium,
        };
      case 'medium':
      default:
        return {
          container: {
            paddingVertical: Spacing.xxs,
            paddingHorizontal: Spacing.sm,
          },
          text: TextStyles.captionMedium,
        };
    }
  };

  const badgeColors = getColors();
  const sizeStyles = getSizeStyles();

  return (
    <View
      style={[
        styles.container,
        sizeStyles.container,
        {
          backgroundColor: badgeColors.background,
        },
        style,
      ]}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          sizeStyles.text,
          {
            color: badgeColors.text,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.badge,
    gap: Spacing.xxs,
  },
  icon: {
    // Icon container
  },
});
