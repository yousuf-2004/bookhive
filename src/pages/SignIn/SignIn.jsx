import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import AuthCard, { Field } from '../../components/AuthCard/AuthCard';
import { ErrorAlert } from '../../components/common/ui';

const SignIn = () => {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, signIn } = useAuth();
    const notify = useToast();
    const navigate = useNavigate();
    const from = useLocation().state?.from || '/';

    if (user && !loading) return <Navigate to={from} replace />;

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const u = await signIn(form.email, form.password);
            notify(`Welcome back${u.name ? `, ${u.name}` : ''}!`);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <AuthCard
            title="Welcome back"
            subtitle="Sign in to your BookHive account"
            footer={<>Don&apos;t have an account? <Link to="/signup" state={{ from }} className="link link-primary">Sign up</Link></>}
        >
            <ErrorAlert message={error} />
            <form onSubmit={handleSubmit} className="flex flex-col gap-1">
                <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} required autoFocus />
                <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={onChange} required />
                <button type="submit" disabled={loading} className="btn btn-primary w-full mt-4">
                    {loading && <span className="loading loading-spinner loading-sm" />} Sign In
                </button>
            </form>
        </AuthCard>
    );
};

export default SignIn;
