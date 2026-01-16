/**
 * Empty Programs Component
 * Empty state for programs library
 */

import { router } from 'expo-router';
import React from 'react';
import { EmptyState } from './empty-state';

export function EmptyPrograms() {
  return (
    <EmptyState
      icon="list.bullet.clipboard.fill"
      title="No Programs Yet"
      description="Create a custom training program or generate one with AI to get started."
      actionLabel="Create Program"
      onAction={() => router.push('/(program)/create-plan')}
    />
  );
}
