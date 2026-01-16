import React, { useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, useColorScheme, View } from 'react-native';
import { X } from 'lucide-react-native';

import { Colors } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';
import { RPE } from '@/types';

interface WorkoutNumpadProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (value: string, rpe?: RPE) => void;
  initialValue?: string;
  type: 'weight' | 'reps';
  title: string;
}

export function WorkoutNumpad({
  visible,
  onClose,
  onSubmit,
  initialValue = '',
  type,
  title,
}: WorkoutNumpadProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [value, setValue] = useState(initialValue);
  const [selectedRpe, setSelectedRpe] = useState<RPE>(7);

  const handlePress = (digit: string) => {
    if (digit === '.' && value.includes('.')) return;
    if (digit === '.' && type === 'reps') return; // No decimals for reps
    setValue(value + digit);
  };

  const handleDelete = () => {
    setValue(value.slice(0, -1));
  };

  const handleClear = () => {
    setValue('');
  };

  const handleSubmit = () => {
    if (value) {
      onSubmit(value, type === 'reps' ? selectedRpe : undefined);
      setValue('');
      setSelectedRpe(7);
      onClose();
    }
  };

  const handleClose = () => {
    setValue('');
    setSelectedRpe(7);
    onClose();
  };

  React.useEffect(() => {
    if (visible && initialValue) {
      setValue(initialValue);
    }
  }, [visible, initialValue]);

  const rpeValues: RPE[] = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText type="title" style={styles.title}>
              {title}
            </ThemedText>
            <TouchableOpacity onPress={handleClose}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Display */}
          <View style={[styles.display, { backgroundColor: colors.cardBackground }]}>
            <ThemedText style={styles.displayText}>
              {value || '0'}
            </ThemedText>
          </View>

          {/* RPE Selection (only for reps) */}
          {type === 'reps' && (
            <View style={styles.rpeSection}>
              <ThemedText type="defaultSemiBold" style={styles.rpeLabel}>
                RPE
              </ThemedText>
              <View style={styles.rpeRow}>
                {rpeValues.map((rpe) => (
                  <TouchableOpacity
                    key={rpe}
                    style={[
                      styles.rpeButton,
                      {
                        backgroundColor:
                          selectedRpe === rpe ? colors.tint : colors.cardBackground,
                      },
                    ]}
                    onPress={() => setSelectedRpe(rpe)}
                  >
                    <ThemedText
                      style={[
                        styles.rpeButtonText,
                        { color: selectedRpe === rpe ? '#fff' : colors.text },
                      ]}
                    >
                      {String(rpe)}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Numpad */}
          <View style={styles.numpad}>
            {/* Row 1 */}
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('7')}
              >
                <ThemedText style={styles.buttonText}>7</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('8')}
              >
                <ThemedText style={styles.buttonText}>8</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('9')}
              >
                <ThemedText style={styles.buttonText}>9</ThemedText>
              </TouchableOpacity>
            </View>

            {/* Row 2 */}
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('4')}
              >
                <ThemedText style={styles.buttonText}>4</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('5')}
              >
                <ThemedText style={styles.buttonText}>5</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('6')}
              >
                <ThemedText style={styles.buttonText}>6</ThemedText>
              </TouchableOpacity>
            </View>

            {/* Row 3 */}
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('1')}
              >
                <ThemedText style={styles.buttonText}>1</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('2')}
              >
                <ThemedText style={styles.buttonText}>2</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('3')}
              >
                <ThemedText style={styles.buttonText}>3</ThemedText>
              </TouchableOpacity>
            </View>

            {/* Row 4 */}
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={handleClear}
              >
                <ThemedText style={[styles.buttonText, { color: colors.tint }]}>
                  C
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.cardBackground }]}
                onPress={() => handlePress('0')}
              >
                <ThemedText style={styles.buttonText}>0</ThemedText>
              </TouchableOpacity>
              {type === 'weight' ? (
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.cardBackground }]}
                  onPress={() => handlePress('.')}
                >
                  <ThemedText style={styles.buttonText}>.</ThemedText>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.cardBackground }]}
                  onPress={handleDelete}
                >
                  <ThemedText style={[styles.buttonText, { color: colors.tint }]}>
                    ⌫
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.tint }]}
              onPress={handleSubmit}
            >
              <ThemedText style={styles.actionButtonText}>Done</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
  },
  display: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  displayText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  rpeSection: {
    marginBottom: 16,
  },
  rpeLabel: {
    marginBottom: 8,
  },
  rpeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  rpeButton: {
    width: '10.5%',
    aspectRatio: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  rpeButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  numpad: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    width: '31%',
    aspectRatio: 1.5,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 24,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
