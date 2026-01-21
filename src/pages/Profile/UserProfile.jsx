import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      const userRes = await fetch(`http://localhost:8080/users/${userId}`);
      const postsRes = await fetch(`http://localhost:8080/users/${userId}/posts`);
      
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
      }
      
      if (postsRes.ok) {
        const postsData = await postsRes.json();
        setPosts(postsData || []);
      }
    } catch (err) {
      setError('Failed to load user profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 py-12 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-base-200 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="card bg-white shadow-lg">
            <div className="card-body text-center py-12">
              <h3 className="text-2xl font-bold mb-2">User not found</h3>
              <button
                onClick={() => navigate(-1)}
                className="btn btn-primary mt-4"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* User Card */}
        <div className="card bg-white shadow-lg mb-8">
          <div className="card-body">
            <div className="flex items-center gap-4 mb-6">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-3xl text-white font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold">{user.name}</h1>
                {user.location && (
                  <p className="text-gray-600">📍 {user.location}</p>
                )}
              </div>
              <button className="btn btn-primary">
                Follow
              </button>
            </div>

            {user.bio && (
              <p className="text-gray-700 mb-4">{user.bio}</p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-base-100 rounded">
                <div className="text-2xl font-bold text-primary">{posts.length}</div>
                <div className="text-sm text-gray-600">Books Shared</div>
              </div>
              <div className="text-center p-4 bg-base-100 rounded">
                <div className="text-2xl font-bold text-primary">0</div>
                <div className="text-sm text-gray-600">Followers</div>
              </div>
              <div className="text-center p-4 bg-base-100 rounded">
                <div className="text-2xl font-bold text-primary">0</div>
                <div className="text-sm text-gray-600">Following</div>
              </div>
            </div>
          </div>
        </div>

        {/* User's Posts */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Books Shared by {user.name}</h2>
          
          {posts.length === 0 ? (
            <div className="card bg-white shadow-lg">
              <div className="card-body text-center py-12">
                <p className="text-gray-600">This user hasn't shared any books yet</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map(post => (
                <div key={post.id} className="card bg-white shadow-lg hover:shadow-xl transition">
                  <figure className="h-48 bg-gray-100">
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
                    <h3 className="card-title text-lg">{post.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{post.description}</p>
                    
                    <div className="flex gap-2 flex-wrap my-2">
                      <div className="badge badge-primary">{post.postType}</div>
                      {post.genre && <div className="badge badge-secondary text-xs">{post.genre}</div>}
                      <div className="badge badge-accent text-xs">{post.condition}</div>
                    </div>

                    <p className="text-xs text-gray-500">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>

                    <div className="card-actions gap-2 mt-2">
                      <button className="btn btn-sm btn-ghost flex-1">
                        Message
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
    </div>
  );
}
