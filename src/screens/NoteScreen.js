import React, { useState, useEffect } from 'react';
import { ScrollView, Text, Image, StyleSheet, View } from 'react-native';
import apiClient from '../api';
import { FLASK_STATIC_URL } from '../config';

export default function NoteScreen({ route }) {
    const { id } = route.params;
    const [note, setNote] = useState(null);

    useEffect(() => {
        const fetch = async () => {
            const res = await apiClient.get(`/notes/${id}`);
            setNote(res.data);
        };
        fetch();
    }, [id]);

    if (!note) return <Text>Загрузка...</Text>;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>{note.title}</Text>
            {note.images?.length > 0 && (
                <Image
                    source={{ uri: `${FLASK_STATIC_URL}${note.images[0].filepath}` }}
                    style={styles.mainImage}
                    resizeMode="contain"
                />
            )}
            <Text style={styles.content}>{note.content}</Text>
            {/* Здесь можно добавить галерею изображений, видео, аудио */}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
    mainImage: { width: '100%', height: 200, marginBottom: 10 },
    content: { fontSize: 16, lineHeight: 24 }
});