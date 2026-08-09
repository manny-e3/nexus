import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

type Tab = 'login' | 'register';

const FEATURES = [
  {
    icon: '🔒',
    title: 'Secure sessions',
    desc: 'JWT in httpOnly cookies — safe by design',
  },
  {
    icon: '⚡',
    title: 'Instant connections',
    desc: 'Follow / unfollow with live count updates',
  },
  {
    icon: '✨',
    title: 'Rich profiles',
    desc: 'Showcase your headline, bio, and network',
  },
];

export default function Auth() {
  const [tab, setTab] = useState<Tab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const switchTab = (t: Tab) => {
    setTab(t);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        if (name.trim().length < 2) {
          setError('Please enter your full name (at least 2 characters)');
          return;
        }
        await register(name.trim(), email, password);
      }
      navigate('/feed');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <aside className="auth-hero">
        <div className="auth-hero-content">
          {/* Logo */}
          <div className="auth-hero-logo">
            <div className="auth-hero-logo-icon">N</div>
            <span className="auth-hero-logo-text">Nexus</span>
          </div>

          {/* Headline */}
          <h1 className="auth-hero-title">
            Connect with{' '}
            <span className="gradient-text">people who matter</span>
          </h1>
          <p className="auth-hero-subtitle">
            A professional micro-network. Follow thought leaders, share your
            expertise, and build meaningful connections — all in one place.
          </p>

          {/* Feature list */}
          <div className="auth-feature-list">
            {FEATURES.map((f) => (
              <div key={f.title} className="auth-feature-item">
                <div className="auth-feature-icon" aria-hidden>
                  {f.icon}
                </div>
                <div>
                  <p className="auth-feature-title">{f.title}</p>
                  <p className="auth-feature-desc">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Form panel ───────────────────────────────────────────────────── */}
      <main className="auth-form-panel">
        <div className="auth-form-wrapper">
          <h2 className="auth-form-title">
            {tab === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="auth-form-sub">
            {tab === 'login'
              ? 'Sign in to your Nexus account.'
              : 'Join Nexus and start connecting.'}
          </p>

          {/* Tabs */}
          <div className="auth-tabs" role="tablist">
            <button
              id="tab-login"
              role="tab"
              aria-selected={tab === 'login'}
              className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => switchTab('login')}
            >
              Sign In
            </button>
            <button
              id="tab-register"
              role="tab"
              aria-selected={tab === 'register'}
              className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => switchTab('register')}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form
            id="auth-form"
            className="auth-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label" htmlFor="input-name">
                  Full name
                </label>
                <input
                  id="input-name"
                  className="form-input"
                  type="text"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="input-email">
                Email address
              </label>
              <input
                id="input-email"
                className="form-input"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-password">
                Password
              </label>
              <input
                id="input-password"
                className="form-input"
                type="password"
                placeholder={tab === 'register' ? 'At least 8 characters' : '••••••••'}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert-error" role="alert">
                {error}
              </div>
            )}

            <button
              id="auth-submit-btn"
              className="btn btn-primary btn-full btn-lg"
              type="submit"
              disabled={loading}
              style={{ marginTop: 6 }}
            >
              {loading ? (
                <span className="spinner" />
              ) : tab === 'login' ? (
                'Sign In →'
              ) : (
                'Create Account →'
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
