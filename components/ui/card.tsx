/**
 * Card Component
 * Reusable card container with optional header and footer
 */

import React from 'react';
import {
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, ComponentSpacing, Elevation, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';

export interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  onPress?: () => void;
  elevated?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
}

export function Card({
  children,
  title,
  subtitle,
  headerRight,
  footer,
  onPress,
  elevated = true,
  style,
  contentStyle,
  headerStyle,
  titleStyle,
  subtitleStyle,
}: CardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardStyle: ViewStyle = StyleSheet.flatten([
    styles.container,
    {
      backgroundColor: colors.cardBackground,
      borderColor: colors.borderLight,
    },
    elevated && Elevation.sm,
    style || {},
  ]);

  const content = (
    <>
      {(title || subtitle || headerRight) && (
        <View style={[styles.header, headerStyle]}>
          <View style={styles.headerLeft}>
            {title && (
              <Text style={[styles.title, { color: colors.text }, titleStyle]}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text
                style={[
                  styles.subtitle,
                  { color: colors.textSecondary },
                  subtitleStyle,
                ]}
              >
                {subtitle}
              </Text>
            )}
          </View>
          {headerRight && <View style={styles.headerRight}>{headerRight}</View>}
        </View>
      )}
      
      <View style={[styles.content, contentStyle]}>{children}</View>
      
      {footer && <View style={styles.footer}>{footer}</View>}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: ComponentSpacing.cardPadding,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerLeft: {
    flex: 1,
    gap: Spacing.xxs,
  },
  headerRight: {
    marginLeft: Spacing.md,
  },
  title: {
    ...TextStyles.h4,
  },
  subtitle: {
    ...TextStyles.caption,
  },
  content: {
    padding: ComponentSpacing.cardPadding,
  },
  footer: {
    padding: ComponentSpacing.cardPadding,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
});
