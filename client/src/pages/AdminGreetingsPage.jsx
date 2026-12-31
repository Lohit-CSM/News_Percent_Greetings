import { useEffect, useState, useCallback } from 'react';
import {
  Save,
  Loader2,
  Copy,
  ExternalLink,
  RefreshCw,
  Power,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import { GreetingCardView } from '../components/GreetingCardView.jsx';
import { copyToClipboard } from '../utils/share.js';
import { getDisplayGreetingUrl } from '../utils/format.js';

export function AdminGreetingsPage() {
  const { showToast } = useToast();
  const [config, setConfig] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [integrations, setIntegrations] = useState({ cloudinaryConfigured: false });
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, recRes] = await Promise.all([
        apiRequest('/config'),
        apiRequest('/recipients?limit=50')
      ]);
      setConfig(cfgRes.config);
      setTemplates(cfgRes.templates || []);
      setIntegrations(cfgRes.integrations || { cloudinaryConfigured: false });
      setRecipients(recRes.items || []);
    } catch (err) {
      showToast(err.message || 'Failed to load greeting configuration.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/config', {
        method: 'PUT',
        body: {
          yearLabel: config.yearLabel,
          headline: config.headline,
          salutationPrefix: config.salutationPrefix,
          defaultMessage: config.defaultMessage,
          closingLabel: config.closingLabel,
          senderName: config.senderName,
          tagline: config.tagline,
          defaultTemplateId: config.defaultTemplateId
        }
      });
      setConfig(res.config);
      showToast('Default greeting configuration saved.');
    } catch (err) {
      showToast(err.message || 'Could not save configuration.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTemplateChange = async (recipientId, templateId) => {
    try {
      const res = await apiRequest(`/recipients/${recipientId}`, {
        method: 'PUT',
        body: { templateId }
      });
      setRecipients((prev) => prev.map((r) => (r.id === recipientId ? res.recipient : r)));
      showToast('Recipient template updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update template.', 'error');
    }
  };

  const handleRegenerateSlug = async (recipient) => {
    const ok = window.confirm(
      `Generate a brand-new unique URL for ${recipient.fullName}? The old link (/greetings/${recipient.slug}) will stop working.`
    );
    if (!ok) return;

    try {
      const res = await apiRequest(`/recipients/${recipient.id}/regenerate-slug`, {
        method: 'POST'
      });
      setRecipients((prev) => prev.map((r) => (r.id === recipient.id ? res.recipient : r)));
      showToast(`New link generated: /greetings/${res.recipient.slug}`);
    } catch (err) {
      showToast(err.message || 'Could not regenerate link.', 'error');
    }
  };

  const handleToggleStatus = async (recipient) => {
    const nextStatus = recipient.status === 'active' ? 'disabled' : 'active';
    try {
      const res = await apiRequest(`/recipients/${recipient.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus }
      });
      setRecipients((prev) => prev.map((r) => (r.id === recipient.id ? res.recipient : r)));
      showToast(`Greeting link ${nextStatus}.`);
    } catch (err) {
      showToast(err.message || 'Could not update link status.', 'error');
    }
  };

  if (loading || !config) {
    return (
      <div className="flex items-center justify-center py-24 text-np-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span className="text-sm font-medium">Loading greeting studio…</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 border-b border-np-rule pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="np-eyebrow">Greeting Studio</p>
          <h1 className="mt-1 font-serif text-3xl text-np-black sm:text-4xl">
            Templates &amp; Link Controls
          </h1>
        </div>
        <div
          className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold ${
            integrations.cloudinaryConfigured
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-300 bg-amber-50 text-amber-900'
          }`}
        >
          {integrations.cloudinaryConfigured ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Cloudinary Connected</span>
            </>
          ) : (
            <>
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Cloudinary Env Pending</span>
            </>
          )}
        </div>
      </div>

      {/* Default Message & Live Preview */}
      <div className="grid gap-6 xl:grid-cols-12">
        <form onSubmit={handleSaveConfig} className="np-panel space-y-4 p-6 xl:col-span-5">
          <div>
            <p className="np-eyebrow">Default Copy (Stored in MongoDB)</p>
            <h2 className="mt-0.5 font-serif text-2xl text-np-black">Greeting Configuration</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="np-label">Year Label</label>
              <input
                type="text"
                value={config.yearLabel}
                onChange={(e) => setConfig({ ...config, yearLabel: e.target.value })}
                className="np-input"
              />
            </div>
            <div>
              <label className="np-label">Salutation Prefix</label>
              <input
                type="text"
                value={config.salutationPrefix}
                onChange={(e) => setConfig({ ...config, salutationPrefix: e.target.value })}
                className="np-input"
              />
            </div>
          </div>

          <div>
            <label className="np-label">Greeting Headline</label>
            <input
              type="text"
              value={config.headline}
              onChange={(e) => setConfig({ ...config, headline: e.target.value })}
              className="np-input"
            />
          </div>

          <div>
            <label className="np-label">Default Template</label>
            <select
              value={config.defaultTemplateId}
              onChange={(e) => setConfig({ ...config, defaultTemplateId: e.target.value })}
              className="np-input"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="np-label">Default Greeting Message</label>
            <textarea
              rows={7}
              value={config.defaultMessage}
              onChange={(e) => setConfig({ ...config, defaultMessage: e.target.value })}
              className="np-input resize-y font-serif text-[14px] leading-relaxed"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="np-label">Closing Line</label>
              <input
                type="text"
                value={config.closingLabel}
                onChange={(e) => setConfig({ ...config, closingLabel: e.target.value })}
                className="np-input"
              />
            </div>
            <div>
              <label className="np-label">Sender Name</label>
              <input
                type="text"
                value={config.senderName}
                onChange={(e) => setConfig({ ...config, senderName: e.target.value })}
                className="np-input"
              />
            </div>
          </div>

          <div>
            <label className="np-label">Tagline</label>
            <input
              type="text"
              value={config.tagline}
              onChange={(e) => setConfig({ ...config, tagline: e.target.value })}
              className="np-input"
            />
          </div>

          <button type="submit" disabled={saving} className="np-btn-accent w-full">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Default Greeting</span>
              </>
            )}
          </button>
        </form>

        <div className="xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <p className="np-eyebrow">Live Preview</p>
            <div className="flex flex-wrap gap-1.5">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setConfig({ ...config, defaultTemplateId: t.id })}
                  className={`border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    config.defaultTemplateId === t.id
                      ? 'border-np-black bg-np-yellow text-np-black'
                      : 'border-np-rule bg-white text-np-muted hover:border-np-charcoal'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <GreetingCardView
            compact
            greeting={{
              fullName: 'Dr. Ramesh Kumar',
              designation: 'Professor',
              organisation: 'VIET',
              message: config.defaultMessage,
              templateId: config.defaultTemplateId,
              brand: config
            }}
          />
        </div>
      </div>

      {/* Per-recipient Template & Link Controls */}
      <section className="np-panel overflow-hidden">
        <div className="border-b border-np-rule px-6 py-4">
          <p className="np-eyebrow">Individual Links</p>
          <h2 className="mt-0.5 font-serif text-2xl text-np-black">
            Manage Templates &amp; Unique URLs
          </h2>
        </div>

        {!recipients.length ? (
          <div className="px-6 py-12 text-center text-sm text-np-muted">
            Add recipients first to customize individual templates or regenerate links.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-np-rule bg-np-ivory text-[11px] font-bold uppercase tracking-[0.12em] text-np-muted">
                <tr>
                  <th className="px-5 py-3">Recipient</th>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Unique URL</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-np-sand">
                {recipients.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 font-semibold text-np-black">{r.fullName}</td>
                    <td className="px-4 py-3">
                      <select
                        value={r.templateId}
                        onChange={(e) => handleTemplateChange(r.id, e.target.value)}
                        className="np-input w-44 py-1.5 text-xs"
                      >
                        {templates.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-np-ink">/greetings/{r.slug}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-bold uppercase ${
                          r.status === 'active'
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border border-np-rule bg-np-beige text-np-muted'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(getDisplayGreetingUrl(r.slug)).then(() =>
                              showToast('Greeting link copied.')
                            )
                          }
                          className="border border-np-rule bg-white p-1.5 hover:border-np-black"
                          title="Copy link"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={`/greetings/${r.slug}?preview=1`}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-np-rule bg-white p-1.5 hover:border-np-black"
                          title="Preview greeting"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRegenerateSlug(r)}
                          className="border border-np-rule bg-white p-1.5 hover:border-np-black"
                          title="Regenerate unique link"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(r)}
                          className="border border-np-rule bg-white p-1.5 hover:border-np-black"
                          title={r.status === 'active' ? 'Disable link' : 'Reactivate link'}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
