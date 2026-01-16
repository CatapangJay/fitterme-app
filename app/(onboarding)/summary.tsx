/**
 * Summary & Results Screen
 * Displays calculated TDEE, macros, and recommended workout split
 * Final step before creating user profile
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { calculateCompleteTDEE } from '@/services/logic.controller';
import { calculateMacros } from '@/services/macro.calculator';
import { UserService } from '@/services/user.service';
import { recommendWorkoutSplit } from '@/services/workout-split.selector';
import { UserProfile } from '@/types/user.types';
import { getBodyFatPercentage } from '@/utils/bodyComposition';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SummaryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { data, reset } = useOnboarding();
  const { setUser, completeOnboarding } = useUser();

  const [isCreating, setIsCreating] = useState(false);
  const [calculatedData, setCalculatedData] = useState<{
    tdee: number;
    targetCalories: number;
    protein: number;
    fat: number;
    carbs: number;
    split: string;
  } | null>(null);

  useEffect(() => {
    // Calculate TDEE and macros
    if (!data.biometrics || !data.goals) return;

    const { heightCm, weightKg, age, gender, bodyComposition } = data.biometrics;
    const { fitnessGoal, activityLevel, daysPerWeek, equipment } = data.goals;

    // Calculate TDEE
    const tdeeResult = calculateCompleteTDEE(
      weightKg!,
      heightCm!,
      age!,
      gender!,
      activityLevel!,
      fitnessGoal!
    );

    // Calculate macros
    const macroResult = calculateMacros(
      tdeeResult.tdee,
      weightKg!,
      bodyComposition!,
      fitnessGoal!,
      gender!
    );

    // Get recommended split with enhanced assessment
    // Map fitness goal to split selector format
    const splitGoalMap: Record<string, 'lose-fat' | 'build-muscle' | 'maintain' | 'improve-strength'> = {
      'cut': 'lose-fat',
      'bulk': 'build-muscle',
      'maintain': 'maintain',
    };
    
    // Map body composition to split selector format
    const bodyCompMap: Record<string, 'very-lean' | 'lean' | 'average' | 'heavy' | 'obese'> = {
      'skinny': 'very-lean',
      'athletic': 'lean',
      'skinnyFat': 'average',
      'average': 'average',
      'overweight': 'heavy',
      'obese': 'obese',
    };
    
    const splitInfo = recommendWorkoutSplit(
      daysPerWeek!,
      equipment! as any,
      fitnessGoal ? splitGoalMap[fitnessGoal] : undefined,
      bodyComposition ? bodyCompMap[bodyComposition] : undefined,
      age,
      gender && (gender === 'male' || gender === 'female') ? gender : undefined
    );

    setCalculatedData({
      tdee: tdeeResult.tdee,
      targetCalories: macroResult.targetCalories,
      protein: macroResult.proteinGrams,
      fat: macroResult.fatGrams,
      carbs: macroResult.carbsGrams,
      split: splitInfo.split,
    });
  }, [data]);

  const handleStartTraining = async () => {
    if (!data.biometrics || !data.goals || !calculatedData) return;

    setIsCreating(true);

    try {
      const { heightCm, weightKg, age, gender, bodyComposition } = data.biometrics;
      const { fitnessGoal, activityLevel, daysPerWeek, equipment } = data.goals;

      console.log('[SummaryScreen] Creating profile with data:', {
        heightCm,
        weightKg,
        age,
        gender,
        bodyComposition,
        fitnessGoal,
        activityLevel,
        daysPerWeek,
        equipment,
      });

      // Calculate body fat percentage
      const bodyFatPercentage = getBodyFatPercentage(bodyComposition!, gender!);

      // Create full user profile
      const profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'User', // TODO: Collect name in future
        biometrics: {
          heightCm: heightCm!,
          weightKg: weightKg!,
          age: age!,
          gender: gender!,
          bodyComposition: bodyComposition!,
          bodyFatPercentage,
        },
        goals: {
          fitnessGoal: fitnessGoal!,
          activityLevel: activityLevel!,
          daysPerWeek: daysPerWeek!,
          equipment: equipment!,
        },
        macroTargets: {
          tdee: calculatedData.tdee,
          targetCalories: calculatedData.targetCalories,
          proteinGrams: calculatedData.protein,
          fatGrams: calculatedData.fat,
          carbsGrams: calculatedData.carbs,
        },
        recommendedSplit: calculatedData.split,
      };

      console.log('[SummaryScreen] Calling UserService.createProfile...');
      
      // Create profile with retry logic
      let profile;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          profile = await UserService.createProfile(profileData);
          console.log('[SummaryScreen] Profile created successfully:', profile.id);
          break;
        } catch (dbError: any) {
          retryCount++;
          console.error(`[SummaryScreen] Attempt ${retryCount} failed:`, dbError.message);
          
          if (retryCount >= maxRetries) {
            throw new Error('Database unavailable. Please restart the app and try again.');
          }
          
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      if (!profile) {
        throw new Error('Failed to create profile after multiple attempts');
      }

      console.log('[SummaryScreen] Setting user in context...');
      await setUser(profile);
      
      console.log('[SummaryScreen] Completing onboarding...');
      await completeOnboarding();

      // Reset onboarding state
      reset();

      console.log('[SummaryScreen] Navigating to home...');
      // Navigate to home
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('[SummaryScreen] Error creating profile:', error);
      alert(error.message || 'Failed to create profile. Please restart the app and try again.');
    } finally {
      setIsCreating(false);
    }
  };

  if (!calculatedData) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.tint} />
        <ThemedText style={{ marginTop: 16 }}>Calculating your plan...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={6} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={[styles.successCircle, { backgroundColor: colors.tint + '20' }]}>
            <IconSymbol name="checkmark.circle.fill" size={56} color={colors.tint} />
          </View>
          <ThemedText type="title" style={styles.title}>
            Your plan is ready!
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            Here&apos;s your personalized nutrition and training plan
          </ThemedText>
        </View>

        {/* Nutrition Card */}
        <View style={[styles.card, { borderColor: colors.tint + '30' }]}>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            Daily Nutrition Targets
          </ThemedText>

          <View style={styles.macroGrid}>
            <MacroItem
              label="Calories"
              value={calculatedData.targetCalories}
              unit="cal"
              colors={colors}
              highlight
            />
            <MacroItem
              label="Protein"
              value={calculatedData.protein}
              unit="g"
              colors={colors}
            />
            <MacroItem label="Carbs" value={calculatedData.carbs} unit="g" colors={colors} />
            <MacroItem label="Fat" value={calculatedData.fat} unit="g" colors={colors} />
          </View>

          <View style={[styles.tdeeInfo, { backgroundColor: colors.tint + '08' }]}>
            <ThemedText style={[styles.tdeeText, { color: colors.tabIconDefault }]}>
              Your TDEE: {calculatedData.tdee} cal/day
            </ThemedText>
          </View>
        </View>

        {/* Workout Plan Card */}
        <View style={[styles.card, { borderColor: colors.tint + '30' }]}>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            Recommended Workout Split
          </ThemedText>

          <View style={[styles.splitBadge, { backgroundColor: colors.tint + '15' }]}>
            <IconSymbol name="calendar" size={24} color={colors.tint} />
            <ThemedText type="defaultSemiBold" style={[styles.splitText, { color: colors.tint }]}>
              {calculatedData.split}
            </ThemedText>
          </View>

          <ThemedText style={[styles.splitDescription, { color: colors.tabIconDefault }]}>
            Based on {data.goals?.daysPerWeek} training days per week
          </ThemedText>
        </View>

        {/* Edit Option */}
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.editText, { color: colors.tint }]}>
            ← Go back to adjust settings
          </Text>
        </Pressable>
      </ScrollView>

      {/* Start Training Button */}
      <Pressable
        style={[styles.button, { backgroundColor: colors.tint }]}
        onPress={handleStartTraining}
        disabled={isCreating}
      >
        {isCreating ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Start Training</Text>
        )}
      </Pressable>
    </ThemedView>
  );
}

