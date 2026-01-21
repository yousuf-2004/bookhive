import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function BrowsePosts() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    postType: '',
    condition: '',
    genre: ''
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('http://localhost:8080/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data || []);
      }
    } catch (err) {
      setError('Failed to load posts: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredPosts = () => {
    return posts.filter(post => {
      if (filters.postType && post.postType !== filters.postType) return false;
      if (filters.condition && post.condition !== filters.condition) return false;
      if (filters.genre && post.genre !== filters.genre) return false;
      return true;
    });
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleViewProfile = (userId) => {
    navigate(`/user/${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 py-12 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  const filteredPosts = getFilteredPosts();

  return (
    <div className="min-h-screen bg-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Browse Books</h1>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="card bg-white shadow-lg mb-8">
          <div className="card-body">
            <h2 className="text-lg font-bold mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Post Type</span>
                </label>
                <select
                  value={filters.postType}
                  onChange={(e) => handleFilterChange('postType', e.target.value)}
                  className="select select-bordered"
                >
                  <option value="">All Types</option>
                  <option value="lend">Lend</option>
                  <option value="sell">Sell</option>
                  <option value="donate">Donate</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Condition</span>
                </label>
                <select
                  value={filters.condition}
                  onChange={(e) => handleFilterChange('condition', e.target.value)}
                  className="select select-bordered"
                >
                  <option value="">All Conditions</option>
                  <option value="new">New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Genre</span>
                </label>
                <select
                  value={filters.genre}
                  onChange={(e) => handleFilterChange('genre', e.target.value)}
                  className="select select-bordered"
                >
                  <option value="">All Genres</option>
                  <option value="fiction">Fiction</option>
                  <option value="non-fiction">Non-Fiction</option>
                  <option value="mystery">Mystery</option>
                  <option value="romance">Romance</option>
                  <option value="sci-fi">Sci-Fi</option>
                  <option value="fantasy">Fantasy</option>
                  <option value="history">History</option>
                  <option value="biography">Biography</option>
                  <option value="self-help">Self-Help</option>
                  <option value="educational">Educational</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Grid */}
        {filteredPosts.length === 0 ? (
          <div className="card bg-white shadow-lg">
            <div className="card-body text-center py-12">
              <h3 className="text-2xl font-bold mb-2">No posts found</h3>
              <p className="text-gray-600">Try adjusting your filters or check back later</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map(post => (
              <div key={post.id} className="card bg-white shadow-lg hover:shadow-xl transition">
                <figure className="h-48 bg-gray-100 overflow-hidden">
                  {post.image ? (
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-300">
                      <span className="text-gray-600">No Image</span>
                    </div>
                  )}
                </figure>
                <div className="card-body">
                  <h2 className="card-title text-lg">{post.title}</h2>
                  <p className="text-sm text-gray-600 line-clamp-2">{post.description}</p>
                  
                  <div className="flex gap-2 flex-wrap my-2">
                    <div className="badge badge-primary">{post.postType}</div>
                    {post.genre && <div className="badge badge-secondary text-xs">{post.genre}</div>}
                    <div className="badge badge-accent text-xs">{post.condition}</div>
                  </div>

                  {/* User Info */}
                  <div className="divider my-2"></div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {post.user?.avatar ? (
                        <img
                          src={post.user.avatar}
                          alt={post.user.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                          {post.user?.name?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold">{post.user?.name}</p>
                        {post.user?.location && (
                          <p className="text-xs text-gray-500">📍 {post.user.location}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="card-actions gap-2">
                    <button
                      onClick={() => handleViewProfile(post.user?.id)}
                      className="btn btn-sm btn-ghost flex-1"
                    >
                      View Profile
                    </button>
                    <button className="btn btn-sm btn-primary flex-1">
                      {post.postType === 'lend' ? 'Request' : 'Contact'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
