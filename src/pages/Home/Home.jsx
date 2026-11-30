import { useLoaderData } from 'react-router';
import Banner from '../../components/Banner/Banner';
import Books from '../Books/Books';

const Home = () => {
    const books = useLoaderData();
    return (
        <>
            <Banner books={books} />
            <Books data={books} />
        </>
    );
};

export default Home;
