import { createBrowserRouter } from 'react-router';
import Root from '../pages/Root/Root';
import ErrorPage from '../pages/ErrorPage/ErrorPage';
import Home from '../pages/Home/Home';
import About from '../pages/About/About';
import BookDetails from '../pages/BookDetails/BookDetails';
import Watchlist from '../pages/Watchlist/Watchlist';
import SignIn from '../pages/SignIn/SignIn';
import SignUp from '../pages/SignUp/SignUp';
import PagesToRead from '../pages/PagesToRead/PagesToRead';
import Profile from '../pages/Profile/Profile';
import CreatePost from '../pages/Profile/CreatePost';
import MyPosts from '../pages/Profile/MyPosts';
import BrowsePosts from '../pages/Profile/BrowsePosts';
import UserProfile from '../pages/Profile/UserProfile';
import { RequireAuth } from '../components/common/ui';
import { getBook, getBooks } from '../lib/api';

const protect = (element) => <RequireAuth>{element}</RequireAuth>;

export const router = createBrowserRouter([
    {
        path: '/',
        Component: Root,
        errorElement: <ErrorPage />,
        children: [
            { index: true, loader: getBooks, Component: Home },
            { path: 'about', Component: About },
            { path: 'book-details/:id', loader: ({ params }) => getBook(params.id), Component: BookDetails, errorElement: <ErrorPage /> },
            { path: 'listed-books', element: protect(<Watchlist />) },
            { path: 'pages-to-read', element: protect(<PagesToRead />) },
            { path: 'signin', Component: SignIn },
            { path: 'signup', Component: SignUp },
            { path: 'browse-posts', Component: BrowsePosts },
            { path: 'user/:userId', Component: UserProfile },
            { path: 'profile', element: protect(<Profile />) },
            { path: 'profile/create-post', element: protect(<CreatePost />) },
            { path: 'profile/posts', element: protect(<MyPosts />) },
            { path: '*', element: <ErrorPage notFound /> },
        ],
    },
]);
