/**
 * Activity Level Screen
 * Select activity level for TDEE calculation
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ActivityLevel } from '@/types/user.types';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface ActivityOption {
  id: ActivityLevel;
  title: string;
  multiplier: string;
  examples: string[];
}

const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    id: 'sedentary',
    title: 'Sedentary',
    multiplier: '×1.2',
    examples: ['Desk job', 'Minimal daily movement', 'No regular exercise'],
  },
  {
    id: 'lightlyActive',
    title: 'Lightly Active',
    multiplier: '×1.375',
    examples: ['Light exercise 1-3 days/week', 'Some walking during the day', 'Active hobbies'],
  },
  {
    id: 'moderatelyActive',
    title: 'Moderately Active',
    multiplier: '×1.55',
    examples: ['Exercise 3-5 days/week', 'Moderate intensity training', 'Active lifestyle'],
  },
  {
    id: 'veryActive',
    title: 'Very Active',
    multiplier: '×1.725',
    examples: ['Hard exercise 6-7 days/week', 'Athletic training', 'Physical job + exercise'],
  },
  {
    id: 'extremelyActive',
    title: 'Extremely Active',
    multiplier: '×1.9',
    examples: ['Professional athlete', 'Very physical job + training', 'Multiple daily workouts'],
  },
];

export default function ActivityScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { setActivity } = useOnboarding();

  const [selected, setSelected] = useState<ActivityLevel | null>(null);

  const handleContinue = () => {
    if (!selected) return;

    setActivity(selected);
    router.push('/(onboarding)/constraints');
  };

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={4} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">Activity level</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            This affects your Total Daily Energy Expenditure (TDEE)
          </ThemedText>
        </View>

        <View style={styles.options}>
          {ACTIVITY_OPTIONS.map((option) => {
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
                  <View style={styles.cardTitleRow}>
                    <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
                      {option.title}
                    </ThemedText>
                    <View
                      style={[
                        styles.multiplierBadge,
                        {
                          backgroundColor: isSelected ? colors.tint : colors.tint + '20',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.multiplierText,
                          { color: isSelected ? '#FFFFFF' : colors.tint },
                        ]}
                      >
                        {option.multiplier}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.examples}>
                  {option.examples.map((example, index) => (
                    <View key={index} style={styles.exampleRow}>
                      <View
                        style={[
                          styles.bullet,
                          {
                            backgroundColor: isSelected ? colors.tint : colors.tabIconDefault,
                          },
                        ]}
                      />
                      <ThemedText
                        style={[styles.exampleText, { color: colors.tabIconDefault }]}
                      >
                        {example}
                      </ThemedText>
                    </View>
                  ))}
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
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    gap: 12,
  },
  cardHeader: {
    gap: 8,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 17,
  },
  multiplierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  multiplierText: {
    fontSize: 13,
    fontWeight: '600',
  },
  examples: {
    gap: 8,
  },
  exampleRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 6,
  },
  exampleText: {
    flex: 1,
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
