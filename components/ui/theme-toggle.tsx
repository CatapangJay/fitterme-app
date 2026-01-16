/**
 * Theme Toggle Component
 * Button to toggle between light, dark, and system theme modes
 */

import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useTheme } from '../../context/theme-context';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from './icon-symbol';

export interface ThemeToggleProps {
  showLabel?: boolean;
  style?: ViewStyle;
}

export function ThemeToggle({ showLabel = true, style }: ThemeToggleProps) {
  const { themeMode, setThemeMode } = useTheme();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cycleTheme = () => {
    const modes = ['light', 'dark', 'system'] as const;
    const currentIndex = modes.indexOf(themeMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setThemeMode(modes[nextIndex]);
  };

  const getThemeIcon = () => {
    switch (themeMode) {
      case 'light':
        return 'sun.max.fill';
      case 'dark':
        return 'moon.fill';
      case 'system':
        return 'circle.lefthalf.filled';
      default:
        return 'circle.lefthalf.filled';
    }
  };

  const getThemeLabel = () => {
    switch (themeMode) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
      default:
        return 'System';
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceSecondary,
          borderColor: colors.border,
        },
        style,
      ]}
      onPress={cycleTheme}
      activeOpacity={0.7}
    >
      <IconSymbol name={getThemeIcon()} size={20} color={colors.text} />
      {showLabel && (
        <Text style={[styles.label, { color: colors.text }]}>
          {getThemeLabel()}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.button,
    borderWidth: 1,
  },
  label: {
    ...TextStyles.bodyMedium,
  },
});
