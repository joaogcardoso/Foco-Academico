import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useStudy } from '../../src/contexts/StudyContext';
import { TaskForm } from '../../src/components/TaskForm';
import { StudyTaskInput } from '../../src/types/models';
import { formatBrDate, getDeadlineInfo } from '../../src/utils/dateUtils';
import { colors } from '../../src/theme/colors';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    getTaskById,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    isMutating,
    error,
    clearError,
  } = useStudy();

  const [isEditing, setIsEditing] = useState(false);

  const task = id ? getTaskById(id) : undefined;

  if (!task) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Atividade não encontrada.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const deadline = getDeadlineInfo(task.dueDate, task.completed);

  const handleUpdate = async (data: StudyTaskInput) => {
    clearError();
    const ok = await updateTask(task.id, data);
    if (ok) {
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir atividade',
      `Deseja remover "${task.title}" da sua lista de estudos?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const ok = await deleteTask(task.id);
            if (ok) {
              router.back();
            }
          },
        },
      ]
    );
  };

  if (isEditing) {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TaskForm
          initialTask={task}
          submitLabel="Salvar Alterações"
          isSubmitting={isMutating}
          error={error}
          onSubmit={handleUpdate}
        />
      </KeyboardAvoidingView>
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      {task.attachmentUri ? (
        <Image
          source={{ uri: task.attachmentUri }}
          style={styles.heroImage}
          contentFit="cover"
        />
      ) : null}

      <View style={styles.card}>
        <View style={styles.badgesRow}>
          <View style={styles.subjectChip}>
            <Text style={styles.subjectText}>{task.subject}</Text>
          </View>
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText}>{task.category}</Text>
          </View>
          <View
            style={[
              styles.statusPill,
              task.completed
                ? styles.pillDone
                : deadline.isOverdue
                ? styles.pillOverdue
                : styles.pillNormal,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                task.completed
                  ? styles.textDone
                  : deadline.isOverdue
                  ? styles.textOverdue
                  : styles.textNormal,
              ]}
            >
              {deadline.label}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{task.title}</Text>

        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Ionicons name="calendar" size={18} color={colors.primary} />
            <Text style={styles.infoLabel}>
              Prazo: {formatBrDate(task.dueDate)} ({task.dueDate})
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="flag" size={18} color={colors.warning} />
            <Text style={styles.infoLabel}>Prioridade: {task.priority}</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="time" size={18} color={colors.accent} />
            <Text style={styles.infoLabel}>
              Tempo estimado: {task.estimatedMinutes} minutos
            </Text>
          </View>
        </View>

        {task.notes ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesTitle}>Anotações de Estudo</Text>
            <Text style={styles.notesText}>{task.notes}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[
            styles.toggleMainBtn,
            task.completed && styles.reopenMainBtn,
          ]}
          onPress={() => toggleTaskCompleted(task.id)}
        >
          <Ionicons
            name={task.completed ? 'refresh' : 'checkmark-circle'}
            size={19}
            color="#FFFFFF"
          />
          <Text style={styles.toggleMainBtnText}>
            {task.completed ? 'Reabrir Atividade' : 'Marcar como Concluída'}
          </Text>
        </TouchableOpacity>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => setIsEditing(true)}
          >
            <Ionicons name="create-outline" size={18} color={colors.primaryDark} />
            <Text style={styles.editBtnText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            disabled={isMutating}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={styles.deleteBtnText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 32,
  },
  heroImage: {
    width: '100%',
    height: 220,
  },
  card: {
    backgroundColor: colors.surface,
    margin: 16,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  subjectChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  categoryChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  statusPill: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillDone: {
    backgroundColor: colors.successLight,
  },
  pillOverdue: {
    backgroundColor: colors.dangerLight,
  },
  pillNormal: {
    backgroundColor: colors.accentLight,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textDone: {
    color: colors.success,
  },
  textOverdue: {
    color: colors.danger,
  },
  textNormal: {
    color: colors.accent,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 27,
  },
  infoGrid: {
    marginTop: 16,
    gap: 10,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },
  notesBox: {
    backgroundColor: colors.surfaceMuted,
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  notesTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 19,
  },
  toggleMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
  },
  reopenMainBtn: {
    backgroundColor: colors.textSecondary,
  },
  toggleMainBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingVertical: 12,
    borderRadius: 12,
  },
  editBtnText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '700',
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.dangerLight,
    paddingVertical: 12,
    borderRadius: 12,
  },
  deleteBtnText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  backBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
