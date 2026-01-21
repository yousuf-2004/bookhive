import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            setShowAuthModal(true);
        }
    }, []);

    const signIn = async (email, password) => {
        const response = await fetch('http://localhost:8080/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Login failed');
        }
        const data = await response.json();
        localStorage.setItem('token', data.token);
        const userData = { email };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        setShowAuthModal(false);
    };

    const signUp = async (name, email, password) => {
        const response = await fetch('http://localhost:8080/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Registration failed');
        }
        // After register, auto sign in
        await signIn(email, password);
    };

    const signOut = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setShowAuthModal(true);
    };

    return (
        <AuthContext.Provider value={{ user, showAuthModal, setShowAuthModal, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};