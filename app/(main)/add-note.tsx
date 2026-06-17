import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import apiClient from '../../src/api';

export default function AddNoteScreen() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [media, setMedia] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const pickImagesVideos = async () => {
        const res = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.All,
            allowsMultipleSelection: true,
            quality: 0.8,
        });
        if (!res.canceled) {
            setMedia(prev => [...prev, ...res.assets]);
        }
    };

    const pickAudio = async () => {
        const res = await DocumentPicker.getDocumentAsync({
            type: 'audio/*',
            copyToCacheDirectory: true,
        });
        if (!res.canceled) {
            setMedia(prev => [...prev, { ...res.assets[0], type: 'audio' }]);
        }
    };

    const removeMedia = (idx: number) => setMedia(prev => prev.filter((_, i) => i !== idx));

    const handleSave = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert('Ошибка', 'Заполните заголовок и содержание');
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title.trim());
            formData.append('content', content.trim());

            media.forEach((file, i) => {
                const isVideo = file.type === 'video' || file.mimeType?.startsWith('video');
                const isAudio = file.type === 'audio' || file.mimeType?.startsWith('audio');
                const fieldName = isVideo ? 'videos[]' : isAudio ? 'audio_files[]' : 'images[]';
                const mimeType = isVideo ? 'video/mp4' : isAudio ? 'audio/mpeg' : 'image/jpeg';

                formData.append(fieldName, {
                    uri: file.uri,
                    name: file.fileName || `file_${i}`,
                    type: mimeType,
                } as any);
            });

            const res = await apiClient.post('/notes', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            router.replace({ pathname: '/(main)/noteid', params: { id: res.data.note_id } });
        } catch (err) {
            Alert.alert('Ошибка', err.response?.data?.message || 'Не удалось создать заметку');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
            <TextInput style={styles.input} placeholder="Заголовок" value={title} onChangeText={setTitle} />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Содержание" value={content} onChangeText={setContent} multiline textAlignVertical="top" />

            <View style={styles.mediaSection}>
                <Text style={styles.sectionTitle}>Медиа</Text>
                <View style={styles.mediaBtns}>
                    <TouchableOpacity style={[styles.btn, styles.btnPhoto]} onPress={pickImagesVideos}>
                        <Text style={styles.btnText}>📷 Фото/Видео</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnAudio]} onPress={pickAudio}>
                        <Text style={styles.btnText}>🎤 Аудио</Text>
                    </TouchableOpacity>
                </View>
                {media.map((file, idx) => (
                    <View key={idx} style={styles.mediaItem}>
                        {file.type === 'image' ? (
                            <Image source={{ uri: file.uri }} style={styles.thumb} />
                        ) : (
                            <Text style={styles.fileName}>{file.fileName || 'Файл'}</Text>
                        )}
                        <TouchableOpacity onPress={() => removeMedia(idx)} style={styles.removeBtn}>
                            <Text style={styles.removeText}>✕</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSave} disabled={loading}>
                <Text style={styles.buttonText}>{loading ? 'Сохранение...' : 'Сохранить'}</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: '#fff' },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 15, fontSize: 16 },
    textArea: { height: 120, textAlignVertical: 'top' },
    mediaSection: { marginBottom: 20 },
    sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
    mediaBtns: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    btn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
    btnPhoto: { backgroundColor: '#e3f2fd' },
    btnAudio: { backgroundColor: '#f3e5f5' },
    btnText: { fontWeight: '600' },
    mediaItem: { flexDirection: 'row', alignItems: 'center', padding: 8, backgroundColor: '#f8f9fa', borderRadius: 8, marginBottom: 8 },
    thumb: { width: 50, height: 50, borderRadius: 6, marginRight: 10 },
    fileName: { flex: 1, fontSize: 14 },
    removeBtn: { padding: 6 },
    removeText: { color: '#d32f2f', fontWeight: 'bold', fontSize: 18 },
    button: { backgroundColor: '#1e3c72', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 30 },
    buttonText: { color: 'white', fontWeight: '600', fontSize: 16 },
});