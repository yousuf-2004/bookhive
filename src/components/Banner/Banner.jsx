import { useEffect, useState } from 'react';
import { Link } from 'react-router';

const Banner = ({ books = [] }) => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (books.length < 2) return;
        const timer = setInterval(() => setIndex((i) => (i + 1) % books.length), 5000);
        return () => clearInterval(timer);
    }, [books.length]);

    const book = books[index];

    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12">
            <div className="rounded-box bg-gradient-to-br from-amber-100 via-base-200 to-orange-100 border border-base-300 overflow-hidden">
                <div className="grid lg:grid-cols-2 gap-10 items-center p-8 md:p-14">
                    <div className="text-center lg:text-left">
                        <span className="badge badge-primary badge-soft mb-4">Your reading companion</span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                            Curated reads to elevate your thinking.
                        </h1>
                        <p className="mt-5 text-lg text-base-content/70 max-w-xl mx-auto lg:mx-0">
                            Track what you have read, build a wishlist, visualise your progress, and swap books with readers near you.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start">
                            <a href="#books" className="btn btn-primary btn-lg">Explore Books</a>
                            <Link to="/listed-books" className="btn btn-outline btn-lg">View Your List</Link>
                        </div>
                    </div>
                    {book && (
                        <Link to={`/book-details/${book.bookId}`} className="flex flex-col items-center group" aria-label={`View ${book.bookName}`}>
                            <div className="h-80 md:h-96 flex items-center justify-center">
                                <img
                                    key={book.bookId}
                                    src={book.image}
                                    alt={book.bookName}
                                    className="max-h-full w-auto rounded-lg shadow-2xl transition-transform duration-500 group-hover:-translate-y-1"
                                />
                            </div>
                            <p className="mt-5 font-display text-xl font-semibold">{book.bookName}</p>
                            <p className="text-base-content/60">{book.author}</p>
                            <div className="flex gap-2 mt-4" role="tablist" aria-label="Featured book">
                                {books.map((b, i) => (
                                    <button
                                        key={b.bookId}
                                        type="button"
                                        aria-label={`Show ${b.bookName}`}
                                        aria-selected={i === index}
                                        onClick={(e) => { e.preventDefault(); setIndex(i); }}
                                        className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-primary' : 'w-2 bg-base-content/20'}`}
                                    />
                                ))}
                            </div>
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Banner;
