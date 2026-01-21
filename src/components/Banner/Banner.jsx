import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

const Banner = ({ books = [] }) => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);

    // Auto-rotate every 5 seconds
    useEffect(() => {
        if (books.length === 0) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % books.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [books.length]);

    const currentBook = books[currentIndex];

    return (
        <div className='lg:px-28 px-5 lg:py-10 py-5'>
            <div className="hero bg-base-200 rounded-4xl">
                <div className="hero-content flex-col lg:flex-row-reverse md:px-36 text-center lg:text-left">
                    <div className="w-full md:max-w-sm h-96 flex items-center justify-center overflow-hidden rounded-lg bg-white">
                        <img
                            src={currentBook?.image || ''}
                            alt={currentBook?.bookName || ''}
                            className="w-auto h-full object-contain transition-all duration-500"
                        />
                    </div>
                    <div>
                        <h1 className="text-5xl font-bold">Curated reads to elevate your thinking.</h1>
                        <button 
                            onClick={() => navigate('/listed-books')}
                            className="btn bg-[#f59e0b] text-white hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-base-200 my-6"
                        >
                            View the List
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Banner;