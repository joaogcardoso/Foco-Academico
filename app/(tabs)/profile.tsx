import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { useStudy } from '../../src/contexts/StudyContext';
import { colors } from '../../src/theme/colors';

export default function ProfileScreen() {
  const { session, logout, isSubmitting } = useAuth();
  const { tasks } = useStudy();

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleLogout = () => {
    Alert.alert(
      'Encerrar sessão',
      'Deseja sair da sua conta estudantil? Você precisará entrar novamente para ver suas tarefas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="school" size={32} color={colors.primary} />
          </View>
          <Text style={styles.name}>{session?.user.name ?? 'Estudante'}</Text>
          <Text style={styles.course}>{session?.user.course ?? 'Curso Superior'}</Text>
          <Text style={styles.email}>{session?.user.email ?? ''}</Text>

          <View style={styles.statBadge}>
            <Ionicons name="checkmark-circle" size={15} color={colors.primaryDark} />
            <Text style={styles.statBadgeText}>
              {completedCount} de {tasks.length} tarefas concluídas
            </Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Sessão Persistente e Individual</Text>
          <Text style={styles.infoText}>
            Sua sessão permanece ativa ao fechar e reabrir o aplicativo no smartphone, e
            suas atividades ficam armazenadas separadamente para a sua conta.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          disabled={isSubmitting}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Encerrar Sessão (Logout)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: 18,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  course: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  email: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 14,
  },
  statBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  infoBox: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 24,
  },
  logoutText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '700',
  },
});
