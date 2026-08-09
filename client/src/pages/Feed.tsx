import { useState, useEffect } from 'react';
import { api } from '../api';
import UserCard, { type UserCardData } from '../components/UserCard';

export default function Feed() {
  const [users, setUsers] = useState<UserCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ users: UserCardData[] }>('/api/users')
      .then((res) => setUsers(res.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleFollowChange = (id: number, isFollowing: boolean) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, is_following: isFollowing } : u)),
    );
  };

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  return (
    <main className="page">
      <div className="container">
        <div className="feed-header">
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">
              Discover{' '}
              <span className="gradient-text">Professionals</span>
            </h1>
            <p className="page-subtitle">
              Find and connect with people across your network
            </p>
          </div>
          <span className="feed-count">
            {users.length} member{users.length !== 1 ? 's' : ''}
          </span>
        </div>

        {users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h2 className="empty-state-title">No other members yet</h2>
            <p className="empty-state-text">
              Invite friends and colleagues to join Nexus
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {users.map((u) => (
              <UserCard key={u.id} user={u} onFollowChange={handleFollowChange} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
