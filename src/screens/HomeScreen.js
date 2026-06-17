import React, { useState, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api';
import NoteCard from '../components/NoteCard';
import { useAuth } from '../contexts/AuthContext';

export default function HomeScreen({ navigation }) {
    const [notes, setNotes] = useState([]);
    const { currentUser } = useAuth();

    const fetchNotes = async () => {
        try {
            const res = await apiClient.get('/notes');
            setNotes(res.data.notes);
        } catch (err) {
            console.error(err);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchNotes();
        }, [])
    );

    const handleDelete = (id) => {
        // аналогично веб-версии
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={notes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <NoteCard
                        note={item}
                        onPress={() => navigation.navigate('Note', { id: item.id })}
                        onDelete={() => handleDelete(item.id)}
                    />
                )}
            />
            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddNote')}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    fab: {
        position: 'absolute', right: 20, bottom: 20,
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: '#1e3c72',
        justifyContent: 'center', alignItems: 'center',
        elevation: 5
    },
    fabText: { color: 'white', fontSize: 28, lineHeight: 30 }
});