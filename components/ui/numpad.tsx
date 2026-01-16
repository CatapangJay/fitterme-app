/**
 * Custom NumPad Component
 * Modal numpad for entering weight and reps values
 */

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';

interface NumPadProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (value: string) => void;
  initialValue?: string;
  title: string;
  allowDecimal?: boolean;
}

export function NumPad({
  visible,
  onClose,
  onSubmit,
  initialValue = '',
  title,
  allowDecimal = false,
}: NumPadProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [value, setValue] = useState(initialValue);

  const handlePress = (key: string) => {
    if (key === 'delete') {
      setValue((prev) => prev.slice(0, -1));
    } else if (key === '.') {
      if (allowDecimal && !value.includes('.')) {
        setValue((prev) => prev + key);
      }
    } else {
      setValue((prev) => prev + key);
    }
  };

  const handleSubmit = () => {
    if (value) {
      onSubmit(value);
      setValue('');
    }
    onClose();
  };

  const handleCancel = () => {
    setValue('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable style={styles.backdrop} onPress={handleCancel}>
        <Pressable style={[styles.container, { backgroundColor: colors.background }]} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText type="subtitle">{title}</ThemedText>
          </View>

          {/* Display */}
          <View style={[styles.display, { backgroundColor: colors.cardBackground }]}>
            <ThemedText type="title" style={styles.displayText}>
              {value || '0'}
            </ThemedText>
          </View>

          {/* NumPad Grid */}
          <View style={styles.grid}>
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              [allowDecimal ? '.' : '', '0', 'delete'],
            ].map((row, rowIndex) => (
              <View key={rowIndex} style={styles.row}>
                {row.map((key) => {
                  if (!key) return <View key="empty" style={styles.button} />;
                  
                  const isDelete = key === 'delete';
                  const isDecimal = key === '.';
                  
                  return (
                    <Pressable
                      key={key}
                      style={[
                        styles.button,
                        { backgroundColor: isDelete ? colors.tint + '15' : colors.cardBackground },
                      ]}
                      onPress={() => handlePress(key)}
                    >
                      <ThemedText
                        type="defaultSemiBold"
                        style={[
                          styles.buttonText,
                          { color: isDelete ? colors.tint : colors.text },
                        ]}
                      >
                        {isDelete ? '←' : key}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Pressable
              style={[styles.actionButton, { backgroundColor: colors.cardBackground }]}
              onPress={handleCancel}
            >
              <ThemedText type="defaultSemiBold" style={{ color: colors.tabIconDefault }}>
                Cancel
              </ThemedText>
            </Pressable>
            <Pressable
              style={[styles.actionButton, { backgroundColor: colors.tint }]}
              onPress={handleSubmit}
            >
              <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
                Done
              </ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  display: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  displayText: {
    fontSize: 48,
  },
  grid: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  button: {
    flex: 1,
    aspectRatio: 1.5,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
});
