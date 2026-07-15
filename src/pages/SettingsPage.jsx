import { User, Mail, CreditCard, Globe, Shield, LogOut, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import '../styles/pages.css';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and preferences</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Account Info */}
        <div className="settings-card stagger-1">
          <h3 className="settings-card-title">
            <User size={18} style={{ color: 'var(--accent-blue)' }} />
            Account Information
          </h3>
          <div className="settings-row">
            <span className="settings-row-label">Name</span>
            <span className="settings-row-value">{user?.name || '—'}</span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Email</span>
            <span className="settings-row-value">{user?.email || '—'}</span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Tenant ID</span>
            <span className="settings-row-value" style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
              {user?.tenantId || '—'}
            </span>
          </div>
        </div>

        {/* Plan & Usage */}
        <div className="settings-card stagger-2">
          <h3 className="settings-card-title">
            <CreditCard size={18} style={{ color: 'var(--accent-purple)' }} />
            Plan & Usage
          </h3>
          <div className="settings-row">
            <span className="settings-row-label">Current Plan</span>
            <span className="settings-row-value">
              <span className="status-badge info" style={{ textTransform: 'capitalize' }}>
                {user?.plan || 'Free'}
              </span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Rate Limit Strategy</span>
            <span className="settings-row-value">Token Bucket</span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Status</span>
            <span className="settings-row-value">
              <span className="status-badge success">
                <span className="status-badge-dot" />
                Active
              </span>
            </span>
          </div>
        </div>

        {/* API Gateway */}
        <div className="settings-card stagger-3">
          <h3 className="settings-card-title">
            <Globe size={18} style={{ color: 'var(--accent-cyan)' }} />
            API Gateway
          </h3>
          <div className="settings-row">
            <span className="settings-row-label">Gateway Endpoint</span>
            <span className="settings-row-value" style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
              http://localhost:8080/*
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Authentication</span>
            <span className="settings-row-value">X-API-Key Header</span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Circuit Breaker</span>
            <span className="settings-row-value">
              <span className="status-badge success">
                <span className="status-badge-dot" />
                Enabled
              </span>
            </span>
          </div>
        </div>

        {/* Security */}
        <div className="settings-card stagger-4">
          <h3 className="settings-card-title">
            <Shield size={18} style={{ color: 'var(--success)' }} />
            Security
          </h3>
          <div className="settings-row">
            <span className="settings-row-label">JWT Authentication</span>
            <span className="settings-row-value">
              <span className="status-badge success">
                <span className="status-badge-dot" />
                Enabled
              </span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Abuse Detection</span>
            <span className="settings-row-value">
              <span className="status-badge success">
                <span className="status-badge-dot" />
                Active
              </span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-row-label">Webhook HMAC</span>
            <span className="settings-row-value">SHA-256</span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="danger-zone stagger-5" style={{ animationName: 'fadeInUp', animationDuration: '0.4s', animationFillMode: 'forwards', opacity: 0 }}>
        <h3 className="danger-zone-title">
          <AlertTriangle size={18} />
          Danger Zone
        </h3>
        <p className="danger-zone-desc">
          Logging out will clear your session. You'll need to sign in again to access your dashboard.
        </p>
        <button className="btn btn-danger" onClick={handleLogout} id="logout-btn">
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  );
}
