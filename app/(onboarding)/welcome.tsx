/**
 * Welcome Screen
 * First screen in onboarding flow - introduces the app and value proposition
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleGetStarted = () => {
    router.push('/(onboarding)/biometrics');
  };

  return (
    <ThemedView style={styles.container}>
      {/* Logo and Title */}
      <View style={styles.header}>
        <View style={[styles.logoCircle, { backgroundColor: colors.tint + '20' }]}>
          <IconSymbol name="figure.strengthtraining.traditional" size={64} color={colors.tint} />
        </View>
        <ThemedText type="title" style={styles.title}>
          FitTrack AI
        </ThemedText>
        <ThemedText style={[styles.tagline, { color: colors.tabIconDefault }]}>
          Your intelligent fitness companion
        </ThemedText>
      </View>

      {/* Value Propositions */}
      <View style={styles.features}>
        <FeatureItem
          icon="chart.line.uptrend.xyaxis"
          title="Progressive Overload Tracking"
          description="Beat your previous performance and see real strength gains"
          colors={colors}
        />
        <FeatureItem
          icon="brain.head.profile"
          title="Personalized Nutrition"
          description="Calculated TDEE and macros based on your body composition"
          colors={colors}
        />
        <FeatureItem
          icon="list.clipboard"
          title="500+ Exercises"
          description="Comprehensive exercise library with form demonstrations"
          colors={colors}
        />
      </View>

      {/* CTA Button */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={handleGetStarted}
        >
          <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Get Started</Text>
        </Pressable>

        <Pressable onPress={() => router.replace('/(tabs)')}>
          <Text style={[styles.skipText, { color: colors.tabIconDefault }]}>
            Skip for now
          </Text>
        </Pressable>
      </View>
    </ThemedView>
  );
}

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
  colors: typeof Colors.light;
}

function FeatureItem({ icon, title, description, colors }: FeatureItemProps) {
  return (
    <View style={styles.featureItem}>
      <View style={[styles.iconCircle, { backgroundColor: colors.tint + '15' }]}>
        <IconSymbol name={icon as any} size={28} color={colors.tint} />
      </View>
      <View style={styles.featureText}>
        <ThemedText type="defaultSemiBold" style={styles.featureTitle}>
          {title}
        </ThemedText>
        <ThemedText style={[styles.featureDescription, { color: colors.tabIconDefault }]}>
          {description}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 36,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
  },
  features: {
    flex: 1,
    gap: 32,
  },
  featureItem: {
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
  featureText: {
    flex: 1,
    gap: 4,
  },
  featureTitle: {
    fontSize: 18,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    gap: 16,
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
  skipText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
