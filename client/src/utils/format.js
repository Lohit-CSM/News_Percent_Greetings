export function formatDate(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatSubtitle(designation, organisation) {
  const parts = [designation, organisation].map((s) => String(s || '').trim()).filter(Boolean);
  return parts.join(', ');
}

export function getInitials(fullName) {
  const cleaned = String(fullName || '')
    .replace(/\b(dr|mr|mrs|ms|prof|shri|smt|sir|madam)\b\.?/gi, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (!words.length) return 'NP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function getDisplayGreetingUrl(slug) {
  if (typeof window === 'undefined') return `https://newspercent.com/greetings/${slug}`;
  return `${window.location.origin}/greetings/${slug}`;
}
