import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiBookOpen, FiEdit2, FiFileText, FiHeart, FiMapPin, FiPlus, FiRepeat, FiShare2 } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { api } from '../../lib/api';
import { Avatar, ErrorAlert } from '../../components/common/ui';

const FIELDS = [
    { name: 'name', label: 'Name', placeholder: 'Your name' },
    { name: 'location', label: 'Location', placeholder: 'City, Country' },
    { name: 'avatar', label: 'Avatar URL', placeholder: 'https://example.com/avatar.jpg', type: 'url' },
];

export default function Profile() {
    const { user, setUser } = useAuth();
    const notify = useToast();
    const [stats, setStats] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState(user);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        api('/profile/stats').then(setStats).catch(() => setStats({}));
    }, []);

    const startEdit = () => {
        setForm({ name: user.name, bio: user.bio, location: user.location, avatar: user.avatar });
        setError('');
        setEditing(true);
    };

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            setUser(await api('/profile', { method: 'PUT', body: form }));
            setEditing(false);
            notify('Profile updated');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const statCards = [
        { key: 'read', label: 'Books read', icon: FiBookOpen, to: '/listed-books' },
        { key: 'pagesRead', label: 'Pages read', icon: FiFileText, to: '/pages-to-read' },
        { key: 'wishlist', label: 'Wishlist', icon: FiHeart, to: '/listed-books' },
        { key: 'borrowed', label: 'Borrowed', icon: FiRepeat, to: '/listed-books' },
        { key: 'posts', label: 'Shared books', icon: FiShare2, to: '/profile/posts' },
    ];

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="card bg-base-100 border border-base-300 mb-6">
                <div className="card-body">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                        <Avatar user={user} size="w-24 text-3xl" />
                        <div className="flex-1 min-w-0">
                            <h1 className="text-3xl font-bold">{user.name || 'Add your name'}</h1>
                            <p className="text-base-content/60">{user.email}</p>
                            {user.location && <p className="flex items-center justify-center sm:justify-start gap-1 text-sm text-base-content/60 mt-1"><FiMapPin /> {user.location}</p>}
                            {!editing && <p className="mt-3 text-base-content/80">{user.bio || <span className="italic text-base-content/50">No bio yet — tell other readers about yourself.</span>}</p>}
                        </div>
                        {!editing && <button onClick={startEdit} className="btn btn-outline"><FiEdit2 /> Edit Profile</button>}
                    </div>

                    {editing && (
                        <form onSubmit={handleSubmit} className="mt-6 grid sm:grid-cols-2 gap-x-4">
                            {FIELDS.map((f) => (
                                <fieldset key={f.name} className="fieldset">
                                    <legend className="fieldset-legend">{f.label}</legend>
                                    <input name={f.name} type={f.type || 'text'} value={form[f.name] || ''} onChange={onChange} placeholder={f.placeholder} className="input w-full" />
                                </fieldset>
                            ))}
                            <fieldset className="fieldset sm:col-span-2">
                                <legend className="fieldset-legend">Bio</legend>
                                <textarea name="bio" value={form.bio || ''} onChange={onChange} rows={3} maxLength={500} placeholder="Favourite genres, authors, what you're reading…" className="textarea w-full" />
                            </fieldset>
                            <div className="sm:col-span-2 flex flex-col gap-3 mt-2">
                                <ErrorAlert message={error} />
                                <div className="flex gap-3 justify-end">
                                    <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost">Cancel</button>
                                    <button type="submit" disabled={saving} className="btn btn-primary">
                                        {saving && <span className="loading loading-spinner loading-sm" />} Save Changes
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {statCards.map(({ key, label, icon: Icon, to }) => (
                    <Link key={key} to={to} className="card bg-base-100 border border-base-300 hover:border-primary transition">
                        <div className="card-body items-center text-center p-5">
                            <Icon className="text-2xl text-primary" />
                            <div className="text-3xl font-bold">
                                {stats ? (stats[key] ?? 0).toLocaleString() : <span className="loading loading-dots loading-sm" />}
                            </div>
                            <div className="text-sm text-base-content/60">{label}</div>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
                <Link to="/profile/create-post" className="btn btn-primary"><FiPlus /> Share a Book</Link>
                <Link to="/profile/posts" className="btn btn-outline">My Posts</Link>
                <Link to={`/user/${user.id}`} className="btn btn-ghost border-base-300">View Public Profile</Link>
            </div>
        </div>
    );
}
