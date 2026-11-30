import { Link } from 'react-router';
import { FaStar } from 'react-icons/fa6';
import { FiCalendar, FiFileText, FiTrash2, FiUsers } from 'react-icons/fi';

const WatchlistBookCard = ({ book, onRemove, removing }) => {
    const { image, bookName, author, category, tags, totalPages, publisher, yearOfPublishing, rating, bookId } = book;

    return (
        <article className="card sm:card-side bg-base-100 border border-base-300 shadow-sm">
            <figure className="bg-base-200 p-6 sm:w-48 shrink-0">
                <img src={image} alt={bookName} loading="lazy" className="h-44 w-auto rounded shadow-md" />
            </figure>
            <div className="card-body gap-3">
                <div>
                    <h2 className="card-title text-2xl">{bookName}</h2>
                    <p className="text-base-content/70">By {author}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {tags.map((t) => <span key={t} className="badge badge-primary badge-soft">#{t}</span>)}
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-base-content/70 pb-3 border-b border-dashed border-base-300">
                    <span className="flex items-center gap-1.5"><FiCalendar /> {yearOfPublishing}</span>
                    <span className="flex items-center gap-1.5"><FiUsers /> {publisher}</span>
                    <span className="flex items-center gap-1.5"><FiFileText /> {totalPages} pages</span>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                    <span className="badge badge-info badge-soft">{category}</span>
                    <span className="badge badge-warning badge-soft gap-1"><FaStar /> {rating.toFixed(1)}</span>
                    <div className="sm:ml-auto flex gap-2">
                        <Link to={`/book-details/${bookId}`} className="btn btn-sm btn-primary">View Details</Link>
                        {onRemove && (
                            <button onClick={onRemove} disabled={removing} className="btn btn-sm btn-ghost text-error" aria-label={`Remove ${bookName}`}>
                                {removing ? <span className="loading loading-spinner loading-xs" /> : <FiTrash2 />} Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

export default WatchlistBookCard;
