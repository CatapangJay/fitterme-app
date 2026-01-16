/**
 * Empty Workout History Component
 * Empty state for workout history screen
 */

import { router } from 'expo-router';
import React from 'react';
import { EmptyState } from './empty-state';

export function EmptyWorkoutHistory() {
  return (
    <EmptyState
      icon="clock.fill"
      title="No Workout History"
      description="Your workout history will appear here once you complete your first workout session."
      actionLabel="Start a Workout"
      onAction={() => router.push('/(tabs)/')}
    />
  );
}
