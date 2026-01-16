/**
 * Input Component
 * Reusable text input with label and error states
 */

import React, { useState } from 'react';
import {
    TextInput as RNTextInput,
    TextInputProps as RNTextInputProps,
    StyleSheet,
    Text,
    TextStyle,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, BorderWidth, ComponentSpacing, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';

export interface InputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  required?: boolean;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  inputStyle?: TextStyle;
  errorStyle?: TextStyle;
  helperStyle?: TextStyle;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  required = false,
  containerStyle,
  labelStyle,
  inputStyle,
  errorStyle,
  helperStyle,
  value,
  onChangeText,
  ...props
}: InputProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isFocused, setIsFocused] = useState(false);

  const hasError = !!error;

  const inputContainerStyle: ViewStyle = StyleSheet.flatten([
    styles.inputContainer,
    {
      backgroundColor: colors.surface,
      borderColor: hasError
        ? colors.error
        : isFocused
        ? colors.primary
        : colors.border,
    },
    ...(leftIcon ? [styles.inputWithLeftIcon] : []),
    ...(rightIcon ? [styles.inputWithRightIcon] : []),
  ]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.text }, labelStyle]}>
            {label}
            {required && <Text style={{ color: colors.error }}> *</Text>}
          </Text>
        </View>
      )}

      <View style={inputContainerStyle}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        
        <RNTextInput
          style={[
            styles.input,
            {
              color: colors.text,
            },
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={colors.textTertiary}
          {...props}
        />
        
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>

      {hasError && (
        <Text style={[styles.error, { color: colors.error }, errorStyle]}>
          {error}
        </Text>
      )}

      {helperText && !hasError && (
        <Text
          style={[styles.helper, { color: colors.textSecondary }, helperStyle]}
        >
          {helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: ComponentSpacing.inputMarginBottom,
  },
  labelContainer: {
    marginBottom: Spacing.xs,
  },
  label: {
    ...TextStyles.label,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.input,
    borderWidth: BorderWidth.input,
    paddingHorizontal: ComponentSpacing.inputPaddingHorizontal,
  },
  inputWithLeftIcon: {
    paddingLeft: Spacing.xs,
  },
  inputWithRightIcon: {
    paddingRight: Spacing.xs,
  },
  input: {
    flex: 1,
    ...TextStyles.input,
    paddingVertical: ComponentSpacing.inputPaddingVertical,
  },
  leftIcon: {
    marginRight: Spacing.xs,
  },
  rightIcon: {
    marginLeft: Spacing.xs,
  },
  error: {
    ...TextStyles.caption,
    marginTop: Spacing.xxs,
  },
  helper: {
    ...TextStyles.caption,
    marginTop: Spacing.xxs,
  },
});
