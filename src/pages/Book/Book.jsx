import { FaStar } from 'react-icons/fa6';
import { Link } from 'react-router';

const Book = ({ book }) => {
    const { image, tags, bookName, author, category, rating, yearOfPublishing, bookId } = book;

    return (
        <Link
            to={`/book-details/${bookId}`}
            className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 h-full"
        >
            <figure className="bg-base-200 px-10 py-8 h-72">
                <img src={image} alt={bookName} loading="lazy" className="max-h-full w-auto shadow-lg rounded" />
            </figure>
            <div className="card-body">
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <span key={tag} className="badge badge-primary badge-soft">#{tag}</span>
                    ))}
                </div>
                <h2 className="card-title text-xl">{bookName}</h2>
                <p className="text-base-content/70 pb-3 border-b border-dashed border-base-300">By {author}</p>
                <div className="flex justify-between items-center text-sm font-medium mt-auto">
                    <span>{category} · {yearOfPublishing}</span>
                    <span className="flex items-center gap-1">
                        <FaStar className="text-warning" /> {rating.toFixed(1)}
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default Book;
