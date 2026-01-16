/**
 * Set Input Component
 * Table-based set logging with inline editing
 * Displays previous performance and completion status
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SetHistory, WorkoutSet } from '@/types/exercise.types';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export interface SetInputProps {
  /** Target number of sets */
  targetSets: number;
  /** Completed sets */
  completedSets: WorkoutSet[];
  /** Current set being edited */
  currentSetNumber: number;
  /** Weight in kg for current set */
  weight: string;
  /** Number of reps for current set */
  reps: string;
  /** Last performance for this exercise (optional) */
  lastPerformance?: SetHistory | null;
  /** Callback when weight cell is tapped */
  onWeightPress: (setNumber: number) => void;
  /** Callback when reps cell is tapped */
  onRepsPress: (setNumber: number) => void;
  /** Callback when check button is pressed */
  onLogSet: (setNumber: number) => void;
  /** Callback when add set is pressed */
  onAddSet: () => void;
}

export function SetInput({
  targetSets,
  completedSets,
  currentSetNumber,
  weight,
  reps,
  lastPerformance,
  onWeightPress,
  onRepsPress,
  onLogSet,
  onAddSet,
}: SetInputProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.cardBackground }]}>
      {/* Table Header */}
      <View style={styles.tableHeader}>
        <ThemedText type="defaultSemiBold" style={[styles.tableHeaderCell, { flex: 0.7 }]}>
          Set
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={[styles.tableHeaderCell, { flex: 1.2 }]}>
          Previous
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={[styles.tableHeaderCell, { flex: 0.9 }]}>
          kg
        </ThemedText>
        <ThemedText type="defaultSemiBold" style={[styles.tableHeaderCell, { flex: 0.9 }]}>
          Rep
        </ThemedText>
        <View style={[styles.tableHeaderCell, { width: 60, backgroundColor: 'rgba(255,0,0,0.1)' }]} />
      </View>

      {/* Render all sets */}
      {Array.from({ length: targetSets }).map((_, index) => {
        const setNumber = index + 1;
        const completedSet = completedSets[index];
        const isCurrentSet = setNumber === currentSetNumber && !completedSet;
        const previousSet = lastPerformance?.bestSet;
        const isCompleted = !!completedSet;

        return (
          <View
            key={setNumber}
            style={[
              styles.tableRow,
              {
                backgroundColor: isCompleted
                  ? '#4CAF50' + '20'
                  : isCurrentSet
                  ? colors.tint + '10'
                  : 'transparent',
              },
            ]}
          >
            {/* Set Number */}
            <View style={[styles.tableCell, { flex: 0.7 }]}>
              <ThemedText type="defaultSemiBold">{setNumber}</ThemedText>
            </View>

            {/* Previous Performance */}
            <View style={[styles.tableCell, { flex: 1.2 }]}>
              <ThemedText style={{ color: colors.tabIconDefault, fontSize: 13 }}>
                {previousSet ? `${previousSet.weightKg} × ${previousSet.reps}` : 'No Previous'}
              </ThemedText>
            </View>

            {/* Weight Input */}
            <TouchableOpacity
              style={[
                styles.tableCell,
                styles.inputCell,
                {
                  flex: 0.9,
                  backgroundColor: isCurrentSet ? colors.background : 'transparent',
                },
              ]}
              onPress={() => {
                if (!completedSet) {
                  onWeightPress(setNumber);
                }
              }}
              disabled={isCompleted}
            >
              <ThemedText
                type="defaultSemiBold"
                style={{
                  color: completedSet
                    ? colors.text
                    : isCurrentSet && weight
                    ? colors.text
                    : colors.tabIconDefault,
                }}
              >
                {completedSet ? completedSet.weightKg : isCurrentSet ? weight || '0' : '0'}
              </ThemedText>
            </TouchableOpacity>

            {/* Reps Input */}
            <TouchableOpacity
              style={[
                styles.tableCell,
                styles.inputCell,
                {
                  flex: 0.9,
                  backgroundColor: isCurrentSet ? colors.background : 'transparent',
                },
              ]}
              onPress={() => {
                if (!completedSet) {
                  onRepsPress(setNumber);
                }
              }}
              disabled={isCompleted}
            >
              <ThemedText
                type="defaultSemiBold"
                style={{
                  color: completedSet
                    ? colors.text
                    : isCurrentSet && reps
                    ? colors.text
                    : colors.tabIconDefault,
                }}
              >
                {completedSet ? completedSet.reps : isCurrentSet ? reps || '0' : '0'}
              </ThemedText>
            </TouchableOpacity>

            {/* Check Button */}
            <View style={[styles.tableCell, { width: 60, alignItems: 'center', backgroundColor: 'rgba(255,0,0,0.1)' }]}>
              {completedSet ? (
                <IconSymbol name="checkmark.circle.fill" size={28} color="#4CAF50" />
              ) : isCurrentSet && weight && reps ? (
                <TouchableOpacity onPress={() => onLogSet(setNumber)}>
                  <IconSymbol name="checkmark.circle" size={28} color={colors.tint} />
                </TouchableOpacity>
              ) : (
                <IconSymbol
                  name="circle"
                  size={28}
                  color={colors.tabIconDefault}
                  style={{ opacity: 0.3 }}
                />
              )}
            </View>
          </View>
        );
      })}

      {/* Add Set Button */}
      <TouchableOpacity style={styles.addSetButton} onPress={onAddSet}>
        <IconSymbol name="plus" size={16} color={colors.tint} />
        <ThemedText style={{ color: colors.tint, marginLeft: 6, fontSize: 14 }}>
          Add a Set
        </ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
    marginBottom: 8,
  },
  tableHeaderCell: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 8,
    marginBottom: 4,
  },
  tableCell: {
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  inputCell: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  addSetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
});
