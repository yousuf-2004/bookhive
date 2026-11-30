import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from '../contexts/AuthContext';

export const SHELVES = [
    { key: 'read', label: 'Read' },
    { key: 'wishlist', label: 'Wishlist' },
    { key: 'borrowed', label: 'Borrowed' },
];

// Loads the signed-in user's shelf entries (read / wishlist / borrowed) and exposes add/remove.
export function useShelf() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(async () => {
        if (!user) {
            setItems([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            setItems(await api('/watchlist'));
            setError('');
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => { reload(); }, [reload]);

    const add = async (bookId, listType) => {
        const item = await api('/watchlist', { method: 'POST', body: { bookId, listType } });
        setItems((prev) => [
            item,
            ...prev.filter((i) => !(listType === 'read' && i.bookId === bookId && i.listType === 'wishlist')),
        ]);
        return item;
    };

    const remove = async (id) => {
        await api(`/watchlist/${id}`, { method: 'DELETE' });
        setItems((prev) => prev.filter((i) => i.id !== id));
    };

    const find = (bookId, listType) => items.find((i) => i.bookId === bookId && i.listType === listType);

    return { items, loading, error, add, remove, find, reload };
}
