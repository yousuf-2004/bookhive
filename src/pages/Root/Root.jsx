import React from 'react';
import Navbar from '../../components/Header/Navbar';
import { Outlet } from 'react-router';
import Footer from '../../components/Footer/Footer';
import SignInModal from '../../components/SignInModal/SignInModal';
import { useAuth } from '../../contexts/AuthContext';

const Root = () => {
    const { user, showAuthModal, setShowAuthModal } = useAuth();

    React.useEffect(() => {
        if (!user) {
            setShowAuthModal(true);
        }
    }, [user, setShowAuthModal]);

    return (
        <div>
            <Navbar></Navbar>
            <Outlet></Outlet>
            <Footer></Footer>
            <SignInModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        </div>
    );
};

export default Root;