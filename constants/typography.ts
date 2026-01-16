/**
 * Typography System
 * Defines font styles, sizes, and text styles used throughout the app
 */

import { Platform, TextStyle } from 'react-native';

/**
 * Font families
 */
export const FontFamily = {
  // iOS uses SF Pro, Android uses Roboto
  regular: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  medium: Platform.select({
    ios: 'System',
    android: 'Roboto-Medium',
    default: 'System',
  }),
  semibold: Platform.select({
    ios: 'System',
    android: 'Roboto-Medium',
    default: 'System',
  }),
  bold: Platform.select({
    ios: 'System',
    android: 'Roboto-Bold',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

/**
 * Font weights
 */
export const FontWeight: Record<string, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

/**
 * Font sizes
 */
export const FontSize = {
  // Display (Extra Large)
  display: 34,
  displayLarge: 40,
  
  // Headings
  h1: 28,
  h2: 24,
  h3: 20,
  h4: 18,
  h5: 16,
  h6: 14,
  
  // Body
  body: 16,
  bodySmall: 14,
  
  // UI Elements
  button: 16,
  buttonSmall: 14,
  input: 16,
  label: 14,
  caption: 12,
  overline: 10,
  
  // Numbers (for workout stats)
  statLarge: 48,
  statMedium: 32,
  statSmall: 24,
};

/**
 * Line heights
 */
export const LineHeight = {
  // Display
  display: 41,
  displayLarge: 48,
  
  // Headings
  h1: 34,
  h2: 28,
  h3: 24,
  h4: 22,
  h5: 20,
  h6: 18,
  
  // Body
  body: 22,
  bodySmall: 20,
  
  // UI Elements
  button: 24,
  buttonSmall: 20,
  input: 24,
  label: 20,
  caption: 16,
  overline: 14,
  
  // Numbers
  statLarge: 56,
  statMedium: 40,
  statSmall: 32,
};

/**
 * Letter spacing
 */
export const LetterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1,
  widest: 1.5,
};

/**
 * Text Styles
 * Pre-defined text styles for common use cases
 */
export const TextStyles = {
  // Display
  display: {
    fontSize: FontSize.display,
    lineHeight: LineHeight.display,
    fontWeight: FontWeight.bold,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,
  
  displayLarge: {
    fontSize: FontSize.displayLarge,
    lineHeight: LineHeight.displayLarge,
    fontWeight: FontWeight.bold,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,
  
  // Headings
  h1: {
    fontSize: FontSize.h1,
    lineHeight: LineHeight.h1,
    fontWeight: FontWeight.bold,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,
  
  h2: {
    fontSize: FontSize.h2,
    lineHeight: LineHeight.h2,
    fontWeight: FontWeight.bold,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  h3: {
    fontSize: FontSize.h3,
    lineHeight: LineHeight.h3,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  h4: {
    fontSize: FontSize.h4,
    lineHeight: LineHeight.h4,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  h5: {
    fontSize: FontSize.h5,
    lineHeight: LineHeight.h5,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  h6: {
    fontSize: FontSize.h6,
    lineHeight: LineHeight.h6,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  // Body Text
  body: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: FontWeight.regular,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  bodyMedium: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  bodySmall: {
    fontSize: FontSize.bodySmall,
    lineHeight: LineHeight.bodySmall,
    fontWeight: FontWeight.regular,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  bodySmallMedium: {
    fontSize: FontSize.bodySmall,
    lineHeight: LineHeight.bodySmall,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  // UI Elements
  button: {
    fontSize: FontSize.button,
    lineHeight: LineHeight.button,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,
  
  buttonSmall: {
    fontSize: FontSize.buttonSmall,
    lineHeight: LineHeight.buttonSmall,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,
  
  input: {
    fontSize: FontSize.input,
    lineHeight: LineHeight.input,
    fontWeight: FontWeight.regular,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  label: {
    fontSize: FontSize.label,
    lineHeight: LineHeight.label,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  caption: {
    fontSize: FontSize.caption,
    lineHeight: LineHeight.caption,
    fontWeight: FontWeight.regular,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  captionMedium: {
    fontSize: FontSize.caption,
    lineHeight: LineHeight.caption,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  overline: {
    fontSize: FontSize.overline,
    lineHeight: LineHeight.overline,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase',
  } as TextStyle,
  
  // Workout Stats
  statLarge: {
    fontSize: FontSize.statLarge,
    lineHeight: LineHeight.statLarge,
    fontWeight: FontWeight.bold,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,
  
  statMedium: {
    fontSize: FontSize.statMedium,
    lineHeight: LineHeight.statMedium,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  statSmall: {
    fontSize: FontSize.statSmall,
    lineHeight: LineHeight.statSmall,
    fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
  
  // Monospace (for numbers, codes)
  mono: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: FontWeight.regular,
  } as TextStyle,
  
  monoSmall: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.bodySmall,
    lineHeight: LineHeight.bodySmall,
    fontWeight: FontWeight.regular,
  } as TextStyle,
};

/**
 * Link styles
 */
export const LinkStyles = {
  default: {
    textDecorationLine: 'underline',
  } as TextStyle,
  
  noUnderline: {
    textDecorationLine: 'none',
  } as TextStyle,
};
