/**
 * Onboarding Stack Navigator
 * Guides new users through initial setup and profile creation
 */

import { Colors } from '@/constants/theme';
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function OnboardingLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="welcome"
        options={{
          title: 'Welcome',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="biometrics"
        options={{
          title: 'Your Info',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="body-composition"
        options={{
          title: 'Body Type',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="goals"
        options={{
          title: 'Your Goal',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="activity"
        options={{
          title: 'Activity Level',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="constraints"
        options={{
          title: 'Training Setup',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="summary"
        options={{
          title: 'Your Plan',
          headerBackTitle: 'Back',
          headerLeft: () => null, // Prevent going back from summary
        }}
      />
    </Stack>
  );
}
