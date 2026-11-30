import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { FiMapPin } from 'react-icons/fi';
import PostCard from '../../components/Posts/PostCard';
import { Avatar, EmptyState, Spinner } from '../../components/common/ui';
import { api } from '../../lib/api';
import ErrorPage from '../ErrorPage/ErrorPage';

export default function UserProfile() {
    const { userId } = useParams();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [state, setState] = useState('loading');

    useEffect(() => {
        setState('loading');
        Promise.all([api(`/users/${userId}`, { auth: false }), api(`/users/${userId}/posts`, { auth: false })])
            .then(([u, p]) => {
                setProfile(u);
                setPosts(p);
                setState('ready');
            })
            .catch((e) => setState(e.status === 404 ? 'notfound' : 'error'));
    }, [userId]);

    if (state === 'loading') return <Spinner />;
    if (state !== 'ready') return <ErrorPage notFound />;

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="card bg-base-100 border border-base-300 mb-10">
                <div className="card-body flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                    <Avatar user={profile} size="w-24 text-3xl" />
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold">{profile.name || 'BookHive reader'}</h1>
                        {profile.location && <p className="flex items-center justify-center sm:justify-start gap-1 text-base-content/60 mt-1"><FiMapPin /> {profile.location}</p>}
                        {profile.bio && <p className="mt-3 text-base-content/80 max-w-2xl">{profile.bio}</p>}
                        <p className="text-sm text-base-content/50 mt-3">
                            Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} · {posts.length} shared {posts.length === 1 ? 'book' : 'books'}
                        </p>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold mb-6">Books shared by {profile.name || 'this reader'}</h2>
            {posts.length === 0 ? (
                <EmptyState title="Nothing shared yet" message="This reader hasn't shared any books yet." />
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => <PostCard key={post.id} post={{ ...post, user: post.user || profile }} />)}
                </div>
            )}
        </div>
    );
}
