import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import apiClient from '../api';

export default function AddNoteScreen({ navigation }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert('Ошибка', 'Заполните заголовок и содержание');
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('content', content);
            // для загрузки файлов можно добавить в formData
            const res = await apiClient.post('/notes', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigation.navigate('Note', { id: res.data.note_id });
        } catch (err) {
            Alert.alert('Ошибка', err.response?.data?.message || 'Не удалось создать');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ padding: 15 }}>
            <TextInput placeholder="Заголовок" value={title} onChangeText={setTitle} style={styles.input} />
            <TextInput
                placeholder="Содержание"
                value={content}
                onChangeText={setContent}
                multiline
                style={[styles.input, { height: 100 }]}
            />
            <TouchableOpacity onPress={handleSave} disabled={loading}>
                <Text style={styles.button}>Сохранить</Text>
            </TouchableOpacity>
        </View>
    );
}