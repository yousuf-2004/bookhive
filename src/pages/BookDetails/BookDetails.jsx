import React from 'react';
import { useLoaderData, useParams } from 'react-router';
import Tag from '../Tag/Tag';
import { addToStoredDatabase, addToBorrowedDatabase } from '../../utilities/databaseManagement';
import { useAuth } from '../../contexts/AuthContext';

const BookDetails = () => {
    const { id } = useParams();
    const convertedId = parseInt(id);
    const data = useLoaderData();
    const targetedBook = data.find((book) => book.bookId === convertedId)
    const { user, setShowAuthModal } = useAuth();

    const { image, bookName, author, category, review, tags, totalPages, publisher, yearOfPublishing, rating } = targetedBook;

    const handleMarkAsRead = async (id) => {
        if (!user) {
            setShowAuthModal(true);
            return;
        }
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8080/watchlist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ bookId: parseInt(id) }),
            });
            if (!response.ok) {
                throw new Error('Failed to add to watchlist');
            }
            alert('Added to watchlist');
        } catch (error) {
            alert(error.message);
        }
    }

    const handleBorrow = (id) => {
        if (!user) {
            setShowAuthModal(true);
            return;
        }
        addToBorrowedDatabase(id);
    }

    return (
        <div>
            <div className="hero min-h-screen">
                <div className="flex justify-between flex-col lg:grid grid-cols-2 gap-10 lg:px-28 px-5 lg:py-10 py-5">
                    <div className='flex justify-center bg-base-200 rounded-3xl'>
                        <img
                            src={image}
                            className=" p-10 "
                        />
                    </div>
                    <div className='flex flex-col gap-3 '>
                        <h1 className="text-5xl font-bold">{bookName}</h1>
                        <p className='text-2xl font-medium pb-3 border-b-2 border-dashed border-gray-200'>By: {author}</p>
                        <p className='text-lg font-medium pb-3 border-b-2 border-dashed border-gray-200'>{category}</p>

                        <p><span className='font-bold text-lg text-justify'>Review: </span>{review}</p>

                        <p className='flex items-center pb-3 border-b-2 border-dashed border-gray-200'><span className='font-bold text-lg '>Tag:</span>
                            {
                                tags.map((tag, index) => <Tag key={index} tag={tag}></Tag>)
                            }
                        </p>

                        <div className='grid grid-cols-2'>
                            <div>
                                <p className='text-lg'>Number of Pages: </p>
                                <p className='text-lg'>Publisher: </p>
                                <p className='text-lg'>Year of Publishing: </p>
                                <p className='text-lg'>Rating: </p>
                            </div>

                            <div>
                                <p className='text-lg font-bold'>{totalPages}</p>
                                <p className='text-lg font-bold'>{publisher}</p>
                                <p className='text-lg font-bold'>{yearOfPublishing}</p>
                                <p className='text-lg font-bold'>{rating}</p>
                            </div>
                        </div>

                        <div className='flex gap-3 pt-3'>
                            <button onClick={() => handleMarkAsRead(id)} className='btn'>Mark as Read</button>
                            <button className='btn text-white bg-[#50B1C9] border-[#50B1C9] hover:text-[#50B1C9] hover:bg-white'>Wishlist</button>
                            <button onClick={() => handleBorrow(id)} className='btn text-white bg-[#f59e0b] border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white'>Borrow</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookDetails;