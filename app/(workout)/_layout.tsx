/**
 * Workout Stack Navigator
 * Routes for active workout sessions and exercise screens
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Stack } from 'expo-router';

export default function WorkoutLayout() {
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
        name="session"
        options={{
          title: 'Workout Session',
          headerLeft: () => null, // Prevent back navigation during active workout
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="log-detail"
        options={{
          title: 'Workout Details',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="exercise-history"
        options={{
          title: 'Exercise History',
          presentation: 'card',
        }}
      />
    </Stack>
  );
}
