import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { StudyTask, StudyTaskInput } from '../types/models';
import { loadTasks, saveTasks } from '../services/storageService';
import { isValidDateInput } from '../utils/dateUtils';
import { useAuth } from './AuthContext';

interface StudyContextValue {
  tasks: StudyTask[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  clearError: () => void;
  refreshTasks: () => Promise<void>;
  getTaskById: (id: string) => StudyTask | undefined;
  createTask: (input: StudyTaskInput) => Promise<boolean>;
  updateTask: (id: string, input: StudyTaskInput) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  toggleTaskCompleted: (id: string) => Promise<void>;
}

const StudyContext = createContext<StudyContextValue | undefined>(undefined);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshTasks = useCallback(async () => {
    if (!userId) {
      setTasks([]);
      setIsLoading(false);
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const data = await loadTasks(userId);
      setTasks(data);
    } catch {
      setError('Não foi possível carregar suas tarefas acadêmicas.');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshTasks();
  }, [refreshTasks]);

  const clearError = useCallback(() => setError(null), []);

  const getTaskById = useCallback(
    (id: string) => tasks.find((t) => t.id === id),
    [tasks]
  );

  const createTask = useCallback(
    async (input: StudyTaskInput): Promise<boolean> => {
      if (!userId) return false;
      setError(null);
      if (!input.title.trim() || !input.subject.trim()) {
        setError('Preencha o título da atividade e a disciplina.');
        return false;
      }

      if (!isValidDateInput(input.dueDate)) {
        setError('Informe um prazo válido no formato AAAA-MM-DD (ex.: 2026-12-18).');
        return false;
      }

      setIsMutating(true);
      try {
        const newTask: StudyTask = {
          id: `task_${Date.now()}`,
          title: input.title.trim(),
          subject: input.subject.trim(),
          category: input.category,
          priority: input.priority,
          dueDate: input.dueDate.trim(),
          estimatedMinutes: Math.max(10, Number(input.estimatedMinutes) || 60),
          completed: false,
          notes: input.notes.trim(),
          attachmentUri: input.attachmentUri,
          createdAt: new Date().toISOString(),
        };

        const updated = [newTask, ...tasks];
        await saveTasks(userId, updated);
        setTasks(updated);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return true;
      } catch {
        setError('Erro ao criar a tarefa acadêmica.');
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, userId]
  );

  const updateTask = useCallback(
    async (id: string, input: StudyTaskInput): Promise<boolean> => {
      if (!userId) return false;
      setError(null);
      if (!input.title.trim() || !input.subject.trim()) {
        setError('Preencha o título da atividade e a disciplina.');
        return false;
      }

      if (!isValidDateInput(input.dueDate)) {
        setError('Informe um prazo válido no formato AAAA-MM-DD (ex.: 2026-12-18).');
        return false;
      }

      setIsMutating(true);
      try {
        const updated = tasks.map((item) =>
          item.id === id
            ? {
                ...item,
                title: input.title.trim(),
                subject: input.subject.trim(),
                category: input.category,
                priority: input.priority,
                dueDate: input.dueDate.trim(),
                estimatedMinutes: Math.max(10, Number(input.estimatedMinutes) || 60),
                notes: input.notes.trim(),
                attachmentUri: input.attachmentUri,
              }
            : item
        );
        await saveTasks(userId, updated);
        setTasks(updated);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return true;
      } catch {
        setError('Erro ao atualizar a tarefa.');
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, userId]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<boolean> => {
      if (!userId) return false;
      setError(null);
      setIsMutating(true);
      try {
        const updated = tasks.filter((item) => item.id !== id);
        await saveTasks(userId, updated);
        setTasks(updated);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return true;
      } catch {
        setError('Erro ao excluir a tarefa.');
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, userId]
  );

  const toggleTaskCompleted = useCallback(
    async (id: string) => {
      if (!userId) return;
      setError(null);
      setIsMutating(true);
      try {
        const updated = tasks.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        );
        await saveTasks(userId, updated);
        setTasks(updated);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        setError('Não foi possível atualizar o status da tarefa.');
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, userId]
  );

  return (
    <StudyContext.Provider
      value={{
        tasks,
        isLoading,
        isMutating,
        error,
        clearError,
        refreshTasks,
        getTaskById,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskCompleted,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudy deve ser usado dentro de um StudyProvider');
  }
  return ctx;
}
