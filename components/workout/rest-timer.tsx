/**
 * Rest Timer Component
 * Countdown timer for rest periods between sets
 * Auto-starts after completing a set with configurable duration
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export interface RestTimerProps {
  /** Initial rest time in seconds */
  initialSeconds: number;
  /** Auto-start timer on mount */
  autoStart?: boolean;
  /** Callback when timer completes */
  onComplete?: () => void;
  /** Callback when timer is skipped */
  onSkip?: () => void;
}

/**
 * Default rest times by exercise type (in seconds)
 */
export const DEFAULT_REST_TIMES = {
  compound: 180, // 3 minutes for heavy compound lifts
  isolation: 90, // 90 seconds for isolation exercises
  cardio: 60, // 1 minute for cardio/conditioning
  warmup: 30, // 30 seconds for warmup sets
};

export function RestTimer({
  initialSeconds,
  autoStart = true,
  onComplete,
  onSkip,
}: RestTimerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [timeRemaining, setTimeRemaining] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);

  /**
   * Countdown timer effect
   */
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            // TODO: Play sound or haptic feedback
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, isPaused, timeRemaining, onComplete]);

  /**
   * Toggle pause/resume
   */
  const handleTogglePause = () => {
    if (timeRemaining > 0) {
      setIsPaused(!isPaused);
    }
  };

  /**
   * Skip rest timer
   */
  const handleSkip = () => {
    setIsActive(false);
    setTimeRemaining(0);
    onSkip?.();
  };

  /**
   * Add 30 seconds to timer
   */
  const handleAdd30Seconds = () => {
    setTimeRemaining((prev) => prev + 30);
    if (!isActive) {
      setIsActive(true);
      setIsPaused(false);
    }
  };

  /**
   * Reset timer to initial value
   */
  const handleReset = () => {
    setTimeRemaining(initialSeconds);
    setIsActive(true);
    setIsPaused(false);
  };

  /**
   * Format time as MM:SS
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Calculate progress percentage
   */
  const progress = initialSeconds > 0 ? (timeRemaining / initialSeconds) * 100 : 0;

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.tint + '15' }]}>
      {/* Header */}
      <View style={styles.header}>
        <IconSymbol name="timer" size={24} color={colors.tint} />
        <ThemedText type="subtitle" style={{ color: colors.tint, marginLeft: 8 }}>
          Rest Timer
        </ThemedText>
      </View>

      {/* Timer Display */}
      <View style={styles.timerDisplay}>
        <ThemedText type="title" style={[styles.timeText, { color: colors.tint }]}>
          {formatTime(timeRemaining)}
        </ThemedText>
        
        {/* Progress Bar */}
        <View style={[styles.progressBarTrack, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                backgroundColor: colors.tint,
                width: `${progress}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Control Buttons */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: colors.background }]}
          onPress={handleTogglePause}
          disabled={timeRemaining === 0}
        >
          <IconSymbol
            name={isPaused ? 'play.fill' : 'pause.fill'}
            size={20}
            color={timeRemaining === 0 ? colors.tabIconDefault : colors.tint}
          />
          <ThemedText
            type="defaultSemiBold"
            style={{
              color: timeRemaining === 0 ? colors.tabIconDefault : colors.tint,
              marginLeft: 6,
            }}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: colors.background }]}
          onPress={handleAdd30Seconds}
        >
          <IconSymbol name="plus.circle" size={20} color={colors.tint} />
          <ThemedText type="defaultSemiBold" style={{ color: colors.tint, marginLeft: 6 }}>
            +30s
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: colors.background }]}
          onPress={handleReset}
        >
          <IconSymbol name="arrow.clockwise" size={20} color={colors.tint} />
          <ThemedText type="defaultSemiBold" style={{ color: colors.tint, marginLeft: 6 }}>
            Reset
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Skip Button */}
      <TouchableOpacity
        style={[styles.skipButton, { backgroundColor: colors.background }]}
        onPress={handleSkip}
      >
        <ThemedText type="defaultSemiBold" style={{ color: colors.tint }}>
          Skip Rest
        </ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timerDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timeText: {
    fontSize: 48,
    fontWeight: '700',
    marginBottom: 16,
  },
  progressBarTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  skipButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
});
