import React from 'react';
import Banner from '../../components/Banner/Banner';
import Books from '../Books/Books';
import { useLoaderData } from 'react-router';

const Home = () => {
    const data = useLoaderData();

    return (
        <div>
            <Banner books={data}></Banner>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
                <h1 className='text-center text-4xl font-bold my-12'>Featured Books</h1>
            </div>
            <Books data={data}></Books>
        </div>
    );
};

export default Home;