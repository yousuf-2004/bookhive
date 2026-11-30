import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import AuthCard, { Field } from '../../components/AuthCard/AuthCard';
import { ErrorAlert } from '../../components/common/ui';

const SignUp = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, signUp } = useAuth();
    const notify = useToast();
    const navigate = useNavigate();
    const from = useLocation().state?.from || '/';

    if (user && !loading) return <Navigate to={from} replace />;

    const onChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: undefined });
    };

    const validate = () => {
        const v = {};
        if (!form.name.trim()) v.name = 'Please enter your name';
        if (form.password.length < 6) v.password = 'Password must be at least 6 characters';
        if (form.password !== form.confirmPassword) v.confirmPassword = 'Passwords do not match';
        setErrors(v);
        return Object.keys(v).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validate()) return;
        setLoading(true);
        try {
            await signUp(form.name.trim(), form.email, form.password);
            notify('Account created — welcome to BookHive!');
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <AuthCard
            title="Create your account"
            subtitle="Start tracking and sharing books today"
            footer={<>Already have an account? <Link to="/signin" state={{ from }} className="link link-primary">Sign in</Link></>}
        >
            <ErrorAlert message={error} />
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
                <Field label="Full name" name="name" autoComplete="name" placeholder="Jane Doe" value={form.name} onChange={onChange} error={errors.name} autoFocus />
                <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
                <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={form.password} onChange={onChange} error={errors.password} />
                <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={onChange} error={errors.confirmPassword} />
                <button type="submit" disabled={loading} className="btn btn-primary w-full mt-4">
                    {loading && <span className="loading loading-spinner loading-sm" />} Create Account
                </button>
            </form>
        </AuthCard>
    );
};

export default SignUp;
