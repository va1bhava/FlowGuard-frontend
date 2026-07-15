import { useAuth } from '../hooks/useAuth';
import { Key, AlertTriangle, Clock } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import '../styles/pages.css';

export default function ApiKeysPage() {
  const { user } = useAuth();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">API Keys</h1>
          <p className="page-subtitle">Manage your API authentication keys</p>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="api-key-banner">
        <AlertTriangle size={20} className="api-key-banner-icon" />
        <div className="api-key-banner-text">
          <strong>API keys are shown only once</strong> — during account creation. For security,
          FlowGuard stores only a SHA-256 hash. If you've lost your key, you'll need to contact
          support or re-create your account.
        </div>
      </div>

      {/* API Key Card */}
      <div className="api-keys-grid">
        <div className="api-key-card stagger-1">
          <div className="api-key-card-header">
            <div className="api-key-card-name">
              <Key size={18} style={{ color: 'var(--accent-blue)' }} />
              Default Key
            </div>
            <span className="status-badge success">
              <span className="status-badge-dot" />
              Active
            </span>
          </div>
          <div className="api-key-card-prefix">
            fg_live••••••••••••••••
          </div>
          <div className="api-key-card-meta">
            <div className="api-key-meta-item">
              <Clock size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              Created: <strong>{formatDate(user?.createdAt) || 'On signup'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div style={{
        marginTop: 'var(--space-8)',
        padding: 'var(--space-6)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-secondary)',
        borderRadius: 'var(--radius-xl)',
        animation: 'fadeInUp 0.4s ease 0.15s forwards',
        opacity: 0,
      }}>
        <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
          How API Keys Work
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          <p>
            <strong style={{ color: 'var(--text-primary)' }}>1. Authentication:</strong> Include your API key in the{' '}
            <code style={{ background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px', color: 'var(--accent-cyan)', fontFamily: 'monospace', fontSize: '0.8rem' }}>
              X-API-Key
            </code>{' '}
            request header when sending traffic through FlowGuard.
          </p>
          <p>
            <strong style={{ color: 'var(--text-primary)' }}>2. Rate Limiting:</strong> FlowGuard resolves your tenant from the key and applies your plan's rate limit strategy (Fixed Window, Token Bucket, or Leaky Bucket).
          </p>
          <p>
            <strong style={{ color: 'var(--text-primary)' }}>3. Proxying:</strong> Valid requests are forwarded to your configured upstream URL transparently.
          </p>
        </div>
      </div>
    </div>
  );
}
