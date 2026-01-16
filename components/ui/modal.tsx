/**
 * Modal Component
 * Bottom sheet modal for actions and content
 */

import React from 'react';
import {
    Modal as RNModal,
    ScrollView,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, ComponentSpacing, Spacing } from '../../constants/spacing';
import { TextStyles } from '../../constants/typography';
import { useColorScheme } from '../../hooks/use-color-scheme';

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
  closeOnBackdropPress?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  titleStyle?: TextStyle;
}

export function Modal({
  visible,
  onClose,
  title,
  children,
  footer,
  scrollable = true,
  closeOnBackdropPress = true,
  style,
  contentStyle,
  headerStyle,
  titleStyle,
}: ModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleBackdropPress = () => {
    if (closeOnBackdropPress) {
      onClose();
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.container,
                {
                  backgroundColor: colors.surface,
                },
                style,
              ]}
            >
              {/* Handle bar */}
              <View style={styles.handleBar}>
                <View
                  style={[
                    styles.handle,
                    {
                      backgroundColor: colors.border,
                    },
                  ]}
                />
              </View>

              {/* Header */}
              {title && (
                <View style={[styles.header, headerStyle]}>
                  <Text
                    style={[styles.title, { color: colors.text }, titleStyle]}
                  >
                    {title}
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                  >
                    <Text style={[styles.closeButton, { color: colors.primary }]}>
                      Done
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Content */}
              {scrollable ? (
                <ScrollView
                  style={styles.scrollContent}
                  contentContainerStyle={[styles.content, contentStyle]}
                  showsVerticalScrollIndicator={false}
                >
                  {children}
                </ScrollView>
              ) : (
                <View style={[styles.content, contentStyle]}>{children}</View>
              )}

              {/* Footer */}
              {footer && <View style={styles.footer}>{footer}</View>}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: BorderRadius.modal,
    borderTopRightRadius: BorderRadius.modal,
    maxHeight: '90%',
  },
  handleBar: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: BorderRadius.full,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ComponentSpacing.modalPadding,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    ...TextStyles.h3,
  },
  closeButton: {
    ...TextStyles.bodyMedium,
  },
  scrollContent: {
    flexGrow: 0,
  },
  content: {
    padding: ComponentSpacing.modalPadding,
  },
  footer: {
    padding: ComponentSpacing.modalPadding,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
});
