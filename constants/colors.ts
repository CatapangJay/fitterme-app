/**
 * Color Palette
 * Defines all colors used throughout the app
 */

export const Colors = {
  light: {
    // Primary Colors
    primary: '#007AFF',
    primaryLight: '#4DA2FF',
    primaryDark: '#0051D5',
    
    // Secondary Colors
    secondary: '#5856D6',
    secondaryLight: '#8E8CD8',
    secondaryDark: '#3634A3',
    
    // Semantic Colors
    success: '#34C759',
    successLight: '#66D97F',
    successDark: '#248A3D',
    
    error: '#FF3B30',
    errorLight: '#FF6961',
    errorDark: '#C9302C',
    
    warning: '#FF9500',
    warningLight: '#FFB340',
    warningDark: '#CC7700',
    
    info: '#007AFF',
    infoLight: '#4DA2FF',
    infoDark: '#0051D5',
    
    // Neutral Colors
    text: '#000000',
    textSecondary: '#6B6B6B',
    textTertiary: '#999999',
    
    background: '#F2F2F7',
    backgroundSecondary: '#FFFFFF',
    
    surface: '#FFFFFF',
    surfaceSecondary: '#F2F2F7',
    
    border: '#C6C6C8',
    borderLight: '#E5E5EA',
    
    disabled: '#C7C7CC',
    disabledBackground: '#F2F2F7',
    
    // UI Elements
    cardBackground: '#FFFFFF',
    modalBackground: 'rgba(0, 0, 0, 0.5)',
    overlay: 'rgba(0, 0, 0, 0.3)',
    
    // Tab Bar
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#007AFF',
    tint: '#007AFF',
    icon: '#6B6B6B',
    
    // Progress & Badges
    progressBackground: '#E5E5EA',
    progressFill: '#007AFF',
    badgeBackground: '#FF3B30',
    badgeText: '#FFFFFF',
    
    // Chart Colors
    chart1: '#007AFF',
    chart2: '#34C759',
    chart3: '#FF9500',
    chart4: '#5856D6',
    chart5: '#FF3B30',
  },
  dark: {
    // Primary Colors
    primary: '#0A84FF',
    primaryLight: '#409CFF',
    primaryDark: '#0066CC',
    
    // Secondary Colors
    secondary: '#5E5CE6',
    secondaryLight: '#7D7AFF',
    secondaryDark: '#4038A0',
    
    // Semantic Colors
    success: '#32D74B',
    successLight: '#64D96C',
    successDark: '#248A3D',
    
    error: '#FF453A',
    errorLight: '#FF6961',
    errorDark: '#D32F2F',
    
    warning: '#FF9F0A',
    warningLight: '#FFB340',
    warningDark: '#CC7700',
    
    info: '#0A84FF',
    infoLight: '#409CFF',
    infoDark: '#0066CC',
    
    // Neutral Colors
    text: '#FFFFFF',
    textSecondary: '#EBEBF5',
    textTertiary: '#EBEBF599',
    
    background: '#000000',
    backgroundSecondary: '#1C1C1E',
    
    surface: '#1C1C1E',
    surfaceSecondary: '#2C2C2E',
    
    border: '#38383A',
    borderLight: '#48484A',
    
    disabled: '#48484A',
    disabledBackground: '#1C1C1E',
    
    // UI Elements
    cardBackground: '#1C1C1E',
    modalBackground: 'rgba(0, 0, 0, 0.8)',
    overlay: 'rgba(0, 0, 0, 0.6)',
    
    // Tab Bar
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#0A84FF',
    tint: '#0A84FF',
    icon: '#EBEBF5',
    
    // Progress & Badges
    progressBackground: '#48484A',
    progressFill: '#0A84FF',
    badgeBackground: '#FF453A',
    badgeText: '#FFFFFF',
    
    // Chart Colors
    chart1: '#0A84FF',
    chart2: '#32D74B',
    chart3: '#FF9F0A',
    chart4: '#5E5CE6',
    chart5: '#FF453A',
  },
};

/**
 * Workout-specific colors (consistent across themes)
 */
export const WorkoutColors = {
  // Difficulty Levels
  beginner: '#34C759',
  intermediate: '#FF9500',
  advanced: '#FF3B30',
  
  // Exercise Categories
  compound: '#007AFF',
  isolation: '#5856D6',
  cardio: '#FF9500',
  
  // Progressive Overload
  beatPrevious: '#34C759',
  matchedPrevious: '#FF9500',
  underPrevious: '#FF3B30',
  
  // RPE Scale (Rate of Perceived Exertion)
  rpe1_3: '#34C759', // Easy
  rpe4_6: '#FF9500', // Moderate
  rpe7_8: '#FF6B35', // Hard
  rpe9_10: '#FF3B30', // Maximum
  
  // Muscle Groups (for visualization)
  chest: '#FF6B6B',
  back: '#4ECDC4',
  shoulders: '#95E1D3',
  arms: '#F38181',
  legs: '#AA96DA',
  core: '#FCBAD3',
};

/**
 * Nutrition-specific colors
 */
export const NutritionColors = {
  calories: '#FF9500',
  protein: '#FF3B30',
  carbs: '#007AFF',
  fat: '#FFD60A',
  
  // Goals
  bulk: '#34C759',
  cut: '#FF3B30',
  maintain: '#007AFF',
};

/**
 * Alpha values for transparency
 */
export const Alpha = {
  highest: 1.0,
  high: 0.87,
  medium: 0.60,
  low: 0.38,
  disabled: 0.38,
  divider: 0.12,
  overlay: 0.50,
};

/**
 * Gradient presets
 */
export const Gradients = {
  primary: ['#007AFF', '#5856D6'],
  success: ['#34C759', '#30D158'],
  warning: ['#FF9500', '#FF3B30'],
  purple: ['#5856D6', '#AF52DE'],
  blue: ['#007AFF', '#00C7BE'],
};

/**
 * Get color with alpha
 */
export const colorWithAlpha = (color: string, alpha: number): string => {
  // Convert hex to rgba
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
