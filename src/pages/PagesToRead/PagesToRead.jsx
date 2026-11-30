import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiBarChart2 } from 'react-icons/fi';
import { SHELVES, useShelf } from '../../lib/useShelf';
import { EmptyState, ErrorAlert, PageHeader, Spinner } from '../../components/common/ui';

const PRIMARY = '#d97706';
const MUTED = '#f3c98b';

const shorten = (s) => (s.length > 14 ? `${s.slice(0, 13)}…` : s);

const ChartTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
        <div className="bg-base-100 border border-base-300 rounded-box shadow-lg px-4 py-3 text-sm">
            <p className="font-semibold">{d.name}</p>
            <p className="text-base-content/70">{d.author}</p>
            <p className="mt-1"><span className="font-semibold">{d.pages}</span> pages</p>
        </div>
    );
};

const PagesToRead = () => {
    const { items, loading, error } = useShelf();
    const [list, setList] = useState('read');

    const data = useMemo(
        () =>
            items
                .filter((i) => i.listType === list && i.book)
                .map((i) => ({ name: i.book.bookName, author: i.book.author, pages: i.book.totalPages }))
                .sort((a, b) => b.pages - a.pages),
        [items, list],
    );
    const total = data.reduce((s, d) => s + d.pages, 0);
    const max = Math.max(0, ...data.map((d) => d.pages));

    const stats = [
        ['Books', data.length],
        ['Total pages', total.toLocaleString()],
        ['Average length', data.length ? Math.round(total / data.length).toLocaleString() : '–'],
        ['Longest', data[0]?.name ?? '–'],
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <PageHeader title="Pages to Read" subtitle="A visual summary of the books on your lists.">
                <div className="join">
                    {SHELVES.map((s) => (
                        <button key={s.key} onClick={() => setList(s.key)} className={`btn join-item ${list === s.key ? 'btn-primary' : ''}`}>
                            {s.label}
                        </button>
                    ))}
                </div>
            </PageHeader>

            <ErrorAlert message={error} />
            {loading ? (
                <Spinner />
            ) : data.length === 0 ? (
                <EmptyState
                    icon={<FiBarChart2 />}
                    title="Nothing to chart yet"
                    message="Add books to this list and your page counts will show up here."
                    action={<Link to="/" className="btn btn-primary btn-sm">Find a book</Link>}
                />
            ) : (
                <>
                    <div className="stats stats-vertical md:stats-horizontal w-full bg-base-100 border border-base-300 mb-6">
                        {stats.map(([k, v]) => (
                            <div key={k} className="stat">
                                <div className="stat-title">{k}</div>
                                <div className="stat-value text-2xl truncate">{v}</div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-base-100 border border-base-300 rounded-box p-4 md:p-8">
                        <h2 className="font-semibold text-lg mb-4">Pages per book</h2>
                        <div className="h-[420px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7dcc7" />
                                    <XAxis dataKey="name" tickFormatter={shorten} interval={0} angle={-30} textAnchor="end" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} width={48} />
                                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(217,119,6,0.08)' }} />
                                    <Bar dataKey="pages" radius={[6, 6, 0, 0]} maxBarSize={64}>
                                        {data.map((d) => <Cell key={d.name} fill={d.pages === max ? PRIMARY : MUTED} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default PagesToRead;
