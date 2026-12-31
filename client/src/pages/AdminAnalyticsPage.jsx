import { useEffect, useState } from 'react';
import { Loader2, Eye, UserCheck, Percent, Smartphone, Monitor, Tablet } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { formatDateTime, formatSubtitle } from '../utils/format.js';

export function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/analytics/details')
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Unable to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-np-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span className="text-sm font-medium">Calculating live visit analytics…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800">
        {error}
      </div>
    );
  }

  const totals = data?.totals || {
    totalVisits: 0,
    uniqueVisitors: 0,
    totalRecipients: 0,
    openedGreetingsCount: 0,
    openRate: 0
  };
  const daily = data?.dailySeries || [];
  const maxVisits = Math.max(1, ...daily.map((d) => d.visits));
  const devices = data?.deviceBreakdown || { mobile: 0, tablet: 0, desktop: 0, unknown: 0 };
  const totalDeviceViews =
    devices.mobile + devices.tablet + devices.desktop + devices.unknown || 1;

  return (
    <div className="space-y-8">
      <div className="border-b border-np-rule pb-6">
        <p className="np-eyebrow">Privacy-First Insights</p>
        <h1 className="mt-1 font-serif text-3xl text-np-black sm:text-4xl">Analytics</h1>
        <p className="mt-1 text-sm text-np-muted">
          Unique visitors are measured via salted SHA-256 hashes. No raw IP addresses or personal
          tracking data are stored.
        </p>
      </div>

      {/* Totals */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="np-panel relative p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-np-yellow" />
          <div className="flex items-center justify-between">
            <span className="np-eyebrow">Total Page Views</span>
            <Eye className="h-4 w-4 text-np-subtle" />
          </div>
          <p className="mt-3 font-serif text-4xl text-np-black">
            {totals.totalVisits.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="np-panel relative p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-np-yellow" />
          <div className="flex items-center justify-between">
            <span className="np-eyebrow">Unique Visitors</span>
            <UserCheck className="h-4 w-4 text-np-subtle" />
          </div>
          <p className="mt-3 font-serif text-4xl text-np-black">
            {totals.uniqueVisitors.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="np-panel relative p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-np-yellow" />
          <div className="flex items-center justify-between">
            <span className="np-eyebrow">Links Opened</span>
            <Percent className="h-4 w-4 text-np-subtle" />
          </div>
          <p className="mt-3 font-serif text-4xl text-np-black">{totals.openRate}%</p>
          <p className="mt-1 text-xs text-np-subtle">
            {totals.openedGreetingsCount} of {totals.totalRecipients} greetings viewed
          </p>
        </div>
      </section>

      {/* 14-day Trend + Device Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="np-panel p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="np-eyebrow">Last 14 Days</p>
              <h2 className="mt-0.5 font-serif text-2xl text-np-black">Daily Greeting Visits</h2>
            </div>
          </div>

          <div className="flex h-48 items-end gap-1.5 border-b border-np-rule pb-2 sm:gap-2">
            {daily.map((day) => {
              const heightPct = day.visits > 0 ? Math.max(8, (day.visits / maxVisits) * 100) : 2;
              return (
                <div
                  key={day.date}
                  className="group relative flex flex-1 flex-col items-center justify-end"
                  title={`${day.label}: ${day.visits} visit(s), ${day.uniqueVisitors} unique`}
                >
                  <span className="mb-1 hidden text-[10px] font-bold text-np-charcoal group-hover:block">
                    {day.visits}
                  </span>
                  <div
                    className={`w-full transition-colors ${
                      day.visits > 0 ? 'bg-np-charcoal group-hover:bg-np-yellow' : 'bg-np-sand'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-np-subtle">
            <span>{daily[0]?.label}</span>
            <span>{daily[daily.length - 1]?.label}</span>
          </div>
        </section>

        <section className="np-panel p-6">
          <p className="np-eyebrow">Audience Devices</p>
          <h2 className="mt-0.5 font-serif text-2xl text-np-black">Device Share</h2>

          <div className="mt-6 space-y-4">
            {[
              { label: 'Mobile', count: devices.mobile, icon: Smartphone },
              { label: 'Desktop', count: devices.desktop, icon: Monitor },
              { label: 'Tablet', count: devices.tablet, icon: Tablet }
            ].map(({ label, count, icon: Icon }) => {
              const pct = totals.totalVisits > 0 ? Math.round((count / totalDeviceViews) * 100) : 0;
              return (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 text-np-charcoal">
                      <Icon className="h-3.5 w-3.5 text-np-subtle" />
                      {label}
                    </span>
                    <span className="text-np-muted">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-np-beige">
                    <div className="h-full bg-np-yellow" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Individual Greeting Visits + Recently Viewed */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="np-panel overflow-hidden">
          <div className="border-b border-np-rule px-5 py-4">
            <p className="np-eyebrow">By Recipient</p>
            <h2 className="mt-0.5 font-serif text-xl text-np-black">Individual Greeting Visits</h2>
          </div>

          {!data?.topGreetings?.length ? (
            <div className="px-5 py-10 text-center text-sm text-np-muted">
              No visits recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-np-rule bg-np-ivory font-bold uppercase tracking-wider text-np-muted">
                  <tr>
                    <th className="px-5 py-3">Recipient</th>
                    <th className="px-3 py-3 text-right">Views</th>
                    <th className="px-3 py-3 text-right">Unique</th>
                    <th className="px-5 py-3 text-right">Last Viewed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-np-sand">
                  {data.topGreetings.map((r) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-np-black">{r.fullName}</p>
                        <p className="text-[11px] text-np-subtle">
                          {formatSubtitle(r.designation, r.organisation) || `/greetings/${r.slug}`}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-np-black">
                        {r.viewCount}
                      </td>
                      <td className="px-3 py-3 text-right text-np-muted">{r.uniqueVisitorCount}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right text-np-muted">
                        {formatDateTime(r.lastViewedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="np-panel overflow-hidden">
          <div className="border-b border-np-rule px-5 py-4">
            <p className="np-eyebrow">Live Feed</p>
            <h2 className="mt-0.5 font-serif text-xl text-np-black">Recently Viewed Greetings</h2>
          </div>

          {!data?.recentVisits?.length ? (
            <div className="px-5 py-10 text-center text-sm text-np-muted">
              Visit activity will appear here as recipients open their personalised URLs.
            </div>
          ) : (
            <ul className="divide-y divide-np-sand">
              {data.recentVisits.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-np-black">
                      {v.recipientName}
                    </p>
                    <p className="truncate text-xs text-np-muted">
                      {v.deviceType} · {v.referrerHost}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-np-subtle">
                    {formatDateTime(v.visitedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
