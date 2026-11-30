import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import PostCard from '../../components/Posts/PostCard';
import PostForm from '../../components/Posts/PostForm';
import { EmptyState, ErrorAlert, PageHeader, Spinner } from '../../components/common/ui';
import { api } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';

export default function MyPosts() {
    const notify = useToast();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(null);

    useEffect(() => {
        api('/my-posts')
            .then(setPosts)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    const handleDelete = async (post) => {
        if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
        try {
            await api(`/posts/${post.id}`, { method: 'DELETE' });
            setPosts((p) => p.filter((x) => x.id !== post.id));
            notify('Post deleted', 'info');
        } catch (e) {
            notify(e.message, 'error');
        }
    };

    const handleUpdate = async (form) => {
        const updated = await api(`/posts/${editing.id}`, { method: 'PUT', body: form });
        setPosts((p) => p.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)));
        setEditing(null);
        notify('Post updated');
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <PageHeader title="My Posts" subtitle="Books you've shared with the community.">
                <Link to="/profile/create-post" className="btn btn-primary"><FiPlus /> New Post</Link>
            </PageHeader>
            <ErrorAlert message={error} />

            {loading ? (
                <Spinner />
            ) : posts.length === 0 ? (
                <EmptyState
                    title="No posts yet"
                    message="Share a book you'd like to lend, sell or donate."
                    action={<Link to="/profile/create-post" className="btn btn-primary btn-sm">Create your first post</Link>}
                />
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            showOwner={false}
                            actions={
                                <>
                                    <button onClick={() => setEditing(post)} className="btn btn-sm btn-ghost"><FiEdit2 /> Edit</button>
                                    <button onClick={() => handleDelete(post)} className="btn btn-sm btn-ghost text-error"><FiTrash2 /> Delete</button>
                                </>
                            }
                        />
                    ))}
                </div>
            )}

            {editing && (
                <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Edit post">
                    <div className="modal-box max-w-2xl">
                        <h3 className="text-2xl font-bold mb-4">Edit Post</h3>
                        <PostForm initial={editing} submitLabel="Save Changes" onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
                    </div>
                    <div className="modal-backdrop" onClick={() => setEditing(null)}></div>
                </div>
            )}
        </div>
    );
}
