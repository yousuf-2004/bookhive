import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { FiBookmark } from 'react-icons/fi';
import WatchlistBookCard from './WatchlistBookCard';
import { SHELVES, useShelf } from '../../lib/useShelf';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState, ErrorAlert, PageHeader, Spinner } from '../../components/common/ui';

const SORTS = {
    recent: { label: 'Recently added', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
    rating: { label: 'Rating', fn: (a, b) => b.book.rating - a.book.rating },
    pages: { label: 'Number of pages', fn: (a, b) => b.book.totalPages - a.book.totalPages },
    year: { label: 'Publishing year', fn: (a, b) => b.book.yearOfPublishing - a.book.yearOfPublishing },
};

const Watchlist = () => {
    const { items, loading, error, remove } = useShelf();
    const notify = useToast();
    const [tab, setTab] = useState('read');
    const [sort, setSort] = useState('recent');
    const [removing, setRemoving] = useState(null);

    const counts = useMemo(
        () => Object.fromEntries(SHELVES.map((s) => [s.key, items.filter((i) => i.listType === s.key).length])),
        [items],
    );
    const visible = useMemo(
        () => items.filter((i) => i.listType === tab && i.book).sort(SORTS[sort].fn),
        [items, tab, sort],
    );

    const handleRemove = async (item) => {
        setRemoving(item.id);
        try {
            await remove(item.id);
            notify(`Removed "${item.book.bookName}"`, 'info');
        } catch (e) {
            notify(e.message, 'error');
        } finally {
            setRemoving(null);
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <PageHeader title="Listed Books" subtitle="Everything you've read, want to read, and borrowed.">
                <select className="select w-52" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
                    {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>Sort: {v.label}</option>)}
                </select>
            </PageHeader>

            <div role="tablist" className="tabs tabs-border mb-6">
                {SHELVES.map((s) => (
                    <button key={s.key} role="tab" aria-selected={tab === s.key} onClick={() => setTab(s.key)} className={`tab gap-2 ${tab === s.key ? 'tab-active' : ''}`}>
                        {s.label} <span className="badge badge-sm">{counts[s.key]}</span>
                    </button>
                ))}
            </div>

            <ErrorAlert message={error} />
            {loading ? (
                <Spinner />
            ) : visible.length ? (
                <div className="flex flex-col gap-4">
                    {visible.map((item) => (
                        <WatchlistBookCard key={item.id} book={item.book} removing={removing === item.id} onRemove={() => handleRemove(item)} />
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={<FiBookmark />}
                    title={`Your ${SHELVES.find((s) => s.key === tab).label.toLowerCase()} list is empty`}
                    message="Open any book and use the buttons on its page to add it here."
                    action={<Link to="/" className="btn btn-primary btn-sm">Browse books</Link>}
                />
            )}
        </div>
    );
};

export default Watchlist;
