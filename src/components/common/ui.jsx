import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

export const Spinner = ({ className = 'py-24' }) => (
    <div className={`flex justify-center ${className}`}>
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading"></span>
    </div>
);

export const EmptyState = ({ icon, title, message, action }) => (
    <div className="flex flex-col items-center text-center gap-3 py-16 px-6 rounded-box border-2 border-dashed border-base-300 bg-base-100">
        {icon && <div className="text-5xl text-primary/70">{icon}</div>}
        <h3 className="text-xl font-semibold">{title}</h3>
        {message && <p className="text-base-content/70 max-w-md">{message}</p>}
        {action}
    </div>
);

export const ErrorAlert = ({ message }) =>
    message ? (
        <div role="alert" className="alert alert-error alert-soft">
            <span>{message}</span>
        </div>
    ) : null;

export const PageHeader = ({ title, subtitle, children }) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
            <h1 className="text-3xl md:text-4xl font-bold">{title}</h1>
            {subtitle && <p className="text-base-content/70 mt-2">{subtitle}</p>}
        </div>
        {children}
    </div>
);

export const Avatar = ({ user, size = 'w-10' }) =>
    user?.avatar ? (
        <div className="avatar">
            <div className={`${size} rounded-full`}>
                <img src={user.avatar} alt={user.name || 'User avatar'} />
            </div>
        </div>
    ) : (
        <div className="avatar avatar-placeholder">
            <div className={`${size} rounded-full bg-primary text-primary-content`}>
                <span className="font-bold">{(user?.name || user?.email || '?').charAt(0).toUpperCase()}</span>
            </div>
        </div>
    );

// Redirects guests to sign in, then back to where they were going.
export const RequireAuth = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <Spinner />;
    if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
    return children;
};

export const SignInPrompt = ({ message }) => (
    <EmptyState
        title="Sign in to continue"
        message={message}
        action={<Link to="/signin" className="btn btn-primary">Sign In</Link>}
    />
);
