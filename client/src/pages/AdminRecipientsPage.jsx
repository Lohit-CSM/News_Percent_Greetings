import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Copy,
  ExternalLink,
  Pencil,
  Trash2,
  Power,
  Loader2,
  Eye
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import { RecipientModal } from '../components/RecipientModal.jsx';
import { copyToClipboard } from '../utils/share.js';
import {
  formatDate,
  formatSubtitle,
  getDisplayGreetingUrl,
  getInitials
} from '../utils/format.js';

export function AdminRecipientsPage() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecipient, setEditingRecipient] = useState(null);
  const [defaultTemplateId, setDefaultTemplateId] = useState('editorial-ivory');
  const [deletingId, setDeletingId] = useState(null);

  const loadRecipients = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '25'
        });
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter) params.set('status', statusFilter);

        const [listRes, cfgRes] = await Promise.all([
          apiRequest(`/recipients?${params.toString()}`),
          apiRequest('/config').catch(() => null)
        ]);
        setItems(listRes.items || []);
        setPagination(listRes.pagination || { page: 1, total: 0, totalPages: 1 });
        if (cfgRes?.config?.defaultTemplateId) {
          setDefaultTemplateId(cfgRes.config.defaultTemplateId);
        }
      } catch (err) {
        showToast(err.message || 'Could not load recipients.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter, showToast]
  );

  useEffect(() => {
    const timer = setTimeout(() => loadRecipients(1), 220);
    return () => clearTimeout(timer);
  }, [loadRecipients]);

  const handleCopyLink = async (slug, fullName) => {
    try {
      await copyToClipboard(getDisplayGreetingUrl(slug));
      showToast(`Copied link for ${fullName}.`);
    } catch {
      showToast('Could not copy link.', 'error');
    }
  };

  const handleToggleStatus = async (recipient) => {
    const nextStatus = recipient.status === 'active' ? 'disabled' : 'active';
    try {
      const res = await apiRequest(`/recipients/${recipient.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus }
      });
      setItems((prev) => prev.map((r) => (r.id === recipient.id ? res.recipient : r)));
      showToast(
        nextStatus === 'active'
          ? `Greeting link activated for ${recipient.fullName}.`
          : `Greeting link disabled for ${recipient.fullName}.`
      );
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (recipient) => {
    const ok = window.confirm(
      `Delete "${recipient.fullName}" and their greeting link (/greetings/${recipient.slug})? This cannot be undone.`
    );
    if (!ok) return;

    setDeletingId(recipient.id);
    try {
      await apiRequest(`/recipients/${recipient.id}`, { method: 'DELETE' });
      showToast(`Deleted ${recipient.fullName}.`);
      loadRecipients(pagination.page);
    } catch (err) {
      showToast(err.message || 'Failed to delete recipient.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-np-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="np-eyebrow">Directory</p>
          <h1 className="mt-1 font-serif text-3xl text-np-black sm:text-4xl">Recipients</h1>
          <p className="mt-1 text-sm text-np-muted">
            {pagination.total} recipient{pagination.total === 1 ? '' : 's'} registered with unique
            New Year 2027 URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRecipient(null);
            setModalOpen(true);
          }}
          className="np-btn-accent"
        >
          <Plus className="h-4 w-4" />
          <span>Add Recipient</span>
        </button>
      </div>

      {/* Filters */}
      <div className="np-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-np-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, designation, organisation, or slug…"
            className="np-input pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="np-input sm:w-44"
          aria-label="Filter by link status"
        >
          <option value="">All Statuses</option>
          <option value="active">Active Links</option>
          <option value="disabled">Disabled Links</option>
        </select>
      </div>

      {/* Table */}
      <div className="np-panel overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-np-muted">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            <span className="text-sm font-medium">Loading recipients…</span>
          </div>
        ) : !items.length ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-2xl text-np-black">No recipients found</p>
            <p className="mt-2 text-sm text-np-muted">
              {search || statusFilter
                ? 'Try clearing your search or filter.'
                : 'Click "Add Recipient" or use Bulk Import to create personalised greeting links.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-np-rule bg-np-ivory text-[11px] font-bold uppercase tracking-[0.12em] text-np-muted">
                <tr>
                  <th className="px-5 py-3.5">Recipient</th>
                  <th className="px-4 py-3.5">Greeting Link</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Visits</th>
                  <th className="px-4 py-3.5">Added</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-np-sand">
                {items.map((r) => {
                  const sub = formatSubtitle(r.designation, r.organisation);
                  return (
                    <tr key={r.id} className="transition-colors hover:bg-np-ivory/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-9 shrink-0 overflow-hidden border border-np-rule bg-np-beige">
                            {r.photoUrl ? (
                              <img
                                src={r.photoUrl}
                                alt={r.fullName}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-serif text-xs font-semibold text-np-charcoal">
                                {getInitials(r.fullName)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-np-black">{r.fullName}</p>
                            <p className="truncate text-xs text-np-muted">{sub || '—'}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs text-np-ink">/greetings/{r.slug}</span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                            r.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-np-beige text-np-muted border border-np-rule'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1 font-semibold text-np-black">
                          <Eye className="h-3.5 w-3.5 text-np-subtle" />
                          {r.viewCount}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-np-muted">
                        {formatDate(r.createdAt)}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(r.slug, r.fullName)}
                            className="border border-np-rule bg-white p-1.5 text-np-charcoal hover:border-np-black"
                            title="Copy greeting link"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`/greetings/${r.slug}?preview=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="border border-np-rule bg-white p-1.5 text-np-charcoal hover:border-np-black"
                            title="Open preview"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRecipient(r);
                              setModalOpen(true);
                            }}
                            className="border border-np-rule bg-white p-1.5 text-np-charcoal hover:border-np-black"
                            title="Edit recipient"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(r)}
                            className={`border p-1.5 ${
                              r.status === 'active'
                                ? 'border-np-rule bg-white text-np-charcoal hover:border-np-black'
                                : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-700'
                            }`}
                            title={r.status === 'active' ? 'Disable link' : 'Activate link'}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === r.id}
                            onClick={() => handleDelete(r)}
                            className="border border-red-200 bg-white p-1.5 text-red-700 hover:border-red-700 hover:bg-red-50 disabled:opacity-50"
                            title="Delete recipient"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-np-rule px-5 py-3 text-xs text-np-muted">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => loadRecipients(pagination.page - 1)}
                className="np-btn-secondary py-1.5 text-xs"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => loadRecipients(pagination.page + 1)}
                className="np-btn-secondary py-1.5 text-xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <RecipientModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        recipient={editingRecipient}
        defaultTemplateId={defaultTemplateId}
        onSaved={() => loadRecipients(pagination.page)}
      />
    </div>
  );
}
