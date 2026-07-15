import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Key,
  Shield,
  Webhook,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Zap,
  Globe,
  ScrollText,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { formatTimeAgo, getStatusCodeClass } from '../utils/formatters';
import '../styles/dashboard.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.tenantId) return;
    const fetchLogs = async () => {
      try {
        const res = await api.get(`/api/tenants/${user.tenantId}/logs`);
        setLogs(res.data || []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [user?.tenantId]);

  // Compute stats from logs
  const stats = useMemo(() => {
    const total = logs.length;
    const blocked = logs.filter((l) => l.statusCode >= 400).length;
    const successful = logs.filter((l) => l.statusCode >= 200 && l.statusCode < 400).length;
    return { total, blocked, successful };
  }, [logs]);

  // Chart data — group logs by hour for the last 24 hours
  const chartData = useMemo(() => {
    const now = new Date();
    const hours = [];
    for (let i = 23; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(d.getHours() - i, 0, 0, 0);
      const label = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const count = logs.filter((l) => {
        const logDate = new Date(l.createdAt);
        return logDate >= d && logDate < new Date(d.getTime() + 3600000);
      }).length;
      const blocked = logs.filter((l) => {
        const logDate = new Date(l.createdAt);
        return (
          logDate >= d &&
          logDate < new Date(d.getTime() + 3600000) &&
          l.statusCode >= 400
        );
      }).length;
      hours.push({ time: label, requests: count, blocked });
    }
    return hours;
  }, [logs]);

  const recentLogs = logs.slice(0, 6);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name || 'User'}. Here's your API overview.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card blue stagger-1">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <Activity size={20} />
            </div>
            <span className="stat-card-label">Total Requests</span>
          </div>
          <div className="stat-card-value">{stats.total.toLocaleString()}</div>
        </div>

        <div className="stat-card green stagger-2">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <ArrowUpRight size={20} />
            </div>
            <span className="stat-card-label">Successful</span>
          </div>
          <div className="stat-card-value">{stats.successful.toLocaleString()}</div>
        </div>

        <div className="stat-card red stagger-3">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <Shield size={20} />
            </div>
            <span className="stat-card-label">Blocked / Errors</span>
          </div>
          <div className="stat-card-value">{stats.blocked.toLocaleString()}</div>
        </div>

        <div className="stat-card purple stagger-4">
          <div className="stat-card-header">
            <div className="stat-card-icon">
              <Zap size={20} />
            </div>
            <span className="stat-card-label">Success Rate</span>
          </div>
          <div className="stat-card-value">
            {stats.total > 0 ? ((stats.successful / stats.total) * 100).toFixed(1) : '0'}%
          </div>
        </div>
      </div>

      {/* Request Chart */}
      <div className="chart-container">
        <div className="chart-header">
          <h3 className="chart-title">Request Volume (24h)</h3>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(75, 85, 99, 0.2)" />
            <XAxis
              dataKey="time"
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: '#1f2937',
                border: '1px solid rgba(75, 85, 99, 0.4)',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#f9fafb',
              }}
            />
            <Area
              type="monotone"
              dataKey="requests"
              stroke="#3b82f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorRequests)"
              name="Requests"
            />
            <Area
              type="monotone"
              dataKey="blocked"
              stroke="#ef4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBlocked)"
              name="Blocked"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Grid */}
      <div className="dashboard-grid">
        {/* Recent Activity */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Recent Activity</h3>
            <Link to="/logs" className="dashboard-card-link">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          <div className="activity-list">
            {loading ? (
              <div className="spinner-container">
                <div className="spinner spinner-md" />
              </div>
            ) : recentLogs.length === 0 ? (
              <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: 'var(--space-8) 0' }}>
                No requests yet. Send traffic through your API to see activity.
              </p>
            ) : (
              recentLogs.map((log, i) => (
                <div key={log.id || i} className="activity-item">
                  <span className={`activity-method ${log.method || 'GET'}`}>
                    {log.method || 'GET'}
                  </span>
                  <span className="activity-path">{log.path || log.requestPath || '/'}</span>
                  <span className={`activity-status status-code ${getStatusCodeClass(log.statusCode)}`}>
                    {log.statusCode || '—'}
                  </span>
                  <span className="activity-time">{formatTimeAgo(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Quick Actions</h3>
          </div>
          <div className="quick-actions">
            <Link to="/api-keys" className="quick-action">
              <div className="quick-action-icon" style={{ background: 'var(--accent-blue-light)', color: 'var(--accent-blue)' }}>
                <Key size={18} />
              </div>
              <div className="quick-action-text">
                <div className="quick-action-title">Manage API Keys</div>
                <div className="quick-action-desc">View and manage your API authentication keys</div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
            </Link>
            <Link to="/ip-rules" className="quick-action">
              <div className="quick-action-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                <Shield size={18} />
              </div>
              <div className="quick-action-text">
                <div className="quick-action-title">Configure IP Rules</div>
                <div className="quick-action-desc">Whitelist or blacklist IP addresses</div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
            </Link>
            <Link to="/webhooks" className="quick-action">
              <div className="quick-action-icon" style={{ background: 'var(--accent-purple-light)', color: 'var(--accent-purple)' }}>
                <Webhook size={18} />
              </div>
              <div className="quick-action-text">
                <div className="quick-action-title">Setup Webhooks</div>
                <div className="quick-action-desc">Configure event notifications to your endpoints</div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
            </Link>
            <Link to="/logs" className="quick-action">
              <div className="quick-action-icon" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
                <ScrollText size={18} />
              </div>
              <div className="quick-action-text">
                <div className="quick-action-title">View Request Logs</div>
                <div className="quick-action-desc">Browse full audit trail of API traffic</div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
