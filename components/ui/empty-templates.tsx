/**
 * Empty Templates Component
 * Empty state for workout templates
 */

import { router } from 'expo-router';
import React from 'react';
import { EmptyState } from './empty-state';

export function EmptyTemplates() {
  return (
    <EmptyState
      icon="doc.text.fill"
      title="No Templates"
      description="Save your favorite workouts as templates for quick access later."
      actionLabel="Create Template"
      onAction={() => router.push('/(tabs)/')}
    />
  );
}
