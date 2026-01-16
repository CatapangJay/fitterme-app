/**
 * Skeleton Component
 * Animated skeleton loader for content placeholders
 */

import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    StyleSheet,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius } from '../../constants/spacing';
import { useColorScheme } from '../../hooks/use-color-scheme';

export type SkeletonVariant = 'text' | 'circular' | 'rectangular';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  animated?: boolean;
}

export function Skeleton({
  variant = 'text',
  width = '100%',
  height,
  borderRadius,
  style,
  animated = true,
}: SkeletonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const animatedValue = useRef(new Animated.Value(0)).current;

  // Determine default dimensions based on variant
  const getDefaultDimensions = () => {
    switch (variant) {
      case 'text':
        return {
          width: width,
          height: height || 16,
          borderRadius: borderRadius ?? BorderRadius.xs,
        };
      case 'circular':
        return {
          width: width || 40,
          height: height || 40,
          borderRadius: borderRadius ?? 9999,
        };
      case 'rectangular':
        return {
          width: width,
          height: height || 100,
          borderRadius: borderRadius ?? BorderRadius.sm,
        };
      default:
        return {
          width: width,
          height: height || 16,
          borderRadius: borderRadius ?? BorderRadius.xs,
        };
    }
  };

  const dimensions = getDefaultDimensions();

  // Shimmer animation
  useEffect(() => {
    if (!animated) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [animated, animatedValue]);

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [
      colors.progressBackground,
      colorScheme === 'dark' ? '#3A3A3C' : '#E0E0E0',
    ],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: typeof dimensions.width === 'number' ? dimensions.width : (dimensions.width as any),
          height: dimensions.height,
          borderRadius: dimensions.borderRadius,
          backgroundColor: animated
            ? backgroundColor
            : colors.progressBackground,
        } as any,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
});
