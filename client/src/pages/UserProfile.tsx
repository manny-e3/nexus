import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import FollowButton from '../components/FollowButton';

// ── Types ─────────────────────────────────────────────────────────────────────

interface PublicUser {
  id: number;
  name: string;
  bio: string;
  headline: string;
  followers_count: number;
  following_count: number;
  is_following: boolean;
  created_at: string;
}

interface FollowUser {
  id: number;
  name: string;
  headline: string;
  is_following: boolean;
}

type Tab = 'about' | 'followers' | 'following';

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  const [user, setUser]       = useState<PublicUser | null>(null);
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [following, setFollowing] = useState<FollowUser[]>([]);
  const [tab, setTab]         = useState<Tab>('about');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Redirect to own profile if the id matches the logged-in user
    if (String(id) === String(authUser?.id)) {
      navigate('/profile', { replace: true });
      return;
    }

    setLoading(true);
    setTab('about');

    Promise.all([
      api.get<{ user: PublicUser }>(`/api/users/${id}`),
      api.get<{ users: FollowUser[] }>(`/api/users/${id}/followers`),
      api.get<{ users: FollowUser[] }>(`/api/users/${id}/following`),
    ])
      .then(([userRes, followersRes, followingRes]) => {
        setUser(userRes.user);
        setFollowers(followersRes.users);
        setFollowing(followingRes.users);
      })
      .catch(() => navigate('/feed', { replace: true }))
      .finally(() => setLoading(false));
  }, [id, authUser?.id, navigate]);

  const handleFollowChange = (isFollowing: boolean) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            is_following: isFollowing,
            followers_count:
              Number(prev.followers_count) + (isFollowing ? 1 : -1),
          }
        : prev,
    );
  };

  if (loading || !user) {
    return (
      <div className="loading-center">
        <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  const activeList = tab === 'followers' ? followers : following;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <header className="profile-hero">
        <div className="profile-hero-inner">
          <Link to="/feed" className="back-link">
            <svg
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to Discover
          </Link>

          <div className="profile-hero-top">
            <div className="avatar avatar-xl">{getInitials(user.name)}</div>

            <div className="profile-hero-meta">
              <h1 className="profile-hero-name">{user.name}</h1>
              <p className="profile-hero-headline">
                {user.headline || (
                  <span style={{ color: 'var(--text-muted)' }}>
                    No headline
                  </span>
                )}
              </p>
              {user.bio && (
                <p className="profile-hero-bio">{user.bio}</p>
              )}
            </div>

            <FollowButton
              userId={user.id}
              isFollowing={user.is_following}
              onChange={handleFollowChange}
            />
          </div>

          {/* Stats */}
          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-value">{Number(user.followers_count)}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{Number(user.following_count)}</span>
              <span className="stat-label">Following</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">
                {new Date(user.created_at).getFullYear()}
              </span>
              <span className="stat-label">Member Since</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────────────────── */}
      <div className="profile-content">
        <div className="profile-tabs" role="tablist">
          <button
            id="tab-about"
            role="tab"
            aria-selected={tab === 'about'}
            className={`profile-tab ${tab === 'about' ? 'active' : ''}`}
            onClick={() => setTab('about')}
          >
            About
          </button>
          <button
            id="tab-followers"
            role="tab"
            aria-selected={tab === 'followers'}
            className={`profile-tab ${tab === 'followers' ? 'active' : ''}`}
            onClick={() => setTab('followers')}
          >
            Followers ({Number(user.followers_count)})
          </button>
          <button
            id="tab-following"
            role="tab"
            aria-selected={tab === 'following'}
            className={`profile-tab ${tab === 'following' ? 'active' : ''}`}
            onClick={() => setTab('following')}
          >
            Following ({Number(user.following_count)})
          </button>
        </div>

        {/* ── About tab ────────────────────────────────────────────────── */}
        {tab === 'about' && (
          <div className="fade-in">
            <div className="glass-card info-card">
              <p className="info-card-label">Profile Info</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="info-row">
                  <span className="info-key">Bio</span>
                  <span className={`info-val ${!user.bio ? 'muted' : ''}`}>
                    {user.bio || 'No bio provided'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-key">Joined</span>
                  <span className="info-val">{formatDate(user.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Followers / Following tabs ──────────────────────────────── */}
        {(tab === 'followers' || tab === 'following') && (
          <div className="fade-in">
            {activeList.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👥</div>
                <h2 className="empty-state-title">No {tab} yet</h2>
              </div>
            ) : (
              <div className="user-list">
                {activeList.map((u) => (
                  <div key={u.id} className="user-list-item">
                    <div className="user-list-left">
                      <div className="avatar avatar-sm">
                        {getInitials(u.name)}
                      </div>
                      <div>
                        <p className="user-list-name">
                          <Link to={`/users/${u.id}`}>{u.name}</Link>
                        </p>
                        {u.headline && (
                          <p className="user-list-headline">{u.headline}</p>
                        )}
                      </div>
                    </div>
                    <FollowButton userId={u.id} isFollowing={u.is_following} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
