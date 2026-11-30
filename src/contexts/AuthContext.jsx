import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../lib/api';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

    const signOut = useCallback(() => {
        tokenStore.clear();
        setUser(null);
    }, []);

    // Restore the session from a stored token.
    useEffect(() => {
        if (!tokenStore.get()) return;
        api('/profile')
            .then(setUser)
            .catch(() => signOut())
            .finally(() => setLoading(false));
    }, [signOut]);

    // Any 401 from the API (expired token) logs the user out.
    useEffect(() => {
        window.addEventListener('bookhive:unauthorized', signOut);
        return () => window.removeEventListener('bookhive:unauthorized', signOut);
    }, [signOut]);

    const handleAuth = ({ token, user }) => {
        tokenStore.set(token);
        setUser(user);
        return user;
    };

    const signIn = async (email, password) =>
        handleAuth(await api('/login', { method: 'POST', body: { email, password }, auth: false }));

    const signUp = async (name, email, password) =>
        handleAuth(await api('/register', { method: 'POST', body: { name, email, password }, auth: false }));

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};
