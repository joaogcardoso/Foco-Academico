import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  StudyTask,
  StudyTaskInput,
  TaskCategory,
  TaskPriority,
} from '../types/models';
import { getOffsetDateString } from '../utils/dateUtils';
import { colors } from '../theme/colors';

const CATEGORIES: TaskCategory[] = ['Prova', 'Trabalho', 'Lista', 'Leitura'];
const PRIORITIES: TaskPriority[] = ['Alta', 'Média', 'Baixa'];

interface TaskFormProps {
  initialTask?: StudyTask;
  submitLabel: string;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (data: StudyTaskInput) => Promise<void>;
}

export function TaskForm({
  initialTask,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [subject, setSubject] = useState(initialTask?.subject ?? '');
  const [category, setCategory] = useState<TaskCategory>(
    initialTask?.category ?? 'Trabalho'
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? 'Alta'
  );
  const [dueDate, setDueDate] = useState(
    initialTask?.dueDate ?? getOffsetDateString(3)
  );
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(initialTask?.estimatedMinutes ?? 60)
  );
  const [notes, setNotes] = useState(initialTask?.notes ?? '');
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>(
    initialTask?.attachmentUri
  );

  const handlePickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à galeria para anexar imagens de resumos ou exercícios.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets[0]) {
      setAttachmentUri(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita o uso da câmera para fotografar o quadro ou anotações.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets[0]) {
      setAttachmentUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    await onSubmit({
      title,
      subject,
      category,
      priority,
      dueDate,
      estimatedMinutes: Number(estimatedMinutes),
      notes,
      attachmentUri,
    });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Text style={styles.label}>Título da Atividade *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Entregar relatório de laboratório"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Disciplina *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Engenharia de Software, Cálculo II"
        placeholderTextColor={colors.textMuted}
        value={subject}
        onChangeText={setSubject}
      />

      <Text style={styles.label}>Tipo de Atividade</Text>
      <View style={styles.chipsRow}>
        {CATEGORIES.map((item) => {
          const active = category === item;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setCategory(item)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Prioridade</Text>
      <View style={styles.chipsRow}>
        {PRIORITIES.map((item) => {
          const active = priority === item;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setPriority(item)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.twoCols}>
        <View style={styles.col}>
          <Text style={styles.label}>Prazo (AAAA-MM-DD) *</Text>
          <TextInput
            style={styles.input}
            placeholder="2026-12-20"
            placeholderTextColor={colors.textMuted}
            value={dueDate}
            onChangeText={setDueDate}
          />
        </View>

        <View style={styles.col}>
          <Text style={styles.label}>Tempo Estimado (min)</Text>
          <TextInput
            style={styles.input}
            placeholder="60"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            value={estimatedMinutes}
            onChangeText={setEstimatedMinutes}
          />
        </View>
      </View>

      <Text style={styles.label}>Anexo de Material (Câmera ou Galeria)</Text>
      <View style={styles.photoSection}>
        {attachmentUri ? (
          <Image
            source={{ uri: attachmentUri }}
            style={styles.previewImage}
            contentFit="cover"
          />
        ) : (
          <View style={styles.previewPlaceholder}>
            <Ionicons name="document-attach-outline" size={28} color={colors.textSecondary} />
            <Text style={styles.previewPlaceholderText}>
              Fotografe o quadro, resumo ou enunciado
            </Text>
          </View>
        )}

        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
            <Ionicons name="camera-outline" size={18} color={colors.primaryDark} />
            <Text style={styles.photoBtnText}>Câmera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={handlePickFromGallery}>
            <Ionicons name="images-outline" size={18} color={colors.primaryDark} />
            <Text style={styles.photoBtnText}>Galeria</Text>
          </TouchableOpacity>
          {attachmentUri && (
            <TouchableOpacity
              style={[styles.photoBtn, styles.removePhotoBtn]}
              onPress={() => setAttachmentUri(undefined)}
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={[styles.photoBtnText, { color: colors.danger }]}>Remover</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={styles.label}>Anotações / Tópicos de Estudo</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Capítulos, links, critérios da avaliação..."
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={3}
        value={notes}
        onChangeText={setNotes}
      />

      <TouchableOpacity
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        onPress={handleSave}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitBtnText}>{submitLabel}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 36,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
    marginTop: 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 6,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.textPrimary,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  twoCols: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  photoSection: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewImage: {
    width: '100%',
    height: 165,
    borderRadius: 10,
    marginBottom: 10,
  },
  previewPlaceholder: {
    height: 105,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    paddingHorizontal: 12,
  },
  previewPlaceholderText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  removePhotoBtn: {
    backgroundColor: colors.dangerLight,
  },
  photoBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
