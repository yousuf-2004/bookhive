import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(() => {});

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const notify = useCallback((message, type = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    }, []);

    const styles = {
        success: 'alert-success',
        error: 'alert-error',
        info: 'alert-info',
    };

    return (
        <ToastContext.Provider value={notify}>
            {children}
            <div className="toast toast-end toast-bottom z-50" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} role="status" className={`alert ${styles[t.type] || styles.info} shadow-lg`}>
                        <span>{t.message}</span>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
