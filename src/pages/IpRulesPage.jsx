import { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, X, Search, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { formatDate } from '../utils/formatters';
import '../styles/tables.css';

export default function IpRulesPage() {
  const { user } = useAuth();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ ipPattern: '', ruleType: 'BLACKLIST' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRules = async () => {
    if (!user?.tenantId) return;
    try {
      const res = await api.get(`/api/tenants/${user.tenantId}/ip-rules`);
      setRules(res.data || []);
    } catch {
      setRules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, [user?.tenantId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post(`/api/tenants/${user.tenantId}/ip-rules`, form);
      setShowModal(false);
      setForm({ ipPattern: '', ruleType: 'BLACKLIST' });
      fetchRules();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create rule');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (ruleId) => {
    if (!confirm('Are you sure you want to delete this IP rule?')) return;
    try {
      await api.delete(`/api/tenants/${user.tenantId}/ip-rules/${ruleId}`);
      setRules(rules.filter((r) => r.id !== ruleId));
    } catch {
      alert('Failed to delete rule');
    }
  };

  const filtered = rules.filter(
    (r) =>
      (r.ipPattern || r.ip || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.ruleType || r.type || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">IP Rules</h1>
          <p className="page-subtitle">Manage IP whitelist and blacklist rules</p>
        </div>
        <div className="page-header-actions">
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            id="add-ip-rule-btn"
          >
            <Plus size={16} /> Add Rule
          </button>
        </div>
      </div>

      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">
            {filtered.length} rule{filtered.length !== 1 ? 's' : ''}
          </div>
          <div className="data-table-actions">
            <div className="data-table-search">
              <Search size={16} className="data-table-search-icon" />
              <input
                type="text"
                placeholder="Search by IP or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="ip-rules-search"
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
              <Shield size={28} />
            </div>
            <h3 className="empty-state-title">No IP rules yet</h3>
            <p className="empty-state-description">
              Add whitelist or blacklist rules to control which IPs can access your API.
            </p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add First Rule
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>IP / CIDR Pattern</th>
                <th>Type</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <span className="mono">{rule.ipPattern || rule.ip}</span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        (rule.ruleType || rule.type) === 'WHITELIST' ? 'success' : 'error'
                      }`}
                    >
                      <span className="status-badge-dot" />
                      {rule.ruleType || rule.type}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {formatDate(rule.createdAt)}
                  </td>
                  <td className="text-right">
                    <div className="actions-cell">
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(rule.id)}
                        title="Delete rule"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {filtered.length > 0 && (
          <div className="data-table-footer">
            <span>Showing {filtered.length} of {rules.length} rules</span>
          </div>
        )}
      </div>

      {/* Add Rule Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add IP Rule</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {formError && (
                  <div className="auth-form-error" style={{ marginBottom: 'var(--space-4)' }}>
                    <AlertCircle size={16} /> {formError}
                  </div>
                )}
                <div className="input-group" style={{ marginBottom: 'var(--space-5)' }}>
                  <label className="input-label" htmlFor="ip-pattern">IP Address or CIDR</label>
                  <input
                    id="ip-pattern"
                    className="input-field"
                    type="text"
                    placeholder="e.g. 192.168.1.0/24 or 10.0.0.1"
                    value={form.ipPattern}
                    onChange={(e) => setForm({ ...form, ipPattern: e.target.value })}
                    required
                  />
                  <span className="input-hint">Supports individual IPs and CIDR notation</span>
                </div>
                <div className="input-group">
                  <label className="input-label" htmlFor="rule-type">Rule Type</label>
                  <select
                    id="rule-type"
                    className="select-field"
                    value={form.ruleType}
                    onChange={(e) => setForm({ ...form, ruleType: e.target.value })}
                  >
                    <option value="BLACKLIST">Blacklist — Block this IP</option>
                    <option value="WHITELIST">Whitelist — Always allow this IP</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-ip-rule-btn">
                  {submitting ? 'Adding…' : 'Add Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
