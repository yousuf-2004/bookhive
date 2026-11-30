import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import Navbar from '../../components/Header/Navbar';

const ErrorPage = ({ notFound = false }) => {
    const error = useRouteError();
    const status = notFound ? 404 : isRouteErrorResponse(error) ? error.status : error?.status;
    const is404 = notFound || status === 404;

    const title = is404 ? 'Page not found' : 'Something went wrong';
    const message = is404
        ? "The page or book you're looking for doesn't exist or has been moved."
        : error?.message || 'An unexpected error occurred. Please try again.';

    const content = (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-20">
            <p className="font-display text-8xl font-bold text-primary">{is404 ? '404' : 'Oops'}</p>
            <h1 className="text-3xl font-bold mt-4">{title}</h1>
            <p className="text-base-content/70 mt-3 max-w-md">{message}</p>
            <div className="flex gap-3 mt-8">
                <Link to="/" className="btn btn-primary">Back to Home</Link>
                {!is404 && <button onClick={() => window.location.reload()} className="btn btn-outline">Retry</button>}
            </div>
        </div>
    );

    // Rendered inside the layout for unknown routes; standalone when the layout itself failed.
    if (notFound) return content;
    return (
        <div className="min-h-screen">
            <Navbar />
            {content}
        </div>
    );
};

export default ErrorPage;
