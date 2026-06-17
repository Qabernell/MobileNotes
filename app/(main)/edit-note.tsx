import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import apiClient from '../../src/api';
import { useAuth } from '../../src/contexts/AuthContext';

export default function EditNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { currentUser } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Загрузка заметки (без изменений)
  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await apiClient.get(`/notes/${id}`);
        const note = res.data;
        const canEdit =
          note.user_id === currentUser?.id || note.can_edit_shared;
        if (!canEdit) {
          Alert.alert('Нет доступа', 'Вы не можете редактировать эту заметку');
          router.back();
          return;
        }
        setTitle(note.title);
        setContent(note.content);
      } catch (err) {
        Alert.alert('Ошибка', 'Не удалось загрузить заметку');
        router.back();
      } finally {
        setInitialLoading(false);
      }
    };
    if (id) fetchNote();
  }, [id]);

  // Сохранение (JSON)
  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Ошибка', 'Заполните заголовок и содержание');
      return;
    }
    setSaving(true);
    try {
      await apiClient.put(`/notes/${id}`, {
        title: title.trim(),
        content: content.trim(),
      });
      // Переход на просмотр сохранённой заметки
      router.replace({ pathname: '/(main)/noteid', params: { id } });
    } catch (err) {
      const message =
        err.response?.data?.message || 'Не удалось сохранить изменения';
      Alert.alert('Ошибка', message);
    } finally {
      setSaving(false);
    }
  };

  // ✅ НОВОЕ: отмена сразу на главный экран
  const handleCancel = () => {
    router.replace('/(main)');
  };

  if (initialLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1e3c72" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Заголовок</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />
      <Text style={styles.label}>Содержание</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={content}
        onChangeText={setContent}
        multiline
        textAlignVertical="top"
      />
      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={saving}>
        <Text style={styles.buttonText}>
          {saving ? 'Сохранение...' : 'Сохранить изменения'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.cancelButtonText}>Отмена</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: 15 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  textArea: { height: 150, textAlignVertical: 'top' },
  button: {
    backgroundColor: '#1e3c72',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 16 },
  cancelButton: {
    padding: 15,
    alignItems: 'center',
  },
  cancelButtonText: { color: '#888', fontSize: 16 },
});