interface MacroItemProps {
  label: string;
  value: number;
  unit: string;
  colors: typeof Colors.light;
  highlight?: boolean;
}

function MacroItem({ label, value, unit, colors, highlight }: MacroItemProps) {
  return (
    <View
      style={[
        styles.macroItem,
        {
          backgroundColor: highlight ? colors.tint + '10' : 'transparent',
          borderColor: highlight ? colors.tint : colors.tint + '20',
        },
      ]}
    >
      <ThemedText style={[styles.macroLabel, { color: colors.tabIconDefault }]}>
        {label}
      </ThemedText>
      <ThemedText type="title" style={styles.macroValue}>
        {Math.round(value)}
        <ThemedText style={[styles.macroUnit, { color: colors.tabIconDefault }]}>
          {' '}
          {unit}
        </ThemedText>
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 12,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 16,
    gap: 16,
  },
  cardTitle: {
    marginBottom: 4,
  },
  macroGrid: {
    gap: 12,
  },
  macroItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  macroLabel: {
    fontSize: 15,
  },
  macroValue: {
    fontSize: 24,
  },
  macroUnit: {
    fontSize: 16,
  },
  tdeeInfo: {
    padding: 12,
    borderRadius: 8,
  },
  tdeeText: {
    fontSize: 14,
    textAlign: 'center',
  },
  splitBadge: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  splitText: {
    fontSize: 18,
  },
  splitDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  editText: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 12,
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
