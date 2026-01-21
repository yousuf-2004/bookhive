import React, { useEffect, useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import { RiArrowDownSLine } from "react-icons/ri";
import { useLoaderData } from 'react-router';
import WatchlistBookCard from './WatchlistBookCard';


const Watchlist = () => {
    const [watchList, setWatchlist] = useState([]);
    const [borrowedList, setBorrowedList] = useState([]);
    const data = useLoaderData();

    useEffect(() => {
        const fetchWatchlist = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            try {
                const response = await fetch('http://localhost:8080/watchlist', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });
                if (response.ok) {
                    const watchlistData = await response.json();
                    setWatchlist(watchlistData.map(item => ({ ...item.Book, watchlistId: item.id })));
                }
            } catch (error) {
                console.error('Failed to fetch watchlist:', error);
            }
        };
        fetchWatchlist();

        // For borrowed, keep local for now or implement separately
        // const storedBorrowedData = getBorrowedBooks();
        // const convertedBorrowedBooks = storedBorrowedData.map((id) => parseInt(id));
        // const borrowedBooksList = data.filter((book) => convertedBorrowedBooks.includes(book.bookId));
        // setBorrowedList(borrowedBooksList);
    }, [])

    const handleRemoveRead = async (watchlistId) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8080/watchlist/${watchlistId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (response.ok) {
                setWatchlist(prev => prev.filter(book => book.watchlistId !== parseInt(watchlistId)));
            }
        } catch (error) {
            console.error('Failed to remove from watchlist:', error);
        }
    }

    const handleRemoveWishlist = (id) => {
        removeFromStoredDatabase(id);
        setWatchlist(prev => prev.filter(book => book.bookId !== parseInt(id)));
    }

    const handleRemoveBorrowed = (id) => {
        removeFromBorrowedDatabase(id);
        setBorrowedList(prev => prev.filter(book => book.bookId !== parseInt(id)));
    }

    return (
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10'>
            <h1 className='text-center text-4xl font-bold py-8'>Watchlist</h1>
            <div className='flex justify-center pb-8'>
                <button className="btn bg-[#f59e0b] text-white hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white" popoverTarget="popover-1" style={{ anchorName: "--anchor-1" }}>
                    Sort by <RiArrowDownSLine size={20} />
                </button>

                <ul className="dropdown menu w-52 rounded-box bg-base-100 shadow-sm"
                    popover="auto" id="popover-1" style={{ positionAnchor: "--anchor-1" }}>
                    <li><a>Rating</a></li>
                    <li><a>Number of Pages</a></li>
                    <li><a>Publisher Year</a></li>
                </ul>
            </div>
            <Tabs>
                <TabList>
                    <Tab>Mark as Read</Tab>
                    <Tab>Wishlist</Tab>
                    <Tab>Borrowed</Tab>
                </TabList>

                <TabPanel>
                    <h2 className='text-lg py-6'>Books Read: <span className='font-bold'>{watchList.length}</span></h2>

                    {
                        watchList.map((book) => <WatchlistBookCard key={book.bookId} book={book} onRemove={handleRemoveRead}></WatchlistBookCard>)
                    }
                </TabPanel>
                <TabPanel>
                    <h2 className='text-lg py-6'>Wishlist: <span className='font-bold'>{watchList.length}</span></h2>

                    {
                        watchList.map((book) => <WatchlistBookCard key={book.bookId} book={book} onRemove={handleRemoveWishlist}></WatchlistBookCard>)
                    }
                </TabPanel>
                <TabPanel>
                    <h2 className='text-lg py-6'>Borrowed Books: <span className='font-bold'>{borrowedList.length}</span></h2>

                    {
                        borrowedList.map((book) => <WatchlistBookCard key={book.bookId} book={book} onRemove={handleRemoveBorrowed}></WatchlistBookCard>)
                    }
                </TabPanel>
            </Tabs>
        </div>
    );
};

export default Watchlist;