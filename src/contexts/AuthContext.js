import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            const res = await apiClient.get('/auth/status');
            if (res.data?.isLoggedIn) setCurrentUser(res.data.user);
        } catch (e) {
            console.log('Not logged in');
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (username, password) => {
        const res = await apiClient.post('/auth/login', { username, password });
        setCurrentUser(res.data.user);
        return res;
    };

    const signup = async (username, password, email = null) => {
        const payload = { username, password };
        if (email) payload.email = email;
        const res = await apiClient.post('/auth/signup', payload);
        setCurrentUser(res.data.user);
        return res;
    };

    const logout = async () => {
        try { await apiClient.post('/auth/logout'); } catch {}
        setCurrentUser(null);
    };

    return (
        <AuthContext.Provider value={{ currentUser, isLoading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
};