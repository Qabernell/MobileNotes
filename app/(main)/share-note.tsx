import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Switch, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import apiClient from '../../src/api';

// 🛑 Скрываем экран из автоматической навигации Expo Router
export const options = {
    headerShown: false,
    href: null
};

export default function ShareNoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [expiresInDays, setExpiresInDays] = useState('30');
    const [userCanEdit, setUserCanEdit] = useState(false);
    const [emailCanEdit, setEmailCanEdit] = useState(false);

    const [shares, setShares] = useState<any[]>([]);
    const [emailShares, setEmailShares] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchShares();
    }, []);

    const fetchShares = async () => {
        try {
            const res = await apiClient.get(`/notes/${id}`);
            setShares(res.data.shares || []);
            setEmailShares(res.data.email_shares || []);
        } catch {
            Alert.alert('Ошибка', 'Не удалось загрузить список доступов');
        } finally {
            setLoading(false);
        }
    };

    const handleShareByUsername = async () => {
        if (!username.trim()) return Alert.alert('Ошибка', 'Введите имя пользователя');
        setSubmitting(true);
        try {
            await apiClient.post(`/notes/${id}/share`, { username: username.trim(), can_edit: userCanEdit });
            Alert.alert('Успех', `Заметка расшарена с ${username.trim()}`);
            setUsername('');
            fetchShares();
        } catch (err: any) {
            Alert.alert('Ошибка', err.response?.data?.message || 'Не удалось расшарить');
        } finally {
            setSubmitting(false);
        }
    };

    const handleShareByEmail = async () => {
        if (!email.trim()) return Alert.alert('Ошибка', 'Введите email');
        setSubmitting(true);
        try {
            const days = parseInt(expiresInDays, 10) || 30;
            await apiClient.post(`/notes/${id}/share/email`, { email: email.trim(), can_edit: emailCanEdit, expires_in_days: days });
            Alert.alert('Успех', `Приглашение отправлено на ${email.trim()}`);
            setEmail('');
            fetchShares();
        } catch (err: any) {
            Alert.alert('Ошибка', err.response?.data?.message || 'Не удалось отправить');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRevoke = async (shareId: number) => {
        try {
            await apiClient.delete(`/shares/${shareId}`);
            Alert.alert('Успех', 'Доступ отозван');
            fetchShares();
        } catch {
            Alert.alert('Ошибка', 'Не удалось отозвать доступ');
        }
    };

    const handleUpdatePermissions = async (shareId: number, canEdit: boolean) => {
        try {
            await apiClient.put(`/shares/${shareId}`, { can_edit: canEdit });
            fetchShares();
        } catch {
            Alert.alert('Ошибка', 'Не удалось обновить права');
        }
    };

    if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color="#1e3c72" /></View>;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.sectionTitle}>Поделиться по имени пользователя</Text>
            <TextInput style={styles.input} placeholder="Имя пользователя" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <View style={styles.switchRow}>
                <Text>Разрешить редактирование</Text>
                <Switch value={userCanEdit} onValueChange={setUserCanEdit} trackColor={{ false: '#ccc', true: '#1e3c72' }} />
            </View>
            <TouchableOpacity style={styles.button} onPress={handleShareByUsername} disabled={submitting}>
                <Text style={styles.buttonText}>{submitting ? 'Отправка...' : 'Расшарить'}</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Поделиться по Email</Text>
            <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <TextInput style={styles.input} placeholder="Срок действия (дней)" value={expiresInDays} onChangeText={setExpiresInDays} keyboardType="number-pad" />
            <View style={styles.switchRow}>
                <Text>Разрешить редактирование</Text>
                <Switch value={emailCanEdit} onValueChange={setEmailCanEdit} trackColor={{ false: '#ccc', true: '#1e3c72' }} />
            </View>
            <TouchableOpacity style={styles.button} onPress={handleShareByEmail} disabled={submitting}>
                <Text style={styles.buttonText}>{submitting ? 'Отправка...' : 'Отправить приглашение'}</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Текущие доступы</Text>
            {shares.length === 0 && emailShares.length === 0 && (
                <Text style={styles.emptyText}>Нет активных шарингов</Text>
            )}
            {shares.map(s => (
                <View key={s.id} style={styles.shareItem}>
                    <Text style={styles.shareName}>👤 {s.username}</Text>
                    <View style={styles.shareActions}>
                        <Switch value={s.can_edit} onValueChange={(val) => handleUpdatePermissions(s.id, val)} trackColor={{ false: '#ccc', true: '#1e3c72' }} />
                        <TouchableOpacity onPress={() => handleRevoke(s.id)}>
                            <Text style={styles.revokeText}>Отменить</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}
            {emailShares.map(s => (
                <View key={s.id} style={styles.shareItem}>
                    <Text style={styles.shareName}>📧 {s.email} <Text style={styles.expires}>(до {new Date(s.expires_at).toLocaleDateString()})</Text></Text>
                    <View style={styles.shareActions}>
                        <TouchableOpacity onPress={() => handleRevoke(s.id)}>
                            <Text style={styles.revokeText}>Отменить</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: '#fff' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 15, marginTop: 25, color: '#1e3c72' },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 16 },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, padding: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
    button: { backgroundColor: '#1e3c72', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
    buttonText: { color: 'white', fontWeight: '600', fontSize: 16 },
    shareItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#f8f9fa', borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
    shareName: { fontSize: 15, fontWeight: '500', flex: 1 },
    expires: { fontSize: 12, color: '#888' },
    shareActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    revokeText: { color: '#dc3545', fontWeight: '600' },
    emptyText: { textAlign: 'center', color: '#888', marginTop: 10, fontSize: 15 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});