import React, { useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { View, FlatList, TouchableOpacity, Text, StyleSheet, Alert, TextInput, ActivityIndicator } from 'react-native';
import { useFocusEffect, useRouter, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../src/api';
import NoteCard from '../../src/components/NoteCard';
import { useAuth } from '../../src/contexts/AuthContext';

type NoteItem = {
    id: number;
    title: string;
    content: string;
    created_at: string;
    topic_name?: string;
    image_count?: number;
    thumbnail?: string;
    is_shared?: boolean;
    author_username?: string;
    can_edit?: boolean;
};

export default function HomeScreen() {
    const [myNotes, setMyNotes] = useState<NoteItem[]>([]);
    const [sharedNotes, setSharedNotes] = useState<NoteItem[]>([]);
    const [activeTab, setActiveTab] = useState<'my' | 'shared'>('my');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
    const [loading, setLoading] = useState(true);

    const router = useRouter();
    const navigation = useNavigation();
    const { logout } = useAuth();

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity onPress={handleLogout} style={{ marginRight: 15 }}>
                    <Ionicons name="log-out-outline" size={24} color="#1e3c72" />
                </TouchableOpacity>
            ),
        });
    }, [navigation]);

    const handleLogout = () => {
        Alert.alert('Выход', 'Вы уверены?', [
            { text: 'Отмена', style: 'cancel' },
            { text: 'Выйти', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
        ]);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            // Загружаем параллельно
            const [myRes, sharedRes] = await Promise.all([
                apiClient.get('/notes'),
                apiClient.get('/shared_notes')
            ]);

            setMyNotes(myRes.data.notes || []);

            // 🛠 ИСПРАВЛЕНИЕ: бэкенд возвращает note_id, а фронт ожидает id
            const rawShared = sharedRes.data.shared_notes || [];
            const normalizedShared = rawShared.map((n: any) => ({
                id: n.note_id || n.id, // Ключевое исправление!
                title: n.title || '',
                content: n.content_preview || n.content || '',
                created_at: n.created_at,
                author_username: n.author_username || 'Неизвестно',
                can_edit: n.can_edit || false,
                is_shared: true,
                topic_name: null,
                image_count: 0,
                thumbnail: null
            }));
            setSharedNotes(normalizedShared);
        } catch (err) {
            console.error('Fetch error:', err);
            Alert.alert('Ошибка', 'Не удалось загрузить заметки');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(useCallback(() => { fetchData(); }, []));

    const currentNotes = activeTab === 'my' ? myNotes : sharedNotes;

    const filteredAndSorted = useMemo(() => {
        let res = [...currentNotes];
        if (searchQuery.trim().length >= 2) {
            const q = searchQuery.toLowerCase();
            res = res.filter(n =>
                n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
            );
        }
        return res.sort((a, b) => {
            const dA = new Date(a.created_at || 0).getTime();
            const dB = new Date(b.created_at || 0).getTime();
            return sortBy === 'newest' ? dB - dA : dA - dB;
        });
    }, [currentNotes, searchQuery, sortBy]);

    const handleDelete = async (id: number) => {
        if (activeTab === 'shared') {
            return Alert.alert('Внимание', 'Удаление доступно только для собственных заметок');
        }
        try {
            await apiClient.delete(`/notes/${id}`);
            setMyNotes(prev => prev.filter(n => n.id !== id));
        } catch {
            Alert.alert('Ошибка', 'Не удалось удалить заметку');
        }
    };

    if (loading) {
        return <View style={styles.centered}><ActivityIndicator size="large" color="#1e3c72" /></View>;
    }

    return (
        <View style={styles.container}>
            <View style={styles.tabs}>
                <TouchableOpacity style={[styles.tab, activeTab === 'my' && styles.tabActive]} onPress={() => setActiveTab('my')}>
                    <Text style={[styles.tabText, activeTab === 'my' && styles.tabTextActive]}>Мои заметки</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, activeTab === 'shared' && styles.tabActive]} onPress={() => setActiveTab('shared')}>
                    <Text style={[styles.tabText, activeTab === 'shared' && styles.tabTextActive]}>Доступные мне</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.controls}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="🔍 Поиск по заголовку или тексту..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="#888"
                />
                <TouchableOpacity style={styles.sortBtn} onPress={() => setSortBy(prev => prev === 'newest' ? 'oldest' : 'newest')}>
                    <Ionicons name={sortBy === 'newest' ? "arrow-down" : "arrow-up"} size={18} color="#1e3c72" />
                    <Text style={styles.sortText}>{sortBy === 'newest' ? 'Новые' : 'Старые'}</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={filteredAndSorted}
                keyExtractor={item => String(item.id || Math.random())}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.empty}>
                        {searchQuery ? 'Ничего не найдено' : activeTab === 'shared' ? 'Нет доступных заметок' : 'Заметок пока нет'}
                    </Text>
                }
                renderItem={({ item }) => (
                    <NoteCard
                        note={item}
                        onPress={() => router.push({ pathname: '/(main)/noteid', params: { id: item.id } })}
                        onDelete={() => handleDelete(item.id)}
                    />
                )}
            />

            {activeTab === 'my' && (
                <TouchableOpacity style={styles.fab} onPress={() => router.push('/(main)/add-note')}>
                    <Ionicons name="add" size={28} color="white" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    tabs: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
    tabActive: { borderBottomWidth: 2, borderBottomColor: '#1e3c72' },
    tabText: { fontSize: 15, color: '#666' },
    tabTextActive: { color: '#1e3c72', fontWeight: '600' },
    controls: { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
    searchInput: { flex: 1, backgroundColor: '#f0f2f5', padding: 10, borderRadius: 8, fontSize: 15 },
    sortBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, backgroundColor: '#f0f2f5', borderRadius: 8, gap: 6 },
    sortText: { color: '#1e3c72', fontWeight: '600', fontSize: 14 },
    list: { padding: 12, paddingBottom: 80 },
    empty: { textAlign: 'center', marginTop: 40, color: '#888', fontSize: 16 },
    fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#1e3c72', justifyContent: 'center', alignItems: 'center', elevation: 5 },
});