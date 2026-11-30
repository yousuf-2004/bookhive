import { useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import Book from '../Book/Book';
import { EmptyState } from '../../components/common/ui';

const SORTS = {
    featured: { label: 'Featured', fn: () => 0 },
    rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating },
    newest: { label: 'Newest', fn: (a, b) => b.yearOfPublishing - a.yearOfPublishing },
    pages: { label: 'Shortest read', fn: (a, b) => a.totalPages - b.totalPages },
};

const Books = ({ data = [] }) => {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('featured');

    const categories = useMemo(() => ['All', ...new Set(data.map((b) => b.category))], [data]);

    const books = useMemo(() => {
        const q = query.trim().toLowerCase();
        return data
            .filter((b) => category === 'All' || b.category === category)
            .filter((b) => !q || [b.bookName, b.author, b.publisher, ...b.tags].some((s) => s.toLowerCase().includes(q)))
            .sort(SORTS[sort].fn);
    }, [data, query, category, sort]);

    return (
        <section id="books" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
            <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-bold">Featured Books</h2>
                <p className="text-base-content/70 mt-2">Hand-picked titles across genres and generations.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-8">
                <label className="input w-full md:max-w-sm">
                    <FiSearch className="opacity-50" />
                    <input type="search" placeholder="Search title, author, tag…" value={query} onChange={(e) => setQuery(e.target.value)} />
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                    {categories.map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => setCategory(c)}
                            className={`btn btn-sm rounded-full ${category === c ? 'btn-primary' : 'btn-ghost border-base-300'}`}
                        >
                            {c}
                        </button>
                    ))}
                    <select className="select select-sm w-40" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort books">
                        {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                </div>
            </div>

            {books.length ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {books.map((book) => <Book key={book.bookId} book={book} />)}
                </div>
            ) : (
                <EmptyState
                    title="No books match your search"
                    message="Try a different keyword or category."
                    action={<button className="btn btn-primary btn-sm" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button>}
                />
            )}
        </section>
    );
};

export default Books;
