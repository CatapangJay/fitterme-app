/**
 * Goals Screen
 * Select primary fitness goal (bulk, cut, or maintain)
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FitnessGoal } from '@/types/user.types';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface GoalOption {
  id: FitnessGoal;
  title: string;
  icon: string;
  description: string;
  details: string;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    id: 'bulk',
    title: 'Bulk (Gain Muscle)',
    icon: 'figure.strengthtraining.traditional',
    description: 'Gain muscle mass and strength',
    details: 'Calorie surplus (+300-500 cal). Higher carbs for energy and recovery.',
  },
  {
    id: 'cut',
    title: 'Cut (Lose Fat)',
    icon: 'flame.fill',
    description: 'Lose body fat while preserving muscle',
    details: 'Calorie deficit (-500 cal). Higher protein to maintain muscle mass.',
  },
  {
    id: 'maintain',
    title: 'Maintain',
    icon: 'equal.circle.fill',
    description: 'Maintain current weight and body composition',
    details: 'Maintenance calories (TDEE). Balanced macros for performance.',
  },
];

export default function GoalsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { setGoal } = useOnboarding();

  const [selected, setSelected] = useState<FitnessGoal | null>(null);

  const handleContinue = () => {
    if (!selected) return;

    setGoal(selected);
    router.push('/(onboarding)/activity');
  };

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={3} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">What&apos;s your goal?</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            Your goal determines your calorie target and macro split
          </ThemedText>
        </View>

        <View style={styles.options}>
          {GOAL_OPTIONS.map((option) => {
            const isSelected = selected === option.id;

            return (
              <Pressable
                key={option.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: isSelected ? colors.tint + '15' : colors.background,
                    borderColor: isSelected ? colors.tint : colors.tint + '30',
                  },
                ]}
                onPress={() => setSelected(option.id)}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: isSelected ? colors.tint : colors.tint + '20',
                      },
                    ]}
                  >
                    <IconSymbol
                      name={option.icon as any}
                      size={32}
                      color={isSelected ? '#FFFFFF' : colors.tint}
                    />
                  </View>

                  <View style={styles.cardText}>
                    <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
                      {option.title}
                    </ThemedText>
                    <ThemedText style={[styles.cardDescription, { color: colors.tabIconDefault }]}>
                      {option.description}
                    </ThemedText>
                  </View>
                </View>

                <View style={[styles.details, { backgroundColor: colors.tint + '08' }]}>
                  <ThemedText style={[styles.detailsText, { color: colors.tabIconDefault }]}>
                    {option.details}
                  </ThemedText>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Continue Button */}
      <Pressable
        style={[
          styles.button,
          {
            backgroundColor: selected ? colors.tint : colors.tint + '40',
          },
        ]}
        onPress={handleContinue}
        disabled={!selected}
      >
        <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Continue</Text>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  content: {
    paddingBottom: 24,
  },
  header: {
    marginBottom: 32,
    gap: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  options: {
    gap: 16,
  },
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: 16,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 18,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  details: {
    padding: 12,
    borderRadius: 8,
  },
  detailsText: {
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
  },
});
