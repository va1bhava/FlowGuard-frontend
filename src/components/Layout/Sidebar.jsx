import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Key,
  Shield,
  ScrollText,
  Webhook,
  Settings,
  Zap,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard, section: 'main' },
  { label: 'API Keys', path: '/api-keys', icon: Key, section: 'management' },
  { label: 'IP Rules', path: '/ip-rules', icon: Shield, section: 'management' },
  { label: 'Request Logs', path: '/logs', icon: ScrollText, section: 'monitoring' },
  { label: 'Webhooks', path: '/webhooks', icon: Webhook, section: 'monitoring' },
  { label: 'Settings', path: '/settings', icon: Settings, section: 'account' },
];

const sections = {
  main: null,
  management: 'Management',
  monitoring: 'Monitoring',
  account: 'Account',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Group nav items by section
  const grouped = {};
  navItems.forEach((item) => {
    if (!grouped[item.section]) grouped[item.section] = [];
    grouped[item.section].push(item);
  });

  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-header">
        <NavLink to="/dashboard" className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Zap size={22} />
          </div>
          <span className="sidebar-logo-text">FlowGuard</span>
        </NavLink>
      </div>

      <nav className="sidebar-nav">
        {Object.entries(grouped).map(([section, items]) => (
          <div key={section}>
            {sections[section] && (
              <div className="sidebar-section-label">{sections[section]}</div>
            )}
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' active' : ''}`
                }
              >
                <item.icon size={20} className="sidebar-link-icon" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name || 'User'}</div>
            <div className="sidebar-user-plan">{user?.plan || 'Free'} plan</div>
          </div>
          <button
            onClick={logout}
            className="btn-ghost btn-icon"
            title="Logout"
            id="sidebar-logout-btn"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
