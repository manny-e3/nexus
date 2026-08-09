import { useState, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth, type User } from '../contexts/AuthContext';
import FollowButton from '../components/FollowButton';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Account {
  id: number;
  name: string;
  email: string;
  bio: string;
  headline: string;
  followers_count: number;
  following_count: number;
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

export default function Profile() {
  const { user: authUser, setUser } = useAuth();

  const [account, setAccount]   = useState<Account | null>(null);
  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [following, setFollowing] = useState<FollowUser[]>([]);
  const [tab, setTab]           = useState<Tab>('about');
  const [editing, setEditing]   = useState(false);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');

  // Edit form state (initialised after fetch)
  const [editName,     setEditName]     = useState('');
  const [editHeadline, setEditHeadline] = useState('');
  const [editBio,      setEditBio]      = useState('');

  useEffect(() => {
    Promise.all([
      api.get<{ account: Account }>('/api/account'),
      api.get<{ users: FollowUser[] }>(`/api/users/${authUser!.id}/followers`),
      api.get<{ users: FollowUser[] }>(`/api/users/${authUser!.id}/following`),
    ])
      .then(([accRes, followersRes, followingRes]) => {
        const a = accRes.account;
        setAccount(a);
        setFollowers(followersRes.users);
        setFollowing(followingRes.users);
        // Seed edit fields
        setEditName(a.name);
        setEditHeadline(a.headline ?? '');
        setEditBio(a.bio ?? '');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [authUser]);

  const startEditing = () => {
    setEditing(true);
    setSuccess('');
    setError('');
  };

  const cancelEditing = () => {
    if (!account) return;
    setEditing(false);
    // Reset form to current values
    setEditName(account.name);
    setEditHeadline(account.headline ?? '');
    setEditBio(account.bio ?? '');
    setError('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await api.put<{ account: Account }>('/api/account', {
        name: editName,
        headline: editHeadline,
        bio: editBio,
      });
      setAccount(res.account);
      // Also update the global auth user's name (used in Navbar)
      setUser((prev: User | null) =>
        prev ? { ...prev, name: res.account.name } : prev,
      );
      setEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !account) {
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
          <div className="profile-hero-top">
            <div className="avatar avatar-xl pulse-glow">
              {getInitials(account.name)}
            </div>

            <div className="profile-hero-meta">
              <h1 className="profile-hero-name">{account.name}</h1>
              <p className="profile-hero-headline">
                {account.headline || (
                  <span style={{ color: 'var(--text-muted)' }}>
                    No headline set
                  </span>
                )}
              </p>
              {account.bio && (
                <p className="profile-hero-bio">{account.bio}</p>
              )}
            </div>

            <button
              id="edit-profile-btn"
              className="btn btn-ghost"
              onClick={startEditing}
              disabled={editing}
            >
              <svg
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Profile
            </button>
          </div>

          {/* Stats */}
          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-value">{Number(account.followers_count)}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{Number(account.following_count)}</span>
              <span className="stat-label">Following</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{new Date(account.created_at).getFullYear()}</span>
              <span className="stat-label">Member Since</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────────────────── */}
      <div className="profile-content">
        {success && (
          <div className="alert-success" role="status" style={{ marginBottom: 20 }}>
            {success}
          </div>
        )}

        {/* ── Edit form ─────────────────────────────────────────────────── */}
        {editing ? (
          <form
            id="edit-profile-form"
            className="glass-card"
            style={{ padding: 28 }}
            onSubmit={handleSave}
          >
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 4 }}>
              Edit Profile
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>
              Update your account information below
            </p>
            <div className="divider" style={{ marginBottom: 20 }} />

            <div className="edit-form">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-name">
                  Full Name
                </label>
                <input
                  id="edit-name"
                  className="form-input"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-headline">
                  Headline
                </label>
                <input
                  id="edit-headline"
                  className="form-input"
                  type="text"
                  placeholder="e.g. Senior Engineer at Acme Corp"
                  value={editHeadline}
                  onChange={(e) => setEditHeadline(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-bio">
                  Bio
                </label>
                <textarea
                  id="edit-bio"
                  className="form-input"
                  placeholder="Tell people about yourself…"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                />
              </div>

              {error && (
                <div className="alert-error" role="alert">
                  {error}
                </div>
              )}

              <div className="edit-form-actions">
                <button
                  id="cancel-edit-btn"
                  type="button"
                  className="btn btn-ghost"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
                <button
                  id="save-profile-btn"
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <span className="spinner" style={{ width: 15, height: 15 }} />
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <>
            {/* ── Tabs ─────────────────────────────────────────────────── */}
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
                Followers ({Number(account.followers_count)})
              </button>
              <button
                id="tab-following"
                role="tab"
                aria-selected={tab === 'following'}
                className={`profile-tab ${tab === 'following' ? 'active' : ''}`}
                onClick={() => setTab('following')}
              >
                Following ({Number(account.following_count)})
              </button>
            </div>

            {/* ── About tab ────────────────────────────────────────────── */}
            {tab === 'about' && (
              <div className="fade-in">
                <div className="glass-card info-card">
                  <p className="info-card-label">Account Details</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="info-row">
                      <span className="info-key">Email</span>
                      <span className="info-val">{account.email}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-key">Headline</span>
                      <span className={`info-val ${!account.headline ? 'muted' : ''}`}>
                        {account.headline || 'Not set'}
                      </span>
                    </div>
                    <div className="info-row">
                      <span className="info-key">Bio</span>
                      <span className={`info-val ${!account.bio ? 'muted' : ''}`}>
                        {account.bio || 'Not set'}
                      </span>
                    </div>
                    <div className="info-row">
                      <span className="info-key">Joined</span>
                      <span className="info-val">{formatDate(account.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Followers / Following tabs ────────────────────────────── */}
            {(tab === 'followers' || tab === 'following') && (
              <div className="fade-in">
                {activeList.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      {tab === 'followers' ? '👥' : '🔗'}
                    </div>
                    <h2 className="empty-state-title">
                      No {tab} yet
                    </h2>
                    <p className="empty-state-text">
                      {tab === 'followers'
                        ? 'No one is following you yet — share your profile!'
                        : "You're not following anyone yet. Visit Discover to connect."}
                    </p>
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
                        <FollowButton
                          userId={u.id}
                          isFollowing={u.is_following}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
