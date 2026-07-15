import { useState, useEffect } from 'react';
import { Webhook, Plus, Trash2, X, Search, AlertCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { formatDate, truncate } from '../utils/formatters';
import '../styles/tables.css';

export default function WebhooksPage() {
  const { user } = useAuth();
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ url: '', eventTypes: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchWebhooks = async () => {
    if (!user?.tenantId) return;
    try {
      const res = await api.get(`/api/tenants/${user.tenantId}/webhooks`);
      setWebhooks(res.data || []);
    } catch {
      setWebhooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebhooks();
  }, [user?.tenantId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post(`/api/tenants/${user.tenantId}/webhooks`, {
        url: form.url,
      });
      setShowModal(false);
      setForm({ url: '', eventTypes: '' });
      fetchWebhooks();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create webhook');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (webhookId) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return;
    try {
      await api.delete(`/api/tenants/${user.tenantId}/webhooks/${webhookId}`);
      setWebhooks(webhooks.filter((w) => w.id !== webhookId));
    } catch {
      alert('Failed to delete webhook');
    }
  };

  const filtered = webhooks.filter(
    (w) =>
      (w.url || w.targetUrl || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Webhooks</h1>
          <p className="page-subtitle">Configure event notifications for your API traffic</p>
        </div>
        <div className="page-header-actions">
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            id="add-webhook-btn"
          >
            <Plus size={16} /> Add Webhook
          </button>
        </div>
      </div>

      <div className="data-table-wrapper">
        <div className="data-table-header">
          <div className="data-table-title">
            {filtered.length} webhook{filtered.length !== 1 ? 's' : ''}
          </div>
          <div className="data-table-actions">
            <div className="data-table-search">
              <Search size={16} className="data-table-search-icon" />
              <input
                type="text"
                placeholder="Search by URL..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="webhooks-search"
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
              <Webhook size={28} />
            </div>
            <h3 className="empty-state-title">No webhooks configured</h3>
            <p className="empty-state-description">
              Set up webhooks to receive real-time notifications when events occur on your API gateway.
            </p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add First Webhook
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Endpoint URL</th>
                <th>Status</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((webhook) => (
                <tr key={webhook.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className="mono" style={{ color: 'var(--accent-cyan)' }}>
                        {truncate(webhook.url || webhook.targetUrl, 60)}
                      </span>
                      <ExternalLink size={12} style={{ color: 'var(--text-tertiary)' }} />
                    </div>
                  </td>
                  <td>
                    <span className="status-badge success">
                      <span className="status-badge-dot" />
                      Active
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {formatDate(webhook.createdAt)}
                  </td>
                  <td className="text-right">
                    <div className="actions-cell">
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(webhook.id)}
                        title="Delete webhook"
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
            <span>Showing {filtered.length} of {webhooks.length} webhooks</span>
          </div>
        )}
      </div>

      {/* Add Webhook Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Webhook</h3>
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
                <div className="input-group">
                  <label className="input-label" htmlFor="webhook-url">Endpoint URL</label>
                  <input
                    id="webhook-url"
                    className="input-field"
                    type="url"
                    placeholder="https://your-server.com/webhook"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    required
                  />
                  <span className="input-hint">
                    FlowGuard will POST event payloads to this URL with HMAC-SHA256 verification
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-webhook-btn">
                  {submitting ? 'Creating…' : 'Create Webhook'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
