import { useState, useEffect, useMemo } from 'react';
import { ScrollText, Search } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { formatDateTime, getStatusCodeClass } from '../utils/formatters';
import '../styles/tables.css';

export default function LogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        !search ||
        (log.path || log.requestPath || '').toLowerCase().includes(search.toLowerCase()) ||
        (log.method || '').toLowerCase().includes(search.toLowerCase()) ||
        String(log.statusCode || '').includes(search);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === '2xx' && log.statusCode >= 200 && log.statusCode < 300) ||
        (statusFilter === '4xx' && log.statusCode >= 400 && log.statusCode < 500) ||
        (statusFilter === '5xx' && log.statusCode >= 500);

      return matchesSearch && matchesStatus;
    });
  }, [logs, search, statusFilter]);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Request Logs</h1>
          <p className="page-subtitle">Full audit trail of all API traffic through FlowGuard</p>
        </div>
      </div>

      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">{filtered.length} entries</div>
          <div className="data-table-actions">
            <div className="chart-filters">
              {['all', '2xx', '4xx', '5xx'].map((f) => (
                <button
                  key={f}
                  className={`chart-filter-btn${statusFilter === f ? ' active' : ''}`}
                  onClick={() => setStatusFilter(f)}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
            <div className="data-table-search">
              <Search size={16} className="data-table-search-icon" />
              <input
                type="text"
                placeholder="Search path, method, or status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="logs-search"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner spinner-md" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ScrollText size={28} />
            </div>
            <h3 className="empty-state-title">No logs found</h3>
            <p className="empty-state-description">
              {search || statusFilter !== 'all'
                ? 'No logs match your current filters. Try adjusting your search.'
                : 'Request logs will appear here once traffic flows through your API gateway.'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Method</th>
                <th>Path</th>
                <th>Status</th>
                <th>IP Address</th>
                <th>Response Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => (
                <tr key={log.id || i}>
                  <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td>
                    <span className={`method-badge ${log.method || 'GET'}`}>
                      {log.method || 'GET'}
                    </span>
                  </td>
                  <td>
                    <span className="mono" style={{ color: 'var(--text-primary)' }}>
                      {log.path || log.requestPath || '/'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-code ${getStatusCodeClass(log.statusCode)}`}>
                      {log.statusCode || '—'}
                    </span>
                  </td>
                  <td>
                    <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                      {log.clientIp || log.ipAddress || '—'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {log.responseTime != null ? `${log.responseTime}ms` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {filtered.length > 0 && (
          <div className="data-table-footer">
            <span>Showing {filtered.length} of {logs.length} log entries</span>
          </div>
        )}
      </div>
    </div>
  );
}
