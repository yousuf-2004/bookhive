import React from 'react';
import { Link } from 'react-router';

const Footer = () => {
    return (
        <footer className="footer footer-horizontal footer-center bg-base-200 text-base-content p-8 md:p-10">
                <nav className="grid grid-flow-col gap-4">
                    <Link to="/"><a className='font-bold hover:text-[#f59e0b] hover:cursor-pointer'>Home</a></Link>
                    <Link to="/listed-books"><a className='font-bold hover:text-[#f59e0b] hover:cursor-pointer'>Listed Books</a></Link>
                    <Link to="/pages-to-read"><a className='font-bold hover:text-[#f59e0b] hover:cursor-pointer'>Pages to Read</a></Link>
                </nav>
                <aside>
                    <p>Copyright © {new Date().getFullYear()} - All right reserved by BookHive</p>
                </aside>
        </footer>
    );
};

export default Footer;