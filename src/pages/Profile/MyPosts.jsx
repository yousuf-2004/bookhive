import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function MyPosts() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    if (!user) {
      navigate('/sign-in');
      return;
    }
    fetchPosts();
  }, [user, token]);

  const fetchPosts = async () => {
    try {
      const res = await fetch('http://localhost:8080/my-posts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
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

  const handleDelete = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const res = await fetch(`http://localhost:8080/posts/${postId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setPosts(posts.filter(p => p.id !== postId));
        }
      } catch (err) {
        console.error('Failed to delete post:', err);
      }
    }
  };

  const handleEditStart = (post) => {
    setEditingId(post.id);
    setEditFormData({
      title: post.title,
      description: post.description,
      genre: post.genre,
      condition: post.condition,
      postType: post.postType,
      image: post.image
    });
  };

  const handleEditChange = (field, value) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditSubmit = async (postId) => {
    try {
      const res = await fetch(`http://localhost:8080/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        fetchPosts();
        setEditingId(null);
      }
    } catch (err) {
      console.error('Failed to update post:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 py-12 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Posts</h1>
          <button
            onClick={() => navigate('/profile/create-post')}
            className="btn btn-primary"
          >
            + New Post
          </button>
        </div>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {posts.length === 0 ? (
          <div className="card bg-white shadow-lg">
            <div className="card-body text-center py-12">
              <h3 className="text-2xl font-bold mb-2">No posts yet</h3>
              <p className="text-gray-600 mb-4">Start sharing books with the community!</p>
              <button
                onClick={() => navigate('/profile/create-post')}
                className="btn btn-primary w-full"
              >
                Create Your First Post
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {posts.map(post => (
              <div key={post.id} className="card bg-white shadow-lg">
                <div className="card-body">
                  {editingId === post.id ? (
                    // Edit Mode
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editFormData.title}
                        onChange={(e) => handleEditChange('title', e.target.value)}
                        className="input input-bordered"
                        placeholder="Book title"
                      />
                      <textarea
                        value={editFormData.description}
                        onChange={(e) => handleEditChange('description', e.target.value)}
                        className="textarea textarea-bordered"
                        placeholder="Description"
                      />
                      <select
                        value={editFormData.postType}
                        onChange={(e) => handleEditChange('postType', e.target.value)}
                        className="select select-bordered"
                      >
                        <option value="lend">Lend</option>
                        <option value="sell">Sell</option>
                        <option value="donate">Donate</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditSubmit(post.id)}
                          className="btn btn-sm btn-success"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="btn btn-sm btn-ghost"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <div className="flex gap-4">
                      {post.image && (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-24 h-32 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <h2 className="text-xl font-bold">{post.title}</h2>
                        <p className="text-sm text-gray-600">{post.description}</p>
                        <div className="flex gap-2 mt-3 flex-wrap">
                          <div className="badge badge-primary">{post.postType}</div>
                          {post.genre && <div className="badge badge-secondary">{post.genre}</div>}
                          <div className="badge badge-accent">{post.condition}</div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Posted {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditStart(post)}
                          className="btn btn-sm btn-ghost"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="btn btn-sm btn-error text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
