import { useEffect } from 'react';
import { Outlet, useLocation, useNavigation } from 'react-router';
import Navbar from '../../components/Header/Navbar';
import Footer from '../../components/Footer/Footer';

const Root = () => {
    const { pathname } = useLocation();
    const navigation = useNavigation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            {navigation.state === 'loading' && (
                <progress className="progress progress-primary w-full h-1 fixed top-0 z-50 rounded-none" aria-label="Loading page"></progress>
            )}
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default Root;
