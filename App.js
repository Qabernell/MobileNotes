import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import NoteScreen from './src/screens/NoteScreen';
import AddNoteScreen from './src/screens/AddNoteScreen';
// ... другие экраны

const Stack = createNativeStackNavigator();

function AppNavigator() {
    const { currentUser, isLoading } = useAuth();

    if (isLoading) return null; // или спиннер

    return (
        <Stack.Navigator>
            {currentUser ? (
                <>
                    <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Мои заметки' }} />
                    <Stack.Screen name="Note" component={NoteScreen} options={{ title: 'Заметка' }} />
                    <Stack.Screen name="AddNote" component={AddNoteScreen} options={{ title: 'Новая заметка' }} />
                    {/* ... остальные экраны */}
                </>
            ) : (
                <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Вход' }} />
            )}
        </Stack.Navigator>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <NavigationContainer>
                <AppNavigator />
            </NavigationContainer>
        </AuthProvider>
    );
}