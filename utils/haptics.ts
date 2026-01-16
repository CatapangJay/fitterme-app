/**
 * Haptic Feedback Utility
 * Provides haptic feedback for user interactions
 */

import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback types
 */
export type HapticType =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'success'
  | 'warning'
  | 'error'
  | 'selection';

/**
 * Trigger haptic feedback
 */
export const triggerHaptic = async (type: HapticType = 'light'): Promise<void> => {
  try {
    switch (type) {
      case 'light':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'selection':
        await Haptics.selectionAsync();
        break;
      default:
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch (error) {
    // Silently fail if haptics are not supported
    console.log('Haptics not available:', error);
  }
};

/**
 * Haptic feedback hooks for common interactions
 */
export const HapticFeedback = {
  /**
   * Button press feedback
   */
  button: () => triggerHaptic('light'),

  /**
   * Tab switch feedback
   */
  tab: () => triggerHaptic('selection'),

  /**
   * Selection change feedback
   */
  selection: () => triggerHaptic('selection'),

  /**
   * Success action feedback (e.g., saved, completed)
   */
  success: () => triggerHaptic('success'),

  /**
   * Warning action feedback
   */
  warning: () => triggerHaptic('warning'),

  /**
   * Error action feedback
   */
  error: () => triggerHaptic('error'),

  /**
   * Set completed in workout
   */
  setComplete: () => triggerHaptic('medium'),

  /**
   * Beat previous record
   */
  beatRecord: () => triggerHaptic('success'),

  /**
   * Workout completed
   */
  workoutComplete: () => triggerHaptic('heavy'),

  /**
   * Timer tick (use sparingly)
   */
  timerTick: () => triggerHaptic('light'),

  /**
   * Rest timer complete
   */
  restComplete: () => triggerHaptic('medium'),

  /**
   * Modal opened
   */
  modalOpen: () => triggerHaptic('light'),

  /**
   * Modal closed
   */
  modalClose: () => triggerHaptic('light'),

  /**
   * Input field focused
   */
  inputFocus: () => triggerHaptic('selection'),

  /**
   * Toggle switched
   */
  toggle: () => triggerHaptic('light'),

  /**
   * Item deleted
   */
  delete: () => triggerHaptic('warning'),
};

/**
 * Hook to use haptic feedback
 */
export const useHaptics = () => {
  return HapticFeedback;
};
