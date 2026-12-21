import { format } from 'date-fns';

export const formatPrice = (n) => `S$${Number(n).toLocaleString('en-SG')}`;

export const formatDate = (d) => format(new Date(d), 'EEE, d MMM yyyy');
export const formatTime = (d) => format(new Date(d), 'h:mm a');
export const formatTimeRange = (s, e) => `${formatTime(s)} – ${formatTime(e)}`;

export function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return format(new Date(iso), 'd MMM');
}

/** { '1-3': { available, from }, ... } from the suites list. */
export function summariseSuites(suites) {
  const out = {};
  for (const s of suites) {
    const c = (out[s.category] ??= { total: 0, available: 0, from: null });
    c.total++;
    if (s.status === 'Available') {
      c.available++;
      if (s.price && (c.from === null || s.price < c.from)) c.from = s.price;
    }
  }
  return out;
}
