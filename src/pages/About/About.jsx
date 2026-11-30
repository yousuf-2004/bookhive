import { Link } from 'react-router';
import { FiBarChart2, FiBookOpen, FiHeart, FiUsers } from 'react-icons/fi';

const features = [
    { icon: FiBookOpen, title: 'Discover', text: 'Browse a curated collection with search, categories and sorting to find your next favourite.' },
    { icon: FiHeart, title: 'Track', text: 'Keep separate Read, Wishlist and Borrowed lists that sync to your account on every device.' },
    { icon: FiBarChart2, title: 'Visualise', text: 'See how many pages you have read and which books are the longest on your lists.' },
    { icon: FiUsers, title: 'Share', text: 'Lend, sell or donate your own books and connect with readers in your community.' },
];

const About = () => (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto">
            <span className="badge badge-primary badge-soft">About BookHive</span>
            <h1 className="text-4xl md:text-5xl font-bold mt-4">A home for every reader</h1>
            <p className="text-lg text-base-content/70 mt-5">
                BookHive brings book discovery, reading tracking and community book sharing together in one simple place,
                so you can spend less time organising and more time reading.
            </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
            {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="card bg-base-100 border border-base-300">
                    <div className="card-body">
                        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl">
                            <Icon />
                        </div>
                        <h2 className="card-title mt-2">{title}</h2>
                        <p className="text-base-content/70">{text}</p>
                    </div>
                </div>
            ))}
        </div>

        <div className="rounded-box bg-neutral text-neutral-content text-center p-10 md:p-14 mt-16">
            <h2 className="text-3xl font-bold">Ready to start your shelf?</h2>
            <p className="mt-3 text-neutral-content/70">Create a free account and add your first book in seconds.</p>
            <div className="flex flex-wrap justify-center gap-3 mt-7">
                <Link to="/signup" className="btn btn-primary">Create account</Link>
                <Link to="/browse-posts" className="btn btn-outline border-neutral-content/30 text-neutral-content">Explore the community</Link>
            </div>
        </div>
    </div>
);

export default About;
