import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useStudy } from '../../src/contexts/StudyContext';
import { TaskForm } from '../../src/components/TaskForm';
import { StudyTaskInput } from '../../src/types/models';
import { colors } from '../../src/theme/colors';

export default function NewTaskScreen() {
  const { createTask, isMutating, error, clearError } = useStudy();
  const router = useRouter();

  const handleCreate = async (data: StudyTaskInput) => {
    clearError();
    const ok = await createTask(data);
    if (ok) {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TaskForm
        submitLabel="Salvar Atividade"
        isSubmitting={isMutating}
        error={error}
        onSubmit={handleCreate}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
