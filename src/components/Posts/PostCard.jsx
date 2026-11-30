import { Link } from 'react-router';
import { FiBook, FiMail } from 'react-icons/fi';
import { Avatar } from '../common/ui';
import { TYPE_BADGE, label } from './postOptions';
import { useAuth } from '../../contexts/AuthContext';

const PostCard = ({ post, showOwner = true, actions }) => {
    const { user } = useAuth();
    const owner = post.user;
    const isMine = user && user.id === post.userId;

    return (
        <article className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-lg transition h-full">
            <figure className="h-52 bg-base-200">
                {post.image ? (
                    <img src={post.image} alt={post.title} loading="lazy" className="h-full w-auto object-contain py-4" />
                ) : (
                    <FiBook className="text-6xl text-base-content/20" aria-hidden />
                )}
            </figure>
            <div className="card-body gap-3">
                <div className="flex flex-wrap gap-2">
                    <span className={`badge ${TYPE_BADGE[post.postType] || 'badge-neutral'}`}>{label(post.postType)}</span>
                    <span className="badge badge-outline">{label(post.condition)}</span>
                    {post.genre && <span className="badge badge-ghost">{label(post.genre)}</span>}
                </div>
                <h3 className="card-title text-lg">{post.title}</h3>
                <p className="text-sm text-base-content/70 line-clamp-3 whitespace-pre-line">{post.description}</p>
                <p className="text-xs text-base-content/50 mt-auto">
                    Posted {new Date(post.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </p>

                {showOwner && owner && (
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-base-300">
                        <Link to={`/user/${owner.id}`} className="flex items-center gap-2 min-w-0 hover:text-primary">
                            <Avatar user={owner} size="w-8" />
                            <span className="text-sm font-medium truncate">{owner.name || 'Reader'}</span>
                        </Link>
                        {!isMine && owner.email && (
                            <a
                                href={`mailto:${owner.email}?subject=${encodeURIComponent(`BookHive: ${post.title}`)}`}
                                className="btn btn-sm btn-primary"
                            >
                                <FiMail /> {post.postType === 'lend' ? 'Request' : 'Contact'}
                            </a>
                        )}
                    </div>
                )}
                {actions && <div className="card-actions justify-end pt-3 border-t border-base-300">{actions}</div>}
            </div>
        </article>
    );
};

export default PostCard;
