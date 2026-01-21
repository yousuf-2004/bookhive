import React, { useEffect, useState } from 'react';
import { useLoaderData } from 'react-router';
import { getStoredBook } from '../../utilities/databaseManagement';
import WatchlistBookCard from '../Watchlist/WatchlistBookCard';

const PagesToRead = () => {
    const [readList, setReadList] = useState([]);
    const data = useLoaderData();

    useEffect(() => {
        const storedBookData = getStoredBook();
        const convertedStoredBooks = storedBookData.map((id) => parseInt(id));
        const readBooks = data.filter((book) => convertedStoredBooks.includes(book.bookId));

        // Sort by totalPages descending
        const sortedBooks = readBooks.sort((a, b) => b.totalPages - a.totalPages);

        setReadList(sortedBooks);
    }, [data]);

    return (
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10'>
            <h1 className='text-center text-4xl font-bold py-8'>Pages to Read</h1>
            <div className='space-y-4'>
                {readList.map((book) => (
                    <div key={book.bookId} className='flex justify-between items-center bg-base-200 p-4 rounded-lg'>
                        <div>
                            <h2 className='text-xl font-bold'>{book.bookName}</h2>
                            <p>By: {book.author}</p>
                            <p>Pages: {book.totalPages}</p>
                        </div>
                        <div className='text-right'>
                            <p>Rating: {book.rating}</p>
                            <p>Year: {book.yearOfPublishing}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PagesToRead;