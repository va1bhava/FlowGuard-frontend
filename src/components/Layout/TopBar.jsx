import { useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/api-keys': 'API Keys',
  '/ip-rules': 'IP Rules',
  '/logs': 'Request Logs',
  '/webhooks': 'Webhooks',
  '/settings': 'Settings',
};

export default function TopBar() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="topbar" id="topbar">
      <div className="topbar-left">
        <h1 className="topbar-page-title">{title}</h1>
      </div>
      <div className="topbar-right">
        <button className="topbar-btn" title="Notifications" id="topbar-notifications-btn">
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
}
