/**
 * Empty Exercises Component
 * Empty state for exercise search/filter results
 */

import React from 'react';
import { EmptyState } from './empty-state';

export function EmptyExercises() {
  return (
    <EmptyState
      icon="magnifyingglass"
      title="No Exercises Found"
      description="Try adjusting your filters or search terms to find exercises."
    />
  );
}
