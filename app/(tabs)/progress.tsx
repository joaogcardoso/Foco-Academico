import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStudy } from '../../src/contexts/StudyContext';
import { getDeadlineInfo } from '../../src/utils/dateUtils';
import { colors } from '../../src/theme/colors';

export default function ProgressScreen() {
  const { tasks } = useStudy();

  const metrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const completedMinutes = tasks
      .filter((t) => t.completed)
      .reduce((acc, item) => acc + item.estimatedMinutes, 0);

    const pendingMinutes = tasks
      .filter((t) => !t.completed)
      .reduce((acc, item) => acc + item.estimatedMinutes, 0);

    const urgentCount = tasks.filter(
      (t) => !t.completed && getDeadlineInfo(t.dueDate, false).isUrgent
    ).length;

    const bySubjectMap = new Map<string, { total: number; done: number }>();
    for (const task of tasks) {
      const entry = bySubjectMap.get(task.subject) ?? { total: 0, done: 0 };
      entry.total += 1;
      if (task.completed) entry.done += 1;
      bySubjectMap.set(task.subject, entry);
    }

    const bySubject = Array.from(bySubjectMap.entries()).map(([subject, data]) => ({
      subject,
      total: data.total,
      done: data.done,
      pct: Math.round((data.done / data.total) * 100),
    }));

    return {
      total,
      completed,
      percentage,
      completedMinutes,
      pendingMinutes,
      urgentCount,
      bySubject,
    };
  }, [tasks]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroLabel}>Progresso Geral do Semestre</Text>
              <Text style={styles.heroPercent}>{metrics.percentage}%</Text>
            </View>
            <View style={styles.trophyCircle}>
              <Ionicons name="trophy" size={28} color={colors.primary} />
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(100, metrics.percentage)}%` },
              ]}
            />
          </View>

          <Text style={styles.heroSub}>
            {metrics.completed} de {metrics.total} atividades concluídas
          </Text>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Ionicons name="checkmark-done-circle" size={22} color={colors.accent} />
            <Text style={styles.kpiValue}>
              {(metrics.completedMinutes / 60).toFixed(1)}h
            </Text>
            <Text style={styles.kpiLabel}>Estudadas</Text>
          </View>

          <View style={styles.kpiCard}>
            <Ionicons name="hourglass" size={22} color={colors.primary} />
            <Text style={styles.kpiValue}>
              {(metrics.pendingMinutes / 60).toFixed(1)}h
            </Text>
            <Text style={styles.kpiLabel}>Planejadas</Text>
          </View>

          <View style={styles.kpiCard}>
            <Ionicons name="flame" size={22} color={colors.warning} />
            <Text style={styles.kpiValue}>{metrics.urgentCount}</Text>
            <Text style={styles.kpiLabel}>Prazos próximos</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Desempenho por Disciplina</Text>

        {metrics.bySubject.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Cadastre tarefas para visualizar estatísticas por disciplina.
            </Text>
          </View>
        ) : (
          metrics.bySubject.map((item) => (
            <View key={item.subject} style={styles.subjectCard}>
              <View style={styles.subjectHeader}>
                <Text style={styles.subjectName}>{item.subject}</Text>
                <Text style={styles.subjectStats}>
                  {item.done}/{item.total} ({item.pct}%)
                </Text>
              </View>
              <View style={styles.subjectTrack}>
                <View style={[styles.subjectFill, { width: `${item.pct}%` }]} />
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 20,
    padding: 20,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: 13,
    color: '#C7D2FE',
    fontWeight: '600',
  },
  heroPercent: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  trophyCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginTop: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#5EEAD4',
    borderRadius: 999,
  },
  heroSub: {
    fontSize: 13,
    color: '#E0E7FF',
    marginTop: 10,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 6,
  },
  kpiLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.primaryDark,
    marginTop: 22,
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  subjectCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  subjectStats: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  subjectTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  subjectFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 999,
  },
});
