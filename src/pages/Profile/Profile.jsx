import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    bio: '',
    location: '',
    avatar: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/sign-in');
      return;
    }
    fetchProfile();
  }, [user, token]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('http://localhost:8080/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('http://localhost:8080/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profile.name,
          bio: profile.bio,
          location: profile.location,
          avatar: profile.avatar
        })
      });

      if (res.ok) {
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to update profile');
      }
    } catch (err) {
      setError('Error updating profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Profile Header */}
        <div className="card bg-white shadow-lg mb-6">
          <div className="card-body">
            <div className="flex items-center gap-4 mb-6">
              {profile.avatar ? (
                <img 
                  src={profile.avatar} 
                  alt={profile.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-3xl text-white font-bold">
                    {profile.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold">{profile.name}</h1>
                <p className="text-gray-600">{profile.email}</p>
                {profile.location && (
                  <p className="text-sm text-gray-500 mt-1">📍 {profile.location}</p>
                )}
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn btn-primary"
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {profile.bio && !isEditing && (
              <p className="text-gray-700 mb-4">{profile.bio}</p>
            )}

            {/* Edit Form */}
            {isEditing && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Name</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleInputChange}
                    className="input input-bordered"
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Bio</span>
                  </label>
                  <textarea
                    name="bio"
                    value={profile.bio}
                    onChange={handleInputChange}
                    className="textarea textarea-bordered h-24"
                    placeholder="Tell others about yourself..."
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Location</span>
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={profile.location}
                    onChange={handleInputChange}
                    className="input input-bordered"
                    placeholder="City, Country"
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Avatar URL</span>
                  </label>
                  <input
                    type="text"
                    name="avatar"
                    value={profile.avatar}
                    onChange={handleInputChange}
                    className="input input-bordered"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>

                {error && (
                  <div className="alert alert-error">
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="alert alert-success">
                    <span>{success}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="card bg-white shadow">
            <div className="card-body text-center">
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-sm text-gray-600">Posts</div>
            </div>
          </div>
          <div className="card bg-white shadow">
            <div className="card-body text-center">
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-sm text-gray-600">Followers</div>
            </div>
          </div>
          <div className="card bg-white shadow">
            <div className="card-body text-center">
              <div className="text-3xl font-bold text-primary">0</div>
              <div className="text-sm text-gray-600">Following</div>
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => navigate('/profile/posts')}
            className="btn btn-outline flex-1"
          >
            My Posts
          </button>
          <button
            onClick={() => navigate('/profile/create-post')}
            className="btn btn-primary flex-1"
          >
            + Create Post
          </button>
        </div>
      </div>
    </div>
  );
}
