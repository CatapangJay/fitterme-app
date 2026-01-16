/**
 * Constraints Screen
 * Select training days per week and available equipment
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Equipment } from '@/types/user.types';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface EquipmentOption {
  id: Equipment;
  title: string;
  icon: string;
  description: string;
}

const EQUIPMENT_OPTIONS: EquipmentOption[] = [
  {
    id: 'none',
    title: 'Bodyweight Only',
    icon: 'figure.walk',
    description: 'No equipment needed',
  },
  {
    id: 'dumbbells',
    title: 'Dumbbells',
    icon: 'dumbbell.fill',
    description: 'Adjustable or fixed dumbbells',
  },
  {
    id: 'bands',
    title: 'Resistance Bands',
    icon: 'arrow.up.left.and.arrow.down.right',
    description: 'Loop or tube bands',
  },
  {
    id: 'homeGym',
    title: 'Home Gym',
    icon: 'house.fill',
    description: 'Bench, rack, weights',
  },
  {
    id: 'commercial',
    title: 'Commercial Gym',
    icon: 'building.2.fill',
    description: 'Full equipment access',
  },
];

export default function ConstraintsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { setConstraints } = useOnboarding();

  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [equipment, setEquipment] = useState<Equipment[]>([]);

  const handleContinue = () => {
    if (equipment.length === 0) return;

    setConstraints({ daysPerWeek, equipment });
    router.push('/(onboarding)/summary');
  };

  const toggleEquipment = (item: Equipment) => {
    if (equipment.includes(item)) {
      setEquipment(equipment.filter((e) => e !== item));
    } else {
      setEquipment([...equipment, item]);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={5} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <ThemedText type="title" style={styles.sectionTitle}>
            Days per week
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            How many days can you commit to training?
          </ThemedText>

          <View style={styles.daysRow}>
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const isSelected = daysPerWeek === day;

              return (
                <Pressable
                  key={day}
                  style={[
                    styles.dayButton,
                    {
                      backgroundColor: isSelected ? colors.tint : colors.background,
                      borderColor: isSelected ? colors.tint : colors.tint + '30',
                    },
                  ]}
                  onPress={() => setDaysPerWeek(day)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: isSelected ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {daysPerWeek === 7 && (
            <View style={[styles.warning, { backgroundColor: colors.tint + '10' }]}>
              <IconSymbol name="exclamationmark.triangle.fill" size={16} color={colors.tint} />
              <ThemedText style={[styles.warningText, { color: colors.tint }]}>
                7 days/week is intense. Consider 5-6 days with active recovery.
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <ThemedText type="title" style={styles.sectionTitle}>
            Available equipment
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            Select all that apply (you can change this later)
          </ThemedText>

          <View style={styles.equipmentGrid}>
            {EQUIPMENT_OPTIONS.map((option) => {
              const isSelected = equipment.includes(option.id);

              return (
                <Pressable
                  key={option.id}
                  style={[
                    styles.equipmentCard,
                    {
                      backgroundColor: isSelected ? colors.tint + '15' : colors.background,
                      borderColor: isSelected ? colors.tint : colors.tint + '30',
                    },
                  ]}
                  onPress={() => toggleEquipment(option.id)}
                >
                  <View
                    style={[
                      styles.equipmentIcon,
                      {
                        backgroundColor: isSelected ? colors.tint : colors.tint + '20',
                      },
                    ]}
                  >
                    <IconSymbol
                      name={option.icon as any}
                      size={28}
                      color={isSelected ? '#FFFFFF' : colors.tint}
                    />
                  </View>
                  <ThemedText type="defaultSemiBold" style={styles.equipmentTitle}>
                    {option.title}
                  </ThemedText>
                  <ThemedText
                    style={[styles.equipmentDescription, { color: colors.tabIconDefault }]}
                    numberOfLines={2}
                  >
                    {option.description}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Continue Button */}
      <Pressable
        style={[
          styles.button,
          {
            backgroundColor: equipment.length > 0 ? colors.tint : colors.tint + '40',
          },
        ]}
        onPress={handleContinue}
        disabled={equipment.length === 0}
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
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 24,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    height: 52,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 18,
    fontWeight: '600',
  },
  warning: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  equipmentGrid: {
    gap: 12,
  },
  equipmentCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  equipmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equipmentTitle: {
    flex: 1,
    fontSize: 16,
  },
  equipmentDescription: {
    fontSize: 13,
    width: 100,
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
