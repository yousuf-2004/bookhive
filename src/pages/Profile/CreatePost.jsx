import { useNavigate } from 'react-router';
import PostForm from '../../components/Posts/PostForm';
import { PageHeader } from '../../components/common/ui';
import { api } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';

export default function CreatePost() {
    const navigate = useNavigate();
    const notify = useToast();

    const handleSubmit = async (form) => {
        await api('/posts', { method: 'POST', body: form });
        notify('Your book is now listed in the community!');
        navigate('/profile/posts');
    };

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <PageHeader title="Share a Book" subtitle="Lend, sell or donate a book to readers in the community." />
            <div className="card bg-base-100 border border-base-300">
                <div className="card-body">
                    <PostForm submitLabel="Publish Post" onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
                </div>
            </div>
        </div>
    );
}
