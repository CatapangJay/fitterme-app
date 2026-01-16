/**
 * Body Composition Selection Screen
 * Visual selection of body type for body fat percentage estimation
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BodyComposition } from '@/types/user.types';
import { BODY_COMPOSITION_DESCRIPTIONS } from '@/utils/bodyComposition';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function BodyCompositionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { setBodyComposition } = useOnboarding();

  const [selected, setSelected] = useState<BodyComposition | null>(null);

  const handleContinue = () => {
    if (!selected) return;

    setBodyComposition(selected);
    router.push('/(onboarding)/goals');
  };

  const bodyTypes: BodyComposition[] = [
    'skinny',
    'skinnyFat',
    'average',
    'athletic',
    'overweight',
    'obese',
  ];

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={2} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">Choose your body type</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            This helps us calculate your body fat percentage and personalize your macros
          </ThemedText>
        </View>

        <View style={styles.grid}>
          {bodyTypes.map((type) => {
            const info = BODY_COMPOSITION_DESCRIPTIONS[type];
            const isSelected = selected === type;

            return (
              <Pressable
                key={type}
                style={[
                  styles.card,
                  {
                    backgroundColor: isSelected ? colors.tint + '15' : colors.background,
                    borderColor: isSelected ? colors.tint : colors.tint + '30',
                  },
                ]}
                onPress={() => setSelected(type)}
              >
                {/* Icon placeholder - in production, use actual illustrations */}
                <View
                  style={[
                    styles.iconCircle,
                    {
                      backgroundColor: isSelected ? colors.tint : colors.tint + '20',
                    },
                  ]}
                >
                  <Text style={[styles.iconText, { color: isSelected ? '#FFFFFF' : colors.tint }]}>
                    {info.title.charAt(0)}
                  </Text>
                </View>

                <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
                  {info.title}
                </ThemedText>
                <ThemedText
                  style={[styles.cardDescription, { color: colors.tabIconDefault }]}
                  numberOfLines={3}
                >
                  {info.description}
                </ThemedText>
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
  grid: {
    gap: 16,
  },
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    gap: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 24,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 18,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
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
