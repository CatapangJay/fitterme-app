/**
 * Audio Settings Screen
 * Configure sound effects and volume
 */

import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { Colors } from '../../constants/colors';
import { ComponentSpacing, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { audioService } from '../../services/audio.service';
import { HapticFeedback } from '../../utils/haptics';

export default function AudioSettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [settings, setSettings] = useState(audioService.getSettings());

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    setSettings(audioService.getSettings());
  };

  const handleToggleEnabled = async () => {
    try {
      await audioService.toggleEnabled();
      HapticFeedback.toggle();
      loadSettings();
    } catch {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleToggleWorkoutSounds = async () => {
    try {
      await audioService.toggleWorkoutSounds();
      HapticFeedback.toggle();
      loadSettings();
    } catch {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleToggleRestTimerSounds = async () => {
    try {
      await audioService.toggleRestTimerSounds();
      HapticFeedback.toggle();
      loadSettings();
    } catch {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleToggleUISounds = async () => {
    try {
      await audioService.toggleUISounds();
      HapticFeedback.toggle();
      loadSettings();
    } catch {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleVolumeChange = async (value: number) => {
    try {
      await audioService.setMasterVolume(value);
      setSettings({ ...settings, masterVolume: value });
    } catch {
      Alert.alert('Error', 'Failed to update volume');
    }
  };

  const handleTestSound = async (soundType: 'workout' | 'restTimer') => {
    HapticFeedback.button();
    if (soundType === 'workout') {
      await audioService.play('workoutComplete');
    } else {
      await audioService.play('restTimerComplete');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Master Toggle */}
      <Card style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <IconSymbol
              name="speaker.wave.2.fill"
              size={24}
              color={settings.enabled ? colors.primary : colors.disabled}
            />
            <View style={styles.settingText}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Sound Effects
              </Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Enable all sound effects
              </Text>
            </View>
          </View>
          <Switch
            value={settings.enabled}
            onValueChange={handleToggleEnabled}
            trackColor={{ false: colors.disabled, true: colors.primary }}
            ios_backgroundColor={colors.disabled}
          />
        </View>
      </Card>

      {/* Volume Control */}
      {settings.enabled && (
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Master Volume
          </Text>
          <View style={styles.volumeContainer}>
            <IconSymbol name="speaker.fill" size={20} color={colors.textSecondary} />
            <Text style={[styles.volumeLabel, { color: colors.text }]}>
              {Math.round(settings.masterVolume * 100)}%
            </Text>
            <IconSymbol name="speaker.wave.3.fill" size={20} color={colors.textSecondary} />
          </View>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Volume control coming soon
          </Text>
        </Card>
      )}

      {/* Sound Categories */}
      {settings.enabled && (
        <>
          {/* Workout Sounds */}
          <Card style={styles.card}>
            <View style={styles.categoryHeader}>
              <View style={styles.settingLeft}>
                <IconSymbol name="figure.strengthtraining.traditional" size={24} color={colors.primary} />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Workout Sounds
                  </Text>
                  <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                    Completion, records, set confirmations
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.workoutSoundsEnabled}
                onValueChange={handleToggleWorkoutSounds}
                trackColor={{ false: colors.disabled, true: colors.primary }}
                ios_backgroundColor={colors.disabled}
              />
            </View>
            {settings.workoutSoundsEnabled && (
              <Button
                title="Test Sound"
                variant="outline"
                size="small"
                onPress={() => handleTestSound('workout')}
                style={styles.testButton}
              />
            )}
          </Card>

          {/* Rest Timer Sounds */}
          <Card style={styles.card}>
            <View style={styles.categoryHeader}>
              <View style={styles.settingLeft}>
                <IconSymbol name="timer" size={24} color={colors.warning} />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    Rest Timer Sounds
                  </Text>
                  <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                    Timer completion, countdown warnings
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.restTimerSoundsEnabled}
                onValueChange={handleToggleRestTimerSounds}
                trackColor={{ false: colors.disabled, true: colors.primary }}
                ios_backgroundColor={colors.disabled}
              />
            </View>
            {settings.restTimerSoundsEnabled && (
              <Button
                title="Test Sound"
                variant="outline"
                size="small"
                onPress={() => handleTestSound('restTimer')}
                style={styles.testButton}
              />
            )}
          </Card>

          {/* UI Sounds */}
          <Card style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <IconSymbol name="hand.tap.fill" size={24} color={colors.secondary} />
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>
                    UI Sounds
                  </Text>
                  <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                    Button taps, navigation, modals
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.uiSoundsEnabled}
                onValueChange={handleToggleUISounds}
                trackColor={{ false: colors.disabled, true: colors.primary }}
                ios_backgroundColor={colors.disabled}
              />
            </View>
          </Card>
        </>
      )}

      {/* Info Section */}
      <View style={styles.infoSection}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          Sound effects enhance your workout experience with audio feedback for
          completed sets, broken records, and rest timer alerts.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: ComponentSpacing.sectionPadding,
  },
  card: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...TextStyles.h4,
    marginBottom: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    ...TextStyles.bodyMedium,
    marginBottom: Spacing.xxs,
  },
  settingDescription: {
    ...TextStyles.caption,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  volumeLabel: {
    ...TextStyles.h3,
    flex: 1,
    textAlign: 'center',
  },
  testButton: {
    marginTop: Spacing.sm,
  },
  infoSection: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
  },
  infoText: {
    ...TextStyles.bodySmall,
    textAlign: 'center',
    lineHeight: 20,
  },
});
