import { Link, NavLink, useNavigate } from 'react-router';
import { FaBookOpen } from 'react-icons/fa6';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../common/ui';

const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/listed-books', label: 'Listed Books' },
    { to: '/pages-to-read', label: 'Pages to Read' },
    { to: '/browse-posts', label: 'Community' },
    { to: '/about', label: 'About' },
];

const navClass = ({ isActive }) =>
    `font-medium rounded-field ${isActive ? 'text-primary bg-primary/10' : 'hover:text-primary'}`;

const closeDropdown = () => document.activeElement?.blur();

export const Logo = () => (
    <Link to="/" className="flex items-center gap-2 text-2xl font-bold font-display" onClick={closeDropdown}>
        <FaBookOpen className="text-primary" /> BookHive
    </Link>
);

const Navbar = () => {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = () => {
        closeDropdown();
        signOut();
        navigate('/');
    };

    const items = links.map((l) => (
        <li key={l.to}>
            <NavLink to={l.to} end={l.end} className={navClass} onClick={closeDropdown}>{l.label}</NavLink>
        </li>
    ));

    return (
        <header className="sticky top-0 z-40 bg-base-100/90 backdrop-blur border-b border-base-300">
            <nav className="navbar max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="navbar-start gap-1">
                    <div className="dropdown lg:hidden">
                        <button tabIndex={0} className="btn btn-ghost btn-square" aria-label="Open menu">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-56 p-2 shadow-lg">
                            {items}
                            {!user && (
                                <>
                                    <div className="divider my-1"></div>
                                    <li><Link to="/signin" onClick={closeDropdown}>Sign In</Link></li>
                                    <li><Link to="/signup" onClick={closeDropdown}>Sign Up</Link></li>
                                </>
                            )}
                        </ul>
                    </div>
                    <Logo />
                </div>

                <div className="navbar-center hidden lg:flex">
                    <ul className="menu menu-horizontal gap-1 px-1">{items}</ul>
                </div>

                <div className="navbar-end gap-2">
                    {user ? (
                        <div className="dropdown dropdown-end">
                            <button tabIndex={0} className="btn btn-ghost gap-2 px-2" aria-label="Account menu">
                                <Avatar user={user} size="w-8" />
                                <span className="hidden sm:inline max-w-32 truncate">{user.name || user.email}</span>
                            </button>
                            <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-52 p-2 shadow-lg">
                                <li><Link to="/profile" onClick={closeDropdown}>My Profile</Link></li>
                                <li><Link to="/profile/posts" onClick={closeDropdown}>My Posts</Link></li>
                                <li><Link to="/profile/create-post" onClick={closeDropdown}>Share a Book</Link></li>
                                <div className="divider my-1"></div>
                                <li><button onClick={handleSignOut} className="text-error">Sign Out</button></li>
                            </ul>
                        </div>
                    ) : (
                        <>
                            <Link to="/signin" className="btn btn-ghost hidden sm:inline-flex">Sign In</Link>
                            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
