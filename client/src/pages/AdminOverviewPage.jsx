import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Mail,
  Eye,
  UserCheck,
  Plus,
  FileSpreadsheet,
  Copy,
  ExternalLink,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import { RecipientModal } from '../components/RecipientModal.jsx';
import { copyToClipboard } from '../utils/share.js';
import { formatDate, formatSubtitle, getDisplayGreetingUrl } from '../utils/format.js';

export function AdminOverviewPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const loadOverview = useCallback(async () => {
    setError('');
    try {
      const res = await apiRequest('/analytics/overview');
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleCopy = async (slug) => {
    try {
      await copyToClipboard(getDisplayGreetingUrl(slug));
      showToast('Greeting link copied.');
    } catch {
      showToast('Could not copy link.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-np-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span className="text-sm font-medium">Loading live statistics…</span>
      </div>
    );
  }

  const stats = data?.stats || {
    totalRecipients: 0,
    totalGreetingsGenerated: 0,
    activeGreetings: 0,
    disabledGreetings: 0,
    totalVisits: 0,
    uniqueVisitors: 0
  };

  const statCards = [
    {
      label: 'Total Recipients',
      value: stats.totalRecipients,
      note: `${stats.activeGreetings} active · ${stats.disabledGreetings} disabled`,
      icon: Users
    },
    {
      label: 'Greetings Generated',
      value: stats.totalGreetingsGenerated,
      note: 'Unique shareable links',
      icon: Mail
    },
    {
      label: 'Total Page Visits',
      value: stats.totalVisits,
      note: 'Public greeting opens',
      icon: Eye
    },
    {
      label: 'Unique Visitors',
      value: stats.uniqueVisitors,
      note: 'Privacy-safe hashed count',
      icon: UserCheck
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-np-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="np-eyebrow">Dashboard Overview</p>
          <h1 className="mt-1 font-serif text-3xl text-np-black sm:text-4xl">
            New Year 2027 Greetings
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/import" className="np-btn-secondary">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Bulk Import</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="np-btn-accent"
          >
            <Plus className="h-4 w-4" />
            <span>Add Recipient</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="np-panel relative p-5">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-np-yellow" />
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-np-muted">
                {label}
              </p>
              <Icon className="h-4 w-4 text-np-subtle" />
            </div>
            <p className="mt-3 font-serif text-4xl font-medium text-np-black">
              {Number(value).toLocaleString('en-IN')}
            </p>
            <p className="mt-1.5 text-xs text-np-subtle">{note}</p>
          </div>
        ))}
      </section>

      {/* Two Column Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recently Added Recipients */}
        <section className="np-panel">
          <div className="flex items-center justify-between border-b border-np-rule px-5 py-4">
            <div>
              <p className="np-eyebrow">Latest Entries</p>
              <h2 className="mt-0.5 font-serif text-xl text-np-black">Recently Added Recipients</h2>
            </div>
            <Link
              to="/admin/recipients"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-np-charcoal hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.recentlyAdded?.length ? (
            <div className="px-5 py-10 text-center text-sm text-np-muted">
              No recipients added yet. Create your first personalised greeting link to get started.
            </div>
          ) : (
            <ul className="divide-y divide-np-sand">
              {data.recentlyAdded.map((item) => {
                const sub = formatSubtitle(item.designation, item.organisation);
                return (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-np-black">{item.fullName}</p>
                      <p className="truncate text-xs text-np-muted">
                        {sub || 'No designation'} · {formatDate(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.slug)}
                        className="border border-np-rule p-1.5 text-np-charcoal hover:border-np-black"
                        title="Copy greeting link"
                        aria-label={`Copy greeting link for ${item.fullName}`}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={`/greetings/${item.slug}?preview=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-np-rule p-1.5 text-np-charcoal hover:border-np-black"
                        title="Preview greeting"
                        aria-label={`Preview greeting for ${item.fullName}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recently Generated / Viewed Links */}
        <section className="np-panel">
          <div className="flex items-center justify-between border-b border-np-rule px-5 py-4">
            <div>
              <p className="np-eyebrow">Shareable URLs</p>
              <h2 className="mt-0.5 font-serif text-xl text-np-black">Recently Viewed Links</h2>
            </div>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-np-charcoal hover:underline"
            >
              <span>Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.recentlyViewed?.length ? (
            <div className="px-5 py-10 text-center text-sm text-np-muted">
              No greeting links have been opened yet. Share a link to track real visits here.
            </div>
          ) : (
            <ul className="divide-y divide-np-sand">
              {data.recentlyViewed.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-np-black">{item.fullName}</p>
                    <p className="truncate font-mono text-[11px] text-np-subtle">
                      /greetings/{item.slug}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-np-black">{item.viewCount} views</p>
                    <p className="text-[11px] text-np-muted">
                      {item.uniqueVisitorCount} unique
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <RecipientModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        recipient={null}
        onSaved={() => loadOverview()}
      />
    </div>
  );
}
