/**
 * Spacing System
 * Defines spacing values used throughout the app
 * Based on 4px base unit
 */

import { ViewStyle } from 'react-native';

/**
 * Base spacing unit (4px)
 */
export const BASE_UNIT = 4;

/**
 * Spacing scale
 */
export const Spacing = {
  none: 0,
  xxs: BASE_UNIT, // 4px
  xs: BASE_UNIT * 2, // 8px
  sm: BASE_UNIT * 3, // 12px
  md: BASE_UNIT * 4, // 16px
  lg: BASE_UNIT * 5, // 20px
  xl: BASE_UNIT * 6, // 24px
  xxl: BASE_UNIT * 8, // 32px
  xxxl: BASE_UNIT * 10, // 40px
  huge: BASE_UNIT * 12, // 48px
  massive: BASE_UNIT * 16, // 64px
};

/**
 * Screen padding (horizontal edges)
 */
export const ScreenPadding = {
  horizontal: Spacing.md, // 16px
  vertical: Spacing.md, // 16px
  top: Spacing.lg, // 20px
  bottom: Spacing.lg, // 20px
};

/**
 * Component spacing
 */
export const ComponentSpacing = {
  // Cards
  cardPadding: Spacing.md, // 16px
  cardMargin: Spacing.md, // 16px
  cardGap: Spacing.sm, // 12px
  
  // Buttons
  buttonPaddingVertical: Spacing.sm, // 12px
  buttonPaddingHorizontal: Spacing.xl, // 24px
  buttonGap: Spacing.xs, // 8px
  
  // Inputs
  inputPaddingVertical: Spacing.sm, // 12px
  inputPaddingHorizontal: Spacing.md, // 16px
  inputMarginBottom: Spacing.md, // 16px
  
  // Lists
  listItemPadding: Spacing.md, // 16px
  listItemGap: Spacing.xs, // 8px
  listGap: Spacing.sm, // 12px
  
  // Sections
  sectionMargin: Spacing.xl, // 24px
  sectionPadding: Spacing.md, // 16px
  sectionGap: Spacing.md, // 16px
  
  // Modals
  modalPadding: Spacing.xl, // 24px
  modalMargin: Spacing.lg, // 20px
  
  // Exercise Cards
  exerciseCardPadding: Spacing.md, // 16px
  exerciseCardMargin: Spacing.xs, // 8px
  
  // Set Cards (workout logging)
  setCardPadding: Spacing.sm, // 12px
  setCardMargin: Spacing.xs, // 8px
  setCardGap: Spacing.xs, // 8px
  
  // Stats Display
  statPadding: Spacing.md, // 16px
  statGap: Spacing.xs, // 8px
};

/**
 * Border radius
 */
export const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999, // Fully rounded (pill shape)
  
  // Component-specific
  button: 12,
  card: 16,
  input: 12,
  badge: 8,
  modal: 20,
  chip: 20,
};

/**
 * Border width
 */
export const BorderWidth = {
  none: 0,
  thin: 1,
  medium: 2,
  thick: 3,
  
  // Component-specific
  input: 1,
  button: 2,
  card: 1,
  divider: 1,
};

/**
 * Icon sizes
 */
export const IconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
  
  // Component-specific
  button: 20,
  input: 20,
  tab: 24,
  list: 24,
};

/**
 * Container widths
 */
export const ContainerWidth = {
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1280,
  full: '100%',
};

/**
 * Elevation (shadow depth)
 */
export const Elevation = {
  none: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;

/**
 * Common padding styles
 */
export const PaddingStyles = {
  screenHorizontal: {
    paddingHorizontal: ScreenPadding.horizontal,
  } as ViewStyle,
  
  screenVertical: {
    paddingVertical: ScreenPadding.vertical,
  } as ViewStyle,
  
  screen: {
    paddingHorizontal: ScreenPadding.horizontal,
    paddingVertical: ScreenPadding.vertical,
  } as ViewStyle,
  
  cardInner: {
    padding: ComponentSpacing.cardPadding,
  } as ViewStyle,
  
  sectionInner: {
    padding: ComponentSpacing.sectionPadding,
  } as ViewStyle,
};

/**
 * Common margin styles
 */
export const MarginStyles = {
  cardBottom: {
    marginBottom: ComponentSpacing.cardMargin,
  } as ViewStyle,
  
  sectionBottom: {
    marginBottom: ComponentSpacing.sectionMargin,
  } as ViewStyle,
  
  inputBottom: {
    marginBottom: ComponentSpacing.inputMarginBottom,
  } as ViewStyle,
};

/**
 * Aspect ratios
 */
export const AspectRatio = {
  square: 1,
  landscape: 16 / 9,
  portrait: 9 / 16,
  video: 16 / 9,
  ultrawide: 21 / 9,
};

/**
 * Z-index layers
 */
export const ZIndex = {
  base: 0,
  dropdown: 100,
  sticky: 200,
  overlay: 300,
  modal: 400,
  popover: 500,
  toast: 600,
  tooltip: 700,
};

/**
 * Animation durations (in milliseconds)
 */
export const Duration = {
  instant: 0,
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
  slowest: 750,
  
  // Component-specific
  button: 150,
  modal: 300,
  toast: 250,
  drawer: 350,
};

/**
 * Hit slop for touchable elements
 */
export const HitSlop = {
  xs: { top: 4, right: 4, bottom: 4, left: 4 },
  sm: { top: 8, right: 8, bottom: 8, left: 8 },
  md: { top: 12, right: 12, bottom: 12, left: 12 },
  lg: { top: 16, right: 16, bottom: 16, left: 16 },
};

/**
 * Minimum touch target size (accessibility)
 */
export const MinTouchTarget = {
  width: 44,
  height: 44,
};
