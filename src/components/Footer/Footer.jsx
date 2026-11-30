import { Link } from 'react-router';
import { FaBookOpen } from 'react-icons/fa6';

const Footer = () => (
    <footer className="bg-neutral text-neutral-content mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-8 md:grid-cols-3">
            <div>
                <p className="flex items-center gap-2 text-2xl font-bold font-display">
                    <FaBookOpen className="text-primary" /> BookHive
                </p>
                <p className="mt-3 text-neutral-content/70 max-w-xs">
                    Discover great books, track your reading, and share books with your community.
                </p>
            </div>
            <nav className="flex flex-col gap-2">
                <h3 className="font-semibold text-lg mb-1">Explore</h3>
                <Link to="/" className="link link-hover">Home</Link>
                <Link to="/browse-posts" className="link link-hover">Community Books</Link>
                <Link to="/about" className="link link-hover">About</Link>
            </nav>
            <nav className="flex flex-col gap-2">
                <h3 className="font-semibold text-lg mb-1">Your Library</h3>
                <Link to="/listed-books" className="link link-hover">Listed Books</Link>
                <Link to="/pages-to-read" className="link link-hover">Pages to Read</Link>
                <Link to="/profile/create-post" className="link link-hover">Share a Book</Link>
            </nav>
        </div>
        <div className="border-t border-neutral-content/10 py-5 text-center text-sm text-neutral-content/60">
            © {new Date().getFullYear()} BookHive. All rights reserved.
        </div>
    </footer>
);

export default Footer;
