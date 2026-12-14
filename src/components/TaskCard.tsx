import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StudyTask } from '../types/models';
import { colors } from '../theme/colors';
import { formatBrDate, getDeadlineInfo } from '../utils/dateUtils';

interface TaskCardProps {
  task: StudyTask;
  onPress: () => void;
  onTogglePress: () => void;
}

export function TaskCard({ task, onPress, onTogglePress }: TaskCardProps) {
  const deadline = getDeadlineInfo(task.dueDate, task.completed);

  return (
    <TouchableOpacity
      style={[styles.card, task.completed && styles.cardCompleted]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.topRow}>
        <TouchableOpacity
          style={[styles.checkbox, task.completed && styles.checkboxChecked]}
          onPress={onTogglePress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {task.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.badgesRow}>
            <View style={styles.subjectChip}>
              <Text style={styles.subjectText} numberOfLines={1}>
                {task.subject}
              </Text>
            </View>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryText}>{task.category}</Text>
            </View>
            {task.attachmentUri ? (
              <Ionicons name="attach" size={16} color={colors.primary} />
            ) : null}
          </View>

          <Text
            style={[styles.title, task.completed && styles.titleCompleted]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.metaText}>{formatBrDate(task.dueDate)}</Text>
            </View>

            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.metaText}>{task.estimatedMinutes} min</Text>
            </View>

            <View
              style={[
                styles.deadlineBadge,
                task.completed
                  ? styles.badgeDone
                  : deadline.isOverdue
                  ? styles.badgeOverdue
                  : deadline.isUrgent
                  ? styles.badgeUrgent
                  : styles.badgeNormal,
              ]}
            >
              <Text
                style={[
                  styles.deadlineText,
                  task.completed
                    ? styles.textDone
                    : deadline.isOverdue
                    ? styles.textOverdue
                    : deadline.isUrgent
                    ? styles.textUrgent
                    : styles.textNormal,
                ]}
              >
                {deadline.label}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardCompleted: {
    opacity: 0.78,
    backgroundColor: '#FAFBFD',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  content: {
    flex: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  subjectChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    maxWidth: '65%',
  },
  subjectText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  categoryChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  deadlineBadge: {
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeDone: {
    backgroundColor: colors.successLight,
  },
  badgeOverdue: {
    backgroundColor: colors.dangerLight,
  },
  badgeUrgent: {
    backgroundColor: colors.warningLight,
  },
  badgeNormal: {
    backgroundColor: colors.accentLight,
  },
  deadlineText: {
    fontSize: 11,
    fontWeight: '700',
  },
  textDone: {
    color: colors.success,
  },
  textOverdue: {
    color: colors.danger,
  },
  textUrgent: {
    color: colors.warning,
  },
  textNormal: {
    color: colors.accent,
  },
});
