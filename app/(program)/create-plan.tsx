import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DynamicPlanGenerator, ExperienceLevel, PlanEquipment, PlanGenerationConstraints, PlanGoal } from '@/services/dynamic-plan.generator';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function CreatePlanScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [equipment, setEquipment] = useState<PlanEquipment[]>(['commercialGym']);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');
  const [goal, setGoal] = useState<PlanGoal>('hypertrophy');
  const [duration, setDuration] = useState(8);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleEquipmentToggle = (eq: PlanEquipment) => {
    if (equipment.includes(eq)) {
      setEquipment(equipment.filter((e) => e !== eq));
    } else {
      setEquipment([...equipment, eq]);
    }
  };

  const handleGeneratePlan = async () => {
    if (equipment.length === 0) {
      Alert.alert('Equipment Required', 'Please select at least one equipment option');
      return;
    }

    try {
      setIsGenerating(true);

      const constraints: PlanGenerationConstraints = {
        daysPerWeek,
        equipment,
        experienceLevel,
        goal,
        duration,
        // userId: 'current-user-id', // TODO: Get from UserContext
      };

      const program = await DynamicPlanGenerator.generateProgram(constraints);

      // Show success message
      Alert.alert(
        'Program Created!',
        `"${program.name}" has been generated. Ready to start?`,
        [
          { text: 'View Program', onPress: () => {
            // TODO: Save program and navigate to detail screen
            // await ProgramService.createCustomProgram(program);
            // router.push({ pathname: '/(program)/program-detail', params: { id: program.id } });
            Alert.alert('Coming Soon', 'Program saving will be implemented with database integration');
          }},
          { text: 'Back', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('CreatePlanScreen.handleGeneratePlan error:', error);
      Alert.alert('Error', 'Failed to generate program. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const EquipmentOption = ({ 
    equipment: eq, 
    label, 
    icon 
  }: { 
    equipment: PlanEquipment; 
    label: string; 
    icon: string 
  }) => {
    const isSelected = equipment.includes(eq);
    return (
      <Pressable
        style={[
          styles.equipmentCard,
          { 
            backgroundColor: isSelected ? colors.tint + '20' : colors.cardBackground,
            borderColor: isSelected ? colors.tint : 'rgba(128, 128, 128, 0.2)',
          },
        ]}
        onPress={() => handleEquipmentToggle(eq)}
      >
        <IconSymbol 
          name={icon as any} 
          size={32} 
          color={isSelected ? colors.tint : colors.icon} 
        />
        <ThemedText 
          style={[
            styles.equipmentLabel,
            { color: isSelected ? colors.tint : colors.text },
          ]}
        >
          {label}
        </ThemedText>
        {isSelected && (
          <View style={[styles.checkmark, { backgroundColor: colors.tint }]}>
            <IconSymbol name="checkmark" size={16} color="#fff" />
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        {/* Header */}
        <ThemedView style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </Pressable>
          <ThemedText type="title">Create Custom Plan</ThemedText>
          <ThemedText style={styles.subtitle}>
            Answer a few questions to generate your personalized program
          </ThemedText>
        </ThemedView>

        {/* Days Per Week */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Training Days Per Week
          </ThemedText>
          <View style={styles.daysGrid}>
            {[2, 3, 4, 5, 6].map((days) => (
              <Pressable
                key={days}
                style={[
                  styles.dayOption,
                  {
                    backgroundColor: daysPerWeek === days ? colors.tint : colors.cardBackground,
                    borderColor: daysPerWeek === days ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                  },
                ]}
                onPress={() => setDaysPerWeek(days)}
              >
                <ThemedText
                  style={{
                    color: daysPerWeek === days ? '#fff' : colors.text,
                    fontSize: 18,
                    fontWeight: '600',
                  }}
                >
                  {days}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Equipment */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Available Equipment
          </ThemedText>
          <ThemedText style={styles.sectionDescription}>
            Select all that apply
          </ThemedText>
          <View style={styles.equipmentGrid}>
            <EquipmentOption equipment="bodyweight" label="Bodyweight" icon="figure.arms.open" />
            <EquipmentOption equipment="dumbbells" label="Dumbbells" icon="dumbbell" />
            <EquipmentOption equipment="resistanceBands" label="Bands" icon="link" />
            <EquipmentOption equipment="homeGym" label="Home Gym" icon="house" />
            <EquipmentOption equipment="commercialGym" label="Full Gym" icon="building.2" />
          </View>
        </View>

        {/* Experience Level */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Experience Level
          </ThemedText>
          <View style={styles.optionsColumn}>
            {[
              { value: 'beginner' as ExperienceLevel, label: 'Beginner', desc: '0-1 years of training' },
              { value: 'intermediate' as ExperienceLevel, label: 'Intermediate', desc: '1-3 years of training' },
              { value: 'advanced' as ExperienceLevel, label: 'Advanced', desc: '3+ years of training' },
            ].map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: experienceLevel === option.value ? colors.tint + '20' : colors.cardBackground,
                    borderColor: experienceLevel === option.value ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                  },
                ]}
                onPress={() => setExperienceLevel(option.value)}
              >
                <View style={styles.optionContent}>
                  <ThemedText type="defaultSemiBold">{option.label}</ThemedText>
                  <ThemedText style={styles.optionDescription}>{option.desc}</ThemedText>
                </View>
                {experienceLevel === option.value && (
                  <IconSymbol name="checkmark.circle.fill" size={24} color={colors.tint} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Goal */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Primary Goal
          </ThemedText>
          <View style={styles.optionsColumn}>
            {[
              { value: 'strength' as PlanGoal, label: 'Strength', desc: 'Build maximum strength', icon: 'bolt.fill' },
              { value: 'hypertrophy' as PlanGoal, label: 'Muscle Growth', desc: 'Maximize muscle size', icon: 'figure.strengthtraining.traditional' },
              { value: 'endurance' as PlanGoal, label: 'Endurance', desc: 'Improve stamina', icon: 'figure.run' },
              { value: 'general' as PlanGoal, label: 'General Fitness', desc: 'Balanced approach', icon: 'heart.fill' },
            ].map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: goal === option.value ? colors.tint + '20' : colors.cardBackground,
                    borderColor: goal === option.value ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                  },
                ]}
                onPress={() => setGoal(option.value)}
              >
                <IconSymbol 
                  name={option.icon as any} 
                  size={32} 
                  color={goal === option.value ? colors.tint : colors.icon} 
                />
                <View style={styles.optionContent}>
                  <ThemedText type="defaultSemiBold">{option.label}</ThemedText>
                  <ThemedText style={styles.optionDescription}>{option.desc}</ThemedText>
                </View>
                {goal === option.value && (
                  <IconSymbol name="checkmark.circle.fill" size={24} color={colors.tint} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Program Duration
          </ThemedText>
          <View style={styles.durationGrid}>
            {[4, 6, 8, 12].map((weeks) => (
              <Pressable
                key={weeks}
                style={[
                  styles.durationOption,
                  {
                    backgroundColor: duration === weeks ? colors.tint : colors.cardBackground,
                    borderColor: duration === weeks ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                  },
                ]}
                onPress={() => setDuration(weeks)}
              >
                <ThemedText
                  style={{
                    color: duration === weeks ? '#fff' : colors.text,
                    fontSize: 20,
                    fontWeight: '700',
                  }}
                >
                  {weeks}
                </ThemedText>
                <ThemedText
                  style={{
                    color: duration === weeks ? '#fff' : colors.text,
                    fontSize: 12,
                    opacity: 0.8,
                  }}
                >
                  weeks
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background }]}>
        <Pressable
          style={[
            styles.generateButton,
            { 
              backgroundColor: colors.tint,
              opacity: equipment.length === 0 || isGenerating ? 0.5 : 1,
            },
          ]}
          onPress={handleGeneratePlan}
          disabled={equipment.length === 0 || isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <IconSymbol name="wand.and.stars" size={20} color="#fff" />
          )}
          <ThemedText style={styles.generateButtonText}>
            {isGenerating ? 'Generating...' : 'Generate My Plan'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 8,
  },
  section: {
    padding: 20,
    paddingTop: 8,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 16,
  },
  daysGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  dayOption: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  equipmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  equipmentCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  equipmentLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsColumn: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    gap: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionDescription: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  durationGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  durationOption: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    gap: 4,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
