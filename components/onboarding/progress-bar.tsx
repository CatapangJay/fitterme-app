/**
 * Onboarding Progress Bar
 * Shows visual progress through onboarding steps
 */

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { StyleSheet, View } from 'react-native';

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
}

export function OnboardingProgress({ currentStep, totalSteps }: OnboardingProgressProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const progress = (currentStep / totalSteps) * 100;

  return (
    <View style={styles.container}>
      <ThemedText style={[styles.text, { color: colors.tabIconDefault }]}>
        Step {currentStep} of {totalSteps}
      </ThemedText>
      <View style={[styles.track, { backgroundColor: colors.tint + '20' }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: colors.tint,
              width: `${progress}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 24,
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});
