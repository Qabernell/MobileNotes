import React, { useState, useCallback } from 'react';
import {
    View, Text, ScrollView, Image, StyleSheet, ActivityIndicator,
    TouchableOpacity, Alert, Modal, StatusBar
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Video, Audio } from 'expo-av';
import apiClient from '../../src/api';
import { useAuth } from '../../src/contexts/AuthContext';
import { FLASK_STATIC_URL } from '../../src/config';

function AudioPlayer({ uri }: { uri: string }) {
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [playing, setPlaying] = useState(false);

    const togglePlay = async () => {
        try {
            if (sound) {
                playing ? await sound.pauseAsync() : await sound.playAsync();
                setPlaying(!playing);
            } else {
                const { sound: newSound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
                setSound(newSound);
                setPlaying(true);
                newSound.setOnPlaybackStatusUpdate(status => {
                    if (status.isLoaded && status.didJustFinish) {
                        setPlaying(false);
                        sound?.unloadAsync();
                        setSound(null);
                    }
                });
            }
        } catch {
            Alert.alert('Ошибка', 'Не удалось воспроизвести аудио');
        }
    };

    return (
        <View style={styles.audioTrack}>
            <TouchableOpacity onPress={togglePlay} style={styles.playBtn}>
                <Text style={styles.playText}>{playing ? '⏸' : '▶️'}</Text>
            </TouchableOpacity>
            <Text style={styles.audioName} numberOfLines={1}>🎵 Аудиозапись</Text>
        </View>
    );
}

export default function NoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { currentUser } = useAuth();
    const [note, setNote] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [viewerVisible, setViewerVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    useFocusEffect(useCallback(() => {
        let isMounted = true;
        const fetchNote = async () => {
            setLoading(true);
            try {
                const res = await apiClient.get(`/notes/${id}`);
                if (isMounted) setNote(res.data);
            } catch {
                Alert.alert('Ошибка', 'Не удалось загрузить заметку');
                router.back();
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        if (id) fetchNote();
        return () => { isMounted = false; };
    }, [id]));

    if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color="#1e3c72" /></View>;
    if (!note) return null;

    const isOwner = note.user_id === currentUser?.id;
    const canEdit = isOwner || note.can_edit_shared;
    const fullUrl = (path: string) => path.startsWith('http') ? path : `${FLASK_STATIC_URL}${path}`;
    const imageUrls = note.images?.map((img: any) => ({ url: fullUrl(img.url || img.filepath) })) || [];

    const openViewer = (index: number) => {
        setSelectedImageIndex(index);
        setViewerVisible(true);
    };

    return (
        <View style={{ flex: 1 }}>
            <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>{note.title}</Text>
                    <View style={styles.headerActions}>
                        {canEdit && (
                            <TouchableOpacity style={styles.editBtn} onPress={() => router.push({ pathname: '/(main)/edit-note', params: { id } })}>
                                <Text style={styles.editText}>✎</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity style={styles.shareBtn} onPress={() => router.push({ pathname: '/(main)/share-note', params: { id: note.id } })}>
                            <Text style={styles.shareText}>🔗</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {note.images?.map((img: any, idx: number) => (
                    <TouchableOpacity key={img.id || idx} onPress={() => openViewer(idx)} activeOpacity={0.8}>
                        <Image source={{ uri: fullUrl(img.url || img.filepath) }} style={styles.mediaItem} resizeMode="contain" />
                    </TouchableOpacity>
                ))}

                {note.videos?.map((vid: any) => (
                    <Video key={vid.id} source={{ uri: fullUrl(vid.url || vid.filepath) }} style={styles.mediaItem} useNativeControls resizeMode="contain" />
                ))}

                {note.audios?.map((aud: any) => (
                    <AudioPlayer key={aud.id} uri={fullUrl(aud.url || aud.filepath)} />
                ))}

                <Text style={styles.content}>{note.content}</Text>
                <Text style={styles.date}>📅 {new Date(note.created_at).toLocaleDateString('ru-RU')}</Text>
            </ScrollView>

            <Modal visible={viewerVisible} transparent animationType="fade">
                <StatusBar barStyle="light-content" backgroundColor="black" />
                <ImageViewer
                    imageUrls={imageUrls}
                    index={selectedImageIndex}
                    enableSwipeDown
                    onSwipeDown={() => setViewerVisible(false)}
                    onClick={() => setViewerVisible(false)}
                    backgroundColor="black"
                    renderHeader={() => (
                        <View style={styles.viewerHeader}>
                            <TouchableOpacity style={styles.closeBtn} onPress={() => setViewerVisible(false)}>
                                <Text style={styles.closeBtnText}>✕ Закрыть</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                />
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, padding: 15, backgroundColor: '#fff' },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    title: { fontSize: 22, fontWeight: 'bold', flex: 1, paddingRight: 10 },
    headerActions: { flexDirection: 'row', gap: 8 },
    editBtn: { padding: 8, backgroundColor: '#e9ecef', borderRadius: 8 },
    editText: { fontSize: 20, color: '#1e3c72' },
    shareBtn: { padding: 8, backgroundColor: '#e3f2fd', borderRadius: 8 },
    shareText: { fontSize: 20 },
    mediaItem: { width: '100%', height: 200, marginBottom: 10, borderRadius: 10, overflow: 'hidden', backgroundColor: '#f0f0f0' },
    audioTrack: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#f0f2f5', borderRadius: 10, marginBottom: 10 },
    playBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1e3c72', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    playText: { color: '#fff', fontSize: 18 },
    audioName: { flex: 1, fontSize: 15, color: '#333' },
    content: { fontSize: 16, lineHeight: 24, marginBottom: 20 },
    date: { color: '#888', fontSize: 13, textAlign: 'center' },
    viewerHeader: { position: 'absolute', top: 40, left: 0, right: 0, alignItems: 'center', zIndex: 10 },
    closeBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
    closeBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});