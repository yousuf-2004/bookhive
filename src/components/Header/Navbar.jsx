import React from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
    const { user, signOut } = useAuth();

    return (
        <div>
            <div className="navbar bg-base-100 shadow-sm px-4 sm:px-6 lg:px-8">
                <div className="navbar-start">
                    <div className="dropdown">
                        <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" /> </svg>
                        </div>
                        <ul
                            tabIndex={0}
                            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
                            <Link to="/"><li><a>Home</a></li></Link>
                            <Link to="/listed-books"><li><a href=''>Listed Books</a></li></Link>
                            <Link to="/pages-to-read"><li><a>Pages to Read</a></li></Link>
                            <Link to="/browse-posts"><li><a>Browse Books</a></li></Link>
                            {!user && (
                                <li className='gap-1 md:hidden'>
                                    <Link to="/signin"><a className="btn bg-[#f59e0b] text-white hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white">Sign In</a></Link>
                                    <Link to="/signup"><a className="btn bg-[#d97706] text-white hover:border hover:border-[#d97706] hover:text-[#d97706] hover:bg-white">Sign Up</a></Link>
                                </li>
                            )}
                            {user && (
                                <>
                                    <Link to="/profile"><li><a>My Profile</a></li></Link>
                                    <li>
                                        <button onClick={signOut} className="btn btn-outline">Sign Out</button>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                    <a className="text-xl font-bold">BookHive</a>
                </div>
                <div className="navbar-center hidden lg:flex">
                    <ul className="menu menu-horizontal px-1">
                        <Link to="/"><li><a className='font-bold hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white'>Home</a></li></Link>
                        <Link to="/listed-books"><li><a className='font-bold hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white'>Listed Books</a></li></Link>
                        <Link to="/pages-to-read"><li><a className='font-bold hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white'>Pages to Read</a></li></Link>
                        <Link to="/browse-posts"><li><a className='font-bold hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white'>Browse Books</a></li></Link>
                    </ul>
                </div>
                <div className="navbar-end gap-3 hidden md:flex">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <span>Welcome, {user.name || user.email}</span>
                            <Link to="/profile" className="btn btn-primary btn-sm">Profile</Link>
                            <button onClick={signOut} className="btn btn-outline">Sign Out</button>
                        </div>
                    ) : (
                        <>
                            <Link to="/signin"><a className="btn bg-[#f59e0b] text-white hover:border hover:border-[#f59e0b] hover:text-[#f59e0b] hover:bg-white">Sign In</a></Link>
                            <Link to="/signup"><a className="btn bg-[#d97706] text-white hover:border hover:border-[#d97706] hover:text-[#d97706] hover:bg-white">Sign Up</a></Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Navbar;