import { Check, MoreHorizontal, Plus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';


import { Colors } from '@/constants';
import { Exercise, WorkoutSet } from '@/types';
import { ThemedText } from '../themed-text';

interface ExerciseCardProps {
  exercise: Exercise;
  sets: WorkoutSet[];
  previousBest?: {
    weightKg: number;
    reps: number;
  };
  totalVolume?: number;
  onSetChange?: (setId: string, field: 'weightKg' | 'reps', value: string) => void;
  onSetComplete?: (setId: string) => void;
  onAddSet?: () => void;
  onSetTypeSelect?: (setId: string) => void;
  onWeightPress?: (setId: string, currentValue: string) => void;
  onRepsPress?: (setId: string, currentValue: string) => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ 
  exercise,
  sets,
  previousBest,
  totalVolume,
  onSetChange,
  onSetComplete,
  onAddSet,
  onSetTypeSelect,
  onWeightPress,
  onRepsPress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  return (
    <View style={styles.cardContainer}>
      {/* Exercise Header */}
      <View style={styles.header}>
        <ThemedText style={styles.exerciseName}>{exercise.name}</ThemedText>
        <View style={styles.headerRight}>
          {totalVolume && totalVolume > 0 ? (
            <View style={[styles.volumeBadge, { backgroundColor: colors.tint + '20' }]}>
              <View style={[styles.coinIcon, { borderColor: colors.tint }]}>
                <ThemedText style={[styles.coinText, { color: colors.tint }]}>V</ThemedText>
              </View>
              <ThemedText style={[styles.volumeText, { color: colors.tint }]}>
                {String(Math.round(totalVolume))}
              </ThemedText>
            </View>
          ) : null}
          <TouchableOpacity>
            <MoreHorizontal size={24} color={colors.tint} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Table Column Headers */}
      <View style={styles.tableHeader}>
        <ThemedText style={[styles.colSet, styles.headerText]}>Set</ThemedText>
        <ThemedText style={[styles.colPrev, styles.headerText]}>Previous</ThemedText>
        <ThemedText style={[styles.colKg, styles.headerText]}>kg</ThemedText>
        <ThemedText style={[styles.colRep, styles.headerText]}>Rep</ThemedText>
        <View style={styles.colCheck} />
      </View>

      {/* Rows */}
      {sets.map((set, index) => {
        const isCompleted = !!set.completedAt;
        const prevText = previousBest 
          ? `${previousBest.weightKg}kg × ${previousBest.reps}`
          : '-';

        return (
          <View
            key={set.id}
            style={[styles.setRow, isCompleted ? styles.setRowCompleted: null]}
          >
            <TouchableOpacity 
              style={styles.setNumberButton}
              onPress={() => onSetTypeSelect?.(set.id)}
            >
              <ThemedText style={styles.colSetText}>{String(set.setNumber)}</ThemedText>
              {set.setType && set.setType !== 'normal' && (
                <ThemedText style={[styles.setTypeIndicator, { color: colors.tint }]}>
                  {set.setType === 'warmup' ? 'W' : set.setType === 'drop' ? 'D' : 'F'}
                </ThemedText>
              )}
            </TouchableOpacity>
            <ThemedText style={styles.colPrevText}>{prevText}</ThemedText>

            <View style={styles.colKg}>
              <TouchableOpacity
                onPress={() => onWeightPress?.(set.id, set.weightKg > 0 ? String(set.weightKg) : '')}
                disabled={isCompleted}
              >
                <View style={[styles.inputDisplay, { borderColor: colors.tabIconDefault }]}>
                  <ThemedText style={[styles.inputText, { color: set.weightKg > 0 ? colors.text : colors.tabIconDefault }]}>
                    {set.weightKg > 0 ? String(set.weightKg) : '0'}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.colRep}>
              <TouchableOpacity
                onPress={() => onRepsPress?.(set.id, set.reps > 0 ? String(set.reps) : '')}
                disabled={isCompleted}
              >
                <View style={[styles.inputDisplay, { borderColor: colors.tabIconDefault }]}>
                  <ThemedText style={[styles.inputText, { color: set.reps > 0 ? colors.text : colors.tabIconDefault }]}>
                    {set.reps > 0 ? String(set.reps) : '0'}
                  </ThemedText>
                  {set.rpe !== 7 && (
                    <ThemedText style={[styles.rpeTag, { color: colors.tint }]}>
                      @{String(set.rpe)}
                    </ThemedText>
                  )}
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.colCheck}
              onPress={() => onSetComplete?.(set.id)}
              disabled={isCompleted}
            >
              <View
                style={[
                  styles.checkBox,
                  isCompleted ? styles.checkBoxChecked : styles.checkBoxUnchecked,
                ]}
              >
                {isCompleted ? (
                  <Check size={16} color="#FFF" strokeWidth={4} />
                ) : (
                  <Check size={16} color="#D1D5DB" />
                )}
              </View>
            </TouchableOpacity>
          </View>
        );
      })}

      {/* Add Set Button */}
      <TouchableOpacity 
        style={[styles.addSetButton, { backgroundColor: colors.background }]}
        onPress={onAddSet}
      >
        <Plus size={20} color={colors.text} />
        <ThemedText style={styles.addSetText}>Add a Set</ThemedText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  volumeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  coinIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  coinText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  volumeText: {
    fontWeight: '600',
    fontSize: 13,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  colSet: { width: 40, textAlign: 'center' },
  colPrev: { flex: 1, textAlign: 'center' },
  colKg: { width: 60, alignItems: 'center' },
  colRep: { width: 60, alignItems: 'center' },
  colCheck: { width: 40, alignItems: 'center' },
  setNumberButton: {
    width: 40,
    alignItems: 'center',
  },
  setTypeIndicator: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
  inputDisplay: {
    width: 50,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
  },
  inputText: {
    fontSize: 16,
    fontWeight: '700',
  },
  rpeTag: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  setRowCompleted: {
    backgroundColor: '#DCFCE7',
  },
  colSetText: {
    width: 40,
    textAlign: 'center',
    fontWeight: '600',
    color: '#374151',
  },
  colPrevText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    color: '#9CA3AF',
  },
  input: {
    width: 50,
    height: 32,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    padding: 0,
  },
  checkBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBoxChecked: {
    backgroundColor: '#22C55E',
  },
  checkBoxUnchecked: {
    backgroundColor: 'transparent',
  },
  addSetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  addSetText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ExerciseCard;