import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { FiPlus, FiSearch, FiUsers } from 'react-icons/fi';
import PostCard from '../../components/Posts/PostCard';
import { CONDITIONS, GENRES, POST_TYPES, label } from '../../components/Posts/postOptions';
import { EmptyState, ErrorAlert, PageHeader, Spinner } from '../../components/common/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

const EMPTY = { q: '', postType: '', condition: '', genre: '' };

export default function BrowsePosts() {
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState(EMPTY);

    useEffect(() => {
        api('/posts', { auth: false })
            .then(setPosts)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        const q = filters.q.trim().toLowerCase();
        return posts.filter((p) =>
            (!filters.postType || p.postType === filters.postType) &&
            (!filters.condition || p.condition === filters.condition) &&
            (!filters.genre || p.genre === filters.genre) &&
            (!q || `${p.title} ${p.description}`.toLowerCase().includes(q)));
    }, [posts, filters]);

    const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
    const select = (k, all, options) => (
        <select value={filters[k]} onChange={set(k)} className="select" aria-label={all}>
            <option value="">{all}</option>
            {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
        </select>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <PageHeader title="Community Books" subtitle="Books readers near you are lending, selling and donating.">
                <Link to={user ? '/profile/create-post' : '/signin'} state={{ from: '/profile/create-post' }} className="btn btn-primary">
                    <FiPlus /> Share a Book
                </Link>
            </PageHeader>

            <div className="flex flex-col lg:flex-row gap-3 mb-8">
                <label className="input w-full lg:flex-1">
                    <FiSearch className="opacity-50" />
                    <input type="search" value={filters.q} onChange={set('q')} placeholder="Search posts…" />
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex gap-3">
                    {select('postType', 'All types', POST_TYPES)}
                    {select('condition', 'Any condition', CONDITIONS)}
                    {select('genre', 'All genres', GENRES)}
                    <button className="btn btn-ghost" onClick={() => setFilters(EMPTY)} disabled={filters === EMPTY}>Reset</button>
                </div>
            </div>

            <ErrorAlert message={error} />
            {loading ? (
                <Spinner />
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={<FiUsers />}
                    title={posts.length ? 'No posts match your filters' : 'No books shared yet'}
                    message={posts.length ? 'Try adjusting or resetting the filters.' : 'Be the first to share a book with the community.'}
                />
            ) : (
                <>
                    <p className="text-sm text-base-content/60 mb-4">{filtered.length} {filtered.length === 1 ? 'book' : 'books'} available</p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((post) => <PostCard key={post.id} post={post} />)}
                    </div>
                </>
            )}
        </div>
    );
}
