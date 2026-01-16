/**
 * Button Component
 * Reusable button with multiple variants and sizes
 */

import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    TouchableOpacityProps,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, ComponentSpacing, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { HapticFeedback } from '../../utils/haptics';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  onPress,
  haptic = true,
  ...props
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const isDisabled = disabled || loading;

  const handlePress = (event: any) => {
    if (haptic && !isDisabled) {
      HapticFeedback.button();
    }
    if (onPress) {
      onPress(event);
    }
  };

  // Determine button colors based on variant
  const getButtonColors = () => {
    switch (variant) {
      case 'primary':
        return {
          background: colors.primary,
          text: '#FFFFFF',
          backgroundDisabled: colors.disabledBackground,
          textDisabled: colors.disabled,
        };
      case 'secondary':
        return {
          background: colors.secondary,
          text: '#FFFFFF',
          backgroundDisabled: colors.disabledBackground,
          textDisabled: colors.disabled,
        };
      case 'outline':
        return {
          background: 'transparent',
          text: colors.primary,
          border: colors.primary,
          backgroundDisabled: 'transparent',
          textDisabled: colors.disabled,
          borderDisabled: colors.disabled,
        };
      case 'ghost':
        return {
          background: 'transparent',
          text: colors.primary,
          backgroundDisabled: 'transparent',
          textDisabled: colors.disabled,
        };
      case 'danger':
        return {
          background: colors.error,
          text: '#FFFFFF',
          backgroundDisabled: colors.disabledBackground,
          textDisabled: colors.disabled,
        };
      default:
        return {
          background: colors.primary,
          text: '#FFFFFF',
          backgroundDisabled: colors.disabledBackground,
          textDisabled: colors.disabled,
        };
    }
  };

  // Determine size styles
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: {
            paddingVertical: Spacing.xs,
            paddingHorizontal: Spacing.md,
          },
          text: TextStyles.buttonSmall,
        };
      case 'large':
        return {
          container: {
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xxl,
          },
          text: TextStyles.button,
        };
      case 'medium':
      default:
        return {
          container: {
            paddingVertical: ComponentSpacing.buttonPaddingVertical,
            paddingHorizontal: ComponentSpacing.buttonPaddingHorizontal,
          },
          text: TextStyles.button,
        };
    }
  };

  const buttonColors = getButtonColors();
  const sizeStyles = getSizeStyles();

  const buttonStyle: ViewStyle = StyleSheet.flatten([
    styles.container,
    sizeStyles.container,
    {
      backgroundColor: isDisabled
        ? buttonColors.backgroundDisabled
        : buttonColors.background,
      borderColor: isDisabled
        ? (buttonColors as any).borderDisabled || 'transparent'
        : (buttonColors as any).border || 'transparent',
      borderWidth: variant === 'outline' ? 2 : 0,
    },
    fullWidth && styles.fullWidth,
    style,
  ]);

  const textStyles: TextStyle = StyleSheet.flatten([
    sizeStyles.text,
    {
      color: isDisabled ? buttonColors.textDisabled : buttonColors.text,
    },
    textStyle || {},
  ]);

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={isDisabled ? buttonColors.textDisabled : buttonColors.text}
          size="small"
        />
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && icon}
        <Text style={textStyles}>{title}</Text>
        {icon && iconPosition === 'right' && icon}
      </>
    );
  };

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...props}
    >
      {renderContent()}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: ComponentSpacing.buttonGap,
  },
  fullWidth: {
    width: '100%',
  },
});
