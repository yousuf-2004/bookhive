export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

const TOKEN_KEY = 'bookhive_token';

export const tokenStore = {
    get: () => {
        try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
    },
    set: (token) => {
        try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ }
    },
    clear: () => {
        try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
    },
};

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

// Fetch wrapper: adds JSON headers + auth token, throws ApiError with the server's message.
export async function api(path, { method = 'GET', body, auth = true } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = tokenStore.get();
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError('Cannot reach the BookHive server. Is the backend running?', 0);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        if (res.status === 401 && auth && token) {
            window.dispatchEvent(new Event('bookhive:unauthorized'));
        }
        throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
    }
    return data;
}

export const getBooks = () => api('/books', { auth: false });
export const getBook = (id) => api(`/books/${id}`, { auth: false });
