import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  ShieldCheck,
  Activity,
  Globe,
  Key as KeyIcon,
  AlertCircle,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import '../styles/auth.css';

export default function SignupPage() {
  const { signup, login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    upstreamUrl: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKeyData, setApiKeyData] = useState(null);
  const [copied, setCopied] = useState(false);

  if (isAuthenticated && !apiKeyData) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await signup(form);
      setApiKeyData(data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Signup failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (apiKeyData?.apiKey) {
      await navigator.clipboard.writeText(apiKeyData.apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleContinue = async () => {
    try {
      await login(form.email, form.password);
      navigate('/dashboard', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="auth-page">
      {/* Branding Panel */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo">
            <div className="auth-brand-logo-icon">
              <Zap size={28} />
            </div>
            <span className="auth-brand-logo-text">FlowGuard</span>
          </div>
          <p className="auth-brand-tagline">
            Enterprise-grade API Gateway & Rate Limiter for modern applications
          </p>
          <div className="auth-brand-features">
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon blue">
                <Activity size={16} />
              </div>
              <span>Real-time rate limiting with multiple strategies</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon cyan">
                <ShieldCheck size={16} />
              </div>
              <span>IP whitelisting & blacklisting controls</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon purple">
                <Globe size={16} />
              </div>
              <span>Transparent upstream proxy with circuit breaker</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon green">
                <KeyIcon size={16} />
              </div>
              <span>Secure API key management & audit logging</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          {!apiKeyData ? (
            <>
              <h2 className="auth-form-title">Create your account</h2>
              <p className="auth-form-subtitle">Start protecting your APIs in minutes</p>

              {error && (
                <div className="auth-form-error" style={{ marginBottom: 'var(--space-4)' }}>
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-name">Name</label>
                  <input
                    id="signup-name"
                    className="form-input"
                    type="text"
                    placeholder="Your name or organization"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-email">Email address</label>
                  <input
                    id="signup-email"
                    className="form-input"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    autoComplete="email"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-password">Password</label>
                  <input
                    id="signup-password"
                    className="form-input"
                    type="password"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-upstream">Upstream URL</label>
                  <input
                    id="signup-upstream"
                    className="form-input"
                    type="url"
                    placeholder="https://api.yourservice.com"
                    value={form.upstreamUrl}
                    onChange={(e) => setForm({ ...form, upstreamUrl: e.target.value })}
                    required
                  />
                  <span className="input-hint" style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    The backend URL that FlowGuard will proxy requests to
                  </span>
                </div>
                <button
                  type="submit"
                  className="auth-form-submit"
                  disabled={loading}
                  id="signup-submit-btn"
                >
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              <div className="auth-form-footer">
                Already have an account? <Link to="/login">Sign in</Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="auth-form-title">Account created! 🎉</h2>
              <p className="auth-form-subtitle">
                Your FlowGuard account is ready. Here's your API key.
              </p>

              <div className="api-key-reveal">
                <div className="api-key-reveal-title">
                  <AlertTriangle size={18} />
                  Your API Key
                </div>
                <p className="api-key-reveal-warning">
                  Save this key now — it won't be shown again. You'll need it to authenticate
                  API requests through FlowGuard.
                </p>
                <div className="api-key-reveal-box">
                  <span className="api-key-reveal-value">{apiKeyData.apiKey}</span>
                  <button
                    className={`api-key-copy-btn${copied ? ' copied' : ''}`}
                    onClick={handleCopy}
                    title="Copy to clipboard"
                    id="copy-api-key-btn"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>

              <button
                className="auth-form-submit"
                onClick={handleContinue}
                style={{ marginTop: 'var(--space-6)', width: '100%' }}
                id="continue-to-dashboard-btn"
              >
                Continue to Dashboard →
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
