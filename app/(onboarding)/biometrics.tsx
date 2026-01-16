/**
 * Biometrics Input Screen
 * Collects user's height, weight, age, and gender
 */

import { OnboardingProgress } from '@/components/onboarding/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Gender } from '@/types/user.types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function BiometricsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { setBiometrics } = useOnboarding();

  // Unit toggle
  const [useMetric, setUseMetric] = useState(true);

  // Input states
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [birthdayDate, setBirthdayDate] = useState<Date | null>(null);
  const [birthdayDisplay, setBirthdayDisplay] = useState('');
  const [showBirthdayPicker, setShowBirthdayPicker] = useState(false);
  const [gender, setGender] = useState<Gender | null>(null);
  const [heightFeet, setHeightFeet] = useState('');
  const [heightInches, setHeightInches] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sanitizeNumericInput = (value: string, allowDecimal = true): string => {
    const filtered = value.replace(/[^0-9.]/g, '');
    if (!allowDecimal) {
      return filtered.replace(/\./g, '');
    }
    const [intPart, ...rest] = filtered.split('.');
    if (rest.length === 0) return intPart;
    return `${intPart}.${rest.join('')}`;
  };

  const calculateAgeFromBirthday = (value: Date | null): number | null => {
    if (!value) return null;
    const today = new Date();
    let age = today.getFullYear() - value.getFullYear();
    const monthDiff = today.getMonth() - value.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < value.getDate())) {
      age -= 1;
    }
    return age;
  };

  const formatBirthdayDisplay = (value: Date): string => {
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    const year = String(value.getFullYear());
    return `${month}/${day}/${year}`;
  };

  const parseOptionalNumber = (value: string): number | null => {
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    const parsed = parseFloat(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const formatDecimal = (value: number): string => {
    const rounded = Number(value.toFixed(1));
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  };

  const convertWeightMetricToImperial = () => {
    const parsedWeight = parseFloat(weight);
    if (isNaN(parsedWeight) || parsedWeight <= 0) return;
    setWeight(formatDecimal(parsedWeight * 2.20462));
  };

  const convertWeightImperialToMetric = () => {
    const parsedWeight = parseFloat(weight);
    if (isNaN(parsedWeight) || parsedWeight <= 0) return;
    setWeight(formatDecimal(parsedWeight * 0.453592));
  };

  const convertMetricToImperial = () => {
    const parsedHeight = parseFloat(height);
    if (isNaN(parsedHeight) || parsedHeight <= 0) return;
    const totalInches = parsedHeight / 2.54;
    const feet = Math.floor(totalInches / 12);
    const remainder = totalInches - feet * 12;
    setHeightFeet(String(feet));
    setHeightInches(formatDecimal(remainder));
  };

  const convertImperialToMetric = () => {
    const feetValue = parseOptionalNumber(heightFeet);
    const inchesValue = parseOptionalNumber(heightInches);
    if (feetValue === null && inchesValue === null) return;
    const totalInches = (feetValue ?? 0) * 12 + (inchesValue ?? 0);
    if (totalInches <= 0) return;
    const cmValue = totalInches * 2.54;
    setHeight(formatDecimal(cmValue));
  };

  const handleUnitToggle = (metric: boolean) => {
    if (metric === useMetric) return;
    if (metric) {
      convertImperialToMetric();
      convertWeightImperialToMetric();
    } else {
      convertMetricToImperial();
      convertWeightMetricToImperial();
    }
    setUseMetric(metric);
  };

  const getImperialHeightInches = (): number => {
    const feetValue = parseOptionalNumber(heightFeet);
    const inchesValue = parseOptionalNumber(heightInches);
    if (feetValue === null && inchesValue === null) {
      return NaN;
    }
    return (feetValue ?? 0) * 12 + (inchesValue ?? 0);
  };

  const handleContinue = () => {
    // Validate inputs
    const newErrors: Record<string, string> = {};

    const heightNum = parseFloat(height);
    const weightNum = parseFloat(weight);
    const ageFromBirthday = calculateAgeFromBirthday(birthdayDate);
    const imperialInches = getImperialHeightInches();

    if (useMetric) {
      if (!height || isNaN(heightNum) || heightNum <= 0) {
        newErrors.height = 'Please enter a valid height';
      } else if (heightNum < 100 || heightNum > 250) {
        newErrors.height = 'Height must be between 100-250 cm';
      }
    } else {
      if (isNaN(imperialInches) || imperialInches <= 0) {
        newErrors.height = 'Please enter a valid height';
      } else if (imperialInches < 40 || imperialInches > 100) {
        newErrors.height = 'Height must be between 40-100 inches';
      }
    }

    if (!weight || isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight = 'Please enter a valid weight';
    } else if (useMetric && (weightNum < 30 || weightNum > 300)) {
      newErrors.weight = 'Weight must be between 30-300 kg';
    } else if (!useMetric && (weightNum < 66 || weightNum > 660)) {
      newErrors.weight = 'Weight must be between 66-660 lbs';
    }

    if (ageFromBirthday === null) {
      newErrors.age = 'Please enter your birthdate';
    } else if (ageFromBirthday < 13 || ageFromBirthday > 100) {
      newErrors.age = 'Age must be between 13-100';
    }

    if (!gender) {
      newErrors.gender = 'Please select your gender';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Convert to metric if needed
    const heightCm = useMetric ? heightNum : imperialInches * 2.54;
    const weightKg = useMetric ? weightNum : weightNum * 0.453592;

    setBiometrics({
      heightCm,
      weightKg,
      age: ageFromBirthday!,
      gender: gender!,
    });

    router.push('/(onboarding)/body-composition');
  };

  return (
    <ThemedView style={styles.container}>
      <OnboardingProgress currentStep={1} totalSteps={6} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">Tell us about yourself</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
            We&apos;ll use this to calculate your personalized nutrition plan
          </ThemedText>
        </View>

        {/* Unit Toggle */}
        <View style={styles.unitToggle}>
          <Pressable
            style={[
              styles.unitButton,
              useMetric && { backgroundColor: colors.tint },
              !useMetric && { borderColor: colors.tint, borderWidth: 1 },
            ]}
            onPress={() => handleUnitToggle(true)}
          >
            <Text style={[styles.unitText, { color: useMetric ? '#FFFFFF' : colors.text }]}>Metric</Text>
          </Pressable>
          <Pressable
            style={[
              styles.unitButton,
              !useMetric && { backgroundColor: colors.tint },
              useMetric && { borderColor: colors.tint, borderWidth: 1 },
            ]}
            onPress={() => handleUnitToggle(false)}
          >
            <Text style={[styles.unitText, { color: !useMetric ? '#FFFFFF' : colors.text }]}>Imperial</Text>
          </Pressable>
        </View>

        {/* Height Input */}
        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Height</ThemedText>
          {useMetric ? (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: errors.height ? '#FF3B30' : colors.tint + '40',
                  color: colors.text,
                },
              ]}
              placeholder="cm (e.g., 175)"
              placeholderTextColor={colors.tabIconDefault}
              keyboardType="numeric"
              value={height}
              onChangeText={(text) => {
                setHeight(sanitizeNumericInput(text));
                setErrors((prev) => ({ ...prev, height: '' }));
              }}
            />
          ) : (
            <View style={styles.imperialInputs}>
              <TextInput
                style={[
                  styles.imperialInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: errors.height ? '#FF3B30' : colors.tint + '40',
                    color: colors.text,
                  },
                ]}
                placeholder="ft"
                placeholderTextColor={colors.tabIconDefault}
                keyboardType="numeric"
                value={heightFeet}
                onChangeText={(text) => {
                  setHeightFeet(sanitizeNumericInput(text, false));
                  setErrors((prev) => ({ ...prev, height: '' }));
                }}
              />
              <TextInput
                style={[
                  styles.imperialInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: errors.height ? '#FF3B30' : colors.tint + '40',
                    color: colors.text,
                  },
                ]}
                placeholder="in"
                placeholderTextColor={colors.tabIconDefault}
                keyboardType="numeric"
                value={heightInches}
                onChangeText={(text) => {
                  setHeightInches(sanitizeNumericInput(text));
                  setErrors((prev) => ({ ...prev, height: '' }));
                }}
              />
            </View>
          )}
          {errors.height && <Text style={styles.errorText}>{errors.height}</Text>}
        </View>

        {/* Weight Input */}
        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Weight</ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.weight ? '#FF3B30' : colors.tint + '40',
                color: colors.text,
              },
            ]}
            placeholder={useMetric ? 'kg (e.g., 70)' : 'lbs (e.g., 154)'}
            placeholderTextColor={colors.tabIconDefault}
            keyboardType="numeric"
            value={weight}
            onChangeText={(text) => {
                setWeight(sanitizeNumericInput(text));
              setErrors((prev) => ({ ...prev, weight: '' }));
            }}
          />
          {errors.weight && <Text style={styles.errorText}>{errors.weight}</Text>}
        </View>

        {/* Age Input */}
        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Birthday</ThemedText>
          <Pressable
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.age ? '#FF3B30' : colors.tint + '40',
              },
            ]}
            onPress={() => setShowBirthdayPicker(true)}
          >
            <Text style={[styles.inputText, { color: birthdayDisplay ? colors.text : colors.tabIconDefault }]}> 
              {birthdayDisplay || 'MM/DD/YYYY'}
            </Text>
          </Pressable>
          {showBirthdayPicker && (
            <DateTimePicker
              value={birthdayDate ?? new Date()}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowBirthdayPicker(false);
                if (event.type === 'set' && selectedDate) {
                  setBirthdayDate(selectedDate);
                  setBirthdayDisplay(formatBirthdayDisplay(selectedDate));
                  setErrors((prev) => ({ ...prev, age: '' }));
                }
              }}
            />
          )}
          {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
        </View>

        {/* Gender Selection */}
        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Gender</ThemedText>
          <View style={styles.genderButtons}>
            {['male', 'female', 'other'].map((g) => (
              <Pressable
                key={g}
                style={[
                  styles.genderButton,
                  gender === g && { backgroundColor: colors.tint },
                  gender !== g && { borderColor: colors.tint, borderWidth: 1 },
                ]}
                onPress={() => {
                  setGender(g as Gender);
                  setErrors((prev) => ({ ...prev, gender: '' }));
                }}
              >
                <Text style={[styles.genderText, { color: gender === g ? '#FFFFFF' : colors.text }]}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
          {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
        </View>
      </ScrollView>

      {/* Continue Button */}
      <Pressable style={[styles.button, { backgroundColor: colors.tint }]} onPress={handleContinue}>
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
  unitToggle: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  unitButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 24,
    gap: 8,
  },
  input: {
    height: 52,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  inputText: {
    fontSize: 16,
  },
  imperialInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  imperialInput: {
    flex: 1,
    height: 52,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    marginTop: 4,
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    height: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderText: {
    fontSize: 16,
    fontWeight: '600',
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
