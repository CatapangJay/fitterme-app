/**
 * Loading Spinner Component
 * Simple activity indicator for loading states
 */

import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';

export interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  message?: string;
  fullScreen?: boolean;
  style?: ViewStyle;
  messageStyle?: TextStyle;
}

export function LoadingSpinner({
  size = 'large',
  message,
  fullScreen = false,
  style,
  messageStyle,
}: LoadingSpinnerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const containerStyle: ViewStyle = StyleSheet.flatten([
    fullScreen ? styles.fullScreenContainer : styles.container,
    style || {},
  ]);

  return (
    <View style={containerStyle}>
      <ActivityIndicator size={size} color={colors.primary} />
      {message && (
        <Text
          style={[
            styles.message,
            { color: colors.textSecondary },
            messageStyle || {},
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  message: {
    ...TextStyles.body,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
});
