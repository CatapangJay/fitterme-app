/**
 * Exercise Picker Component
 * Reusable component for searching and selecting exercises
 * Used in: Program builder, template builder, workout session
 */

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ExerciseService } from '@/services/exercise.service';
import { Exercise } from '@/types/exercise.types';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

/**
 * Filter criteria for exercises
 */
interface ExerciseFilter {
  targetMuscles?: string[];
  bodyParts?: string[];
  equipments?: string[];
  showOnlyCustom?: boolean;
}

/**
 * Exercise Picker Props
 */
export interface ExercisePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
  multiSelect?: boolean;
  selectedExercises?: Exercise[];
  onMultiSelect?: (exercises: Exercise[]) => void;
  initialFilter?: ExerciseFilter;
  userId?: string;
}

/**
 * Available muscle groups
 */
const MUSCLE_GROUPS = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'abs', 'quads', 'hamstrings', 'glutes', 'calves', 'traps'
];

/**
 * Available equipment types
 */
const EQUIPMENT_TYPES = [
  'body weight', 'dumbbell', 'barbell', 'cable', 'band',
  'leverage machine', 'smith machine', 'sled machine'
];

export function ExercisePicker({
  visible,
  onClose,
  onSelect,
  multiSelect = false,
  selectedExercises = [],
  onMultiSelect,
  initialFilter,
  userId,
}: ExercisePickerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [searchQuery, setSearchQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<ExerciseFilter>(initialFilter || {});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(selectedExercises.map(e => e.id))
  );

  /**
   * Load exercises on mount
   */
  const loadExercises = useCallback(async () => {
    try {
      console.log('[ExercisePicker] Loading exercises...');
      setIsLoading(true);
      setExercises([]);
      
      // Add small delay to ensure database is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Load exercises from database
      const data = await ExerciseService.getAll(userId);
      console.log('[ExercisePicker] Loaded', data.length, 'exercises');
      setExercises(data);
      
      setIsLoading(false);
    } catch (error) {
      console.error('ExercisePicker.loadExercises error:', error);
      setExercises([]);
      setIsLoading(false);
      // Show user-friendly error
      Alert.alert('Error', 'Failed to load exercises. Please try again.');
    }
  }, [userId]);

  useEffect(() => {
    if (visible) {
      console.log('[ExercisePicker] Modal opened, loading exercises for userId:', userId);
      loadExercises();
    } else {
      console.log('[ExercisePicker] Modal closed');
    }
  }, [visible, loadExercises, userId]);

  const applyFilters = useCallback(() => {
    let filtered = [...exercises];

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(ex =>
        ex.name.toLowerCase().includes(query) ||
        ex.targetMuscles.some(m => m.toLowerCase().includes(query))
      );
    }

    // Target muscles filter
    if (filter.targetMuscles && filter.targetMuscles.length > 0) {
      filtered = filtered.filter(ex =>
        filter.targetMuscles!.some(muscle => ex.targetMuscles.includes(muscle as any))
      );
    }

    // Equipment filter
    if (filter.equipments && filter.equipments.length > 0) {
      filtered = filtered.filter(ex =>
        filter.equipments!.some(eq => ex.equipments.includes(eq as any))
      );
    }

    // Show only custom exercises
    if (filter.showOnlyCustom) {
      filtered = filtered.filter(ex => ex.isCustom);
    }

    setFilteredExercises(filtered);
  }, [searchQuery, filter, exercises]);

  /**
   * Filter exercises when search or filter changes
   */
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleExercisePress = (exercise: Exercise) => {
    if (multiSelect) {
      const newSelectedIds = new Set(selectedIds);
      if (newSelectedIds.has(exercise.id)) {
        newSelectedIds.delete(exercise.id);
      } else {
        newSelectedIds.add(exercise.id);
      }
      setSelectedIds(newSelectedIds);
    } else {
      onSelect(exercise);
      onClose();
    }
  };

  const handleConfirmMultiSelect = () => {
    if (onMultiSelect) {
      const selected = exercises.filter(ex => selectedIds.has(ex.id));
      onMultiSelect(selected);
    }
    onClose();
  };

  const toggleMuscleFilter = (muscle: string) => {
    const current = filter.targetMuscles || [];
    const updated = current.includes(muscle)
      ? current.filter(m => m !== muscle)
      : [...current, muscle];
    setFilter({ ...filter, targetMuscles: updated });
  };

  const toggleEquipmentFilter = (equipment: string) => {
    const current = filter.equipments || [];
    const updated = current.includes(equipment)
      ? current.filter(e => e !== equipment)
      : [...current, equipment];
    setFilter({ ...filter, equipments: updated });
  };

  const clearFilters = () => {
    setFilter({});
    setSearchQuery('');
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const isSelected = selectedIds.has(item.id);
    
    return (
      <Pressable
        style={[
          styles.exerciseItem,
          {
            backgroundColor: isSelected ? colors.tint + '15' : colors.cardBackground,
            borderColor: isSelected ? colors.tint : 'rgba(128, 128, 128, 0.1)',
          },
        ]}
        onPress={() => handleExercisePress(item)}
      >
        <View style={styles.exerciseContent}>
          <View style={styles.exerciseHeader}>
            <ThemedText type="defaultSemiBold" style={styles.exerciseName}>
              {item.name}
            </ThemedText>
            {item.isCustom && (
              <View style={[styles.customBadge, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.customBadgeText}>Custom</ThemedText>
              </View>
            )}
          </View>
          
          <View style={styles.exerciseMuscles}>
            {item.targetMuscles.map((muscle, idx) => (
              <View
                key={idx}
                style={[styles.muscleTag, { backgroundColor: colors.tint + '20' }]}
              >
                <ThemedText style={[styles.muscleTagText, { color: colors.tint }]}>
                  {muscle}
                </ThemedText>
              </View>
            ))}
          </View>

          <View style={styles.exerciseEquipment}>
            <IconSymbol name="dumbbell" size={14} color={colors.icon} />
            <ThemedText style={styles.equipmentText}>
              {item.equipments.join(', ')}
            </ThemedText>
          </View>
        </View>

        {multiSelect && isSelected && (
          <IconSymbol name="checkmark.circle.fill" size={24} color={colors.tint} />
        )}
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.headerTop}>
            <ThemedText type="title">
              {multiSelect ? 'Select Exercises' : 'Choose Exercise'}
            </ThemedText>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <IconSymbol name="xmark" size={24} color={colors.text} />
            </Pressable>
          </View>

          {/* Search Bar */}
          <View style={[styles.searchBar, { backgroundColor: colors.cardBackground }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.icon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search exercises..."
              placeholderTextColor={colors.icon}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery !== '' && (
              <Pressable onPress={() => setSearchQuery('')}>
                <IconSymbol name="xmark.circle.fill" size={20} color={colors.icon} />
              </Pressable>
            )}
          </View>

          {/* Filter Toggle */}
          <View style={styles.filterRow}>
            <Pressable
              style={[styles.filterButton, { backgroundColor: colors.cardBackground }]}
              onPress={() => setShowFilters(!showFilters)}
            >
              <IconSymbol name="line.3.horizontal.decrease.circle" size={20} color={colors.icon} />
              <ThemedText style={styles.filterButtonText}>Filters</ThemedText>
              {(filter.targetMuscles?.length || filter.equipments?.length || filter.showOnlyCustom) && (
                <View style={[styles.filterBadge, { backgroundColor: colors.tint }]}>
                  <ThemedText style={styles.filterBadgeText}>
                    {(filter.targetMuscles?.length || 0) + (filter.equipments?.length || 0) + (filter.showOnlyCustom ? 1 : 0)}
                  </ThemedText>
                </View>
              )}
            </Pressable>

            {((filter.targetMuscles?.length ?? 0) + (filter.equipments?.length ?? 0) + (filter.showOnlyCustom ? 1 : 0)) > 0 && (
              <Pressable onPress={clearFilters}>
                <ThemedText style={[styles.clearFilters, { color: colors.tint }]}>
                  Clear
                </ThemedText>
              </Pressable>
            )}
          </View>
        </View>

        {/* Filters Panel */}
        {showFilters && (
          <View style={[styles.filtersPanel, { backgroundColor: colors.cardBackground }]}>
            <ThemedText type="defaultSemiBold" style={styles.filterSectionTitle}>
              Target Muscles
            </ThemedText>
            <View style={styles.filterChips}>
              {MUSCLE_GROUPS.slice(0, 8).map(muscle => {
                const isSelected = filter.targetMuscles?.includes(muscle);
                return (
                  <Pressable
                    key={muscle}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isSelected ? colors.tint : colors.background,
                        borderColor: isSelected ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                      },
                    ]}
                    onPress={() => toggleMuscleFilter(muscle)}
                  >
                    <ThemedText
                      style={{
                        color: isSelected ? '#fff' : colors.text,
                        fontSize: 12,
                        fontWeight: isSelected ? '600' : '400',
                      }}
                    >
                      {muscle}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <ThemedText type="defaultSemiBold" style={[styles.filterSectionTitle, { marginTop: 16 }]}>
              Equipment
            </ThemedText>
            <View style={styles.filterChips}>
              {EQUIPMENT_TYPES.slice(0, 6).map(equipment => {
                const isSelected = filter.equipments?.includes(equipment);
                return (
                  <Pressable
                    key={equipment}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isSelected ? colors.tint : colors.background,
                        borderColor: isSelected ? colors.tint : 'rgba(128, 128, 128, 0.2)',
                      },
                    ]}
                    onPress={() => toggleEquipmentFilter(equipment)}
                  >
                    <ThemedText
                      style={{
                        color: isSelected ? '#fff' : colors.text,
                        fontSize: 12,
                        fontWeight: isSelected ? '600' : '400',
                      }}
                    >
                      {equipment}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              style={[styles.customToggle, { borderColor: colors.border }]}
              onPress={() => setFilter({ ...filter, showOnlyCustom: !filter.showOnlyCustom })}
            >
              <ThemedText>Show only my exercises</ThemedText>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: filter.showOnlyCustom ? colors.tint : 'transparent',
                    borderColor: filter.showOnlyCustom ? colors.tint : colors.border,
                  },
                ]}
              >
                {filter.showOnlyCustom && (
                  <IconSymbol name="checkmark" size={16} color="#fff" />
                )}
              </View>
            </Pressable>
          </View>
        )}

        {/* Exercise List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        ) : (
          <FlatList
            data={filteredExercises}
            renderItem={renderExerciseItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <IconSymbol name="magnifyingglass" size={48} color={colors.icon} />
                <ThemedText style={styles.emptyText}>No exercises found</ThemedText>
                <ThemedText style={styles.emptySubtext}>
                  Try adjusting your search or filters
                </ThemedText>
              </View>
            }
          />
        )}

        {/* Multi-Select Confirm Button */}
        {multiSelect && (
          <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
            <Pressable
              style={[
                styles.confirmButton,
                {
                  backgroundColor: selectedIds.size > 0 ? colors.tint : colors.icon,
                },
              ]}
              onPress={handleConfirmMultiSelect}
              disabled={selectedIds.size === 0}
            >
              <ThemedText style={styles.confirmButtonText}>
                Select {selectedIds.size} Exercise{selectedIds.size !== 1 ? 's' : ''}
              </ThemedText>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 14,
  },
  filterBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  clearFilters: {
    fontSize: 14,
    fontWeight: '600',
  },
  filtersPanel: {
    padding: 16,
  },
  filterSectionTitle: {
    marginBottom: 12,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  customToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 16,
    borderTopWidth: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  exerciseName: {
    flex: 1,
    fontSize: 16,
  },
  customBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  customBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  exerciseMuscles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  muscleTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  muscleTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  exerciseEquipment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  equipmentText: {
    fontSize: 12,
    opacity: 0.7,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 8,
  },
  bottomBar: {
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  confirmButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
