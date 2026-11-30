import { useState } from 'react';
import { Link, useLoaderData, useLocation, useNavigate } from 'react-router';
import { FaArrowLeft, FaStar } from 'react-icons/fa6';
import { FiBookOpen, FiCheck, FiHeart, FiRepeat } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useShelf } from '../../lib/useShelf';

const ACTIONS = [
    { list: 'read', label: 'Mark as Read', done: 'Read', icon: FiBookOpen, cls: 'btn-primary' },
    { list: 'wishlist', label: 'Add to Wishlist', done: 'In Wishlist', icon: FiHeart, cls: 'btn-secondary' },
    { list: 'borrowed', label: 'Borrow', done: 'Borrowed', icon: FiRepeat, cls: 'btn-outline' },
];

const BookDetails = () => {
    const book = useLoaderData();
    const { user } = useAuth();
    const notify = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const shelf = useShelf();
    const [busy, setBusy] = useState('');

    const { bookId, image, bookName, author, category, review, tags, totalPages, publisher, yearOfPublishing, rating } = book;

    const toggle = async (list, label) => {
        if (!user) {
            navigate('/signin', { state: { from: location.pathname } });
            return;
        }
        setBusy(list);
        try {
            const existing = shelf.find(bookId, list);
            if (existing) {
                await shelf.remove(existing.id);
                notify(`Removed from your ${list} list`, 'info');
            } else {
                await shelf.add(bookId, list);
                notify(`${bookName}: ${label.toLowerCase()} ✓`);
            }
        } catch (e) {
            notify(e.message, 'error');
        } finally {
            setBusy('');
        }
    };

    const details = [
        ['Pages', totalPages],
        ['Publisher', publisher],
        ['Published', yearOfPublishing],
        ['Rating', <span key="r" className="flex items-center gap-1"><FaStar className="text-warning" /> {rating.toFixed(1)}</span>],
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm mb-6 gap-2">
                <FaArrowLeft /> Back
            </button>

            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
                <div className="flex justify-center items-center bg-base-100 border border-base-300 rounded-box p-10 lg:sticky lg:top-24 self-start">
                    <img src={image} alt={bookName} className="max-h-[32rem] w-auto rounded shadow-2xl" />
                </div>

                <div className="flex flex-col gap-5">
                    <div>
                        <span className="badge badge-primary badge-soft">{category}</span>
                        <h1 className="text-4xl md:text-5xl font-bold mt-3">{bookName}</h1>
                        <p className="text-xl text-base-content/70 mt-2">By {author}</p>
                    </div>

                    <div className="border-y border-dashed border-base-300 py-5">
                        <h2 className="font-semibold text-lg mb-2">Review</h2>
                        <p className="leading-relaxed text-base-content/80">{review}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="font-semibold mr-1">Tags:</span>
                        {tags.map((t) => <span key={t} className="badge badge-primary badge-soft">#{t}</span>)}
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {details.map(([k, v]) => (
                            <div key={k} className="bg-base-100 border border-base-300 rounded-box p-4">
                                <dt className="text-sm text-base-content/60">{k}</dt>
                                <dd className="font-semibold mt-1">{v}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="flex flex-wrap gap-3 pt-2">
                        {ACTIONS.map(({ list, label, done, icon: Icon, cls }) => {
                            const active = Boolean(user && shelf.find(bookId, list));
                            return (
                                <button
                                    key={list}
                                    disabled={busy === list || (user && shelf.loading)}
                                    onClick={() => toggle(list, label)}
                                    className={`btn ${active ? 'btn-success' : cls}`}
                                    title={active ? 'Click to remove' : undefined}
                                >
                                    {busy === list ? <span className="loading loading-spinner loading-sm" /> : active ? <FiCheck /> : <Icon />}
                                    {active ? done : label}
                                </button>
                            );
                        })}
                    </div>
                    {!user && (
                        <p className="text-sm text-base-content/60">
                            <Link to="/signin" state={{ from: location.pathname }} className="link link-primary">Sign in</Link> to save books to your lists.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookDetails;
