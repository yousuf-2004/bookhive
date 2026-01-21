import React from 'react';

const Tag = ({tag}) => {
    return (
        <div className='p-1 text-[#f59e0b]'>
            <button className="hover:underline hover:cursor-pointer">{tag}</button>
        </div>
    );
};

export default Tag;