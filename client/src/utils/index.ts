// Utility functions for the app
export function formatCurrency(value: number, compact = false): string {
  if (compact && value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (compact && value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function formatNumber(value: number, compact = false): string {
  if (compact && value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (compact && value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatMetric(value: number, metricKey: string): string {
  const currencyMetrics = ['amountSpent', 'cpc', 'cpm', 'costPerLinkClick', 'costPerPurchase', 'lifetimeSpent', 'roas'];
  const percentMetrics = ['ctr', 'outboundCtr', 'linkClicksCtr', 'videoHoldRate', 'videoHookRate', 'videoP25', 'videoP50', 'videoP75', 'videoP100'];

  if (metricKey === 'roas') return `${value.toFixed(2)}x`;
  if (currencyMetrics.includes(metricKey)) return formatCurrency(value);
  if (percentMetrics.includes(metricKey)) return formatPercent(value);
  return formatNumber(value, true);
}

export function getMetricLabel(key: string): string {
  const labels: Record<string, string> = {
    amountSpent: 'Amount Spent',
    impressions: 'Impressions',
    reach: 'Reach',
    clicks: 'Clicks',
    cpc: 'CPC',
    cpm: 'CPM',
    ctr: 'CTR',
    outboundClicks: 'Outbound Clicks',
    outboundCtr: 'CTR (Outbound)',
    linkClicks: 'Link Clicks',
    linkClicksCtr: 'Link CTR',
    costPerLinkClick: 'Cost/Link Click',
    videoPlays: 'Video Plays',
    videoP25: 'Video 25%',
    videoP50: 'Video 50%',
    videoP75: 'Video 75%',
    videoP100: 'Video 100%',
    videoHoldRate: 'Hold Rate',
    videoHookRate: 'Hook Rate',
    likes: 'Likes',
    comments: 'Comments',
    shares: 'Shares',
    saves: 'Saves',
    purchases: 'Purchases',
    leads: 'Leads',
    addToCart: 'Add to Cart',
    costPerPurchase: 'Cost/Purchase',
    roas: 'ROAS',
    lifetimeSpent: 'Lifetime Spent',
    pagePhotoViews: 'Page Photo Views',
    estimatedAdRecallers: 'Est. Ad Recallers',
    clickScore: 'Click Score',
    conversionScore: 'Conversion Score',
    engagementScore: 'Engagement Score',
    holdScore: 'Hold Score',
    hookScore: 'Hook Score',
  };
  return labels[key] || key;
}

export function getMetricColor(index: number): string {
  const colors = ['#2d7a4f', '#1a6b8a', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];
  return colors[index % colors.length];
}

export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
}

export function getScoreColor(score: number): string {
  if (score >= 60) return '#22c55e';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
}

export function getScoreBg(score: number): string {
  if (score >= 60) return 'bg-green-100 text-green-700';
  if (score >= 40) return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    meta: '#1877F2',
    tiktok: '#000000',
    linkedin: '#0A66C2',
    google: '#4285F4',
  };
  return colors[platform] || '#6b7280';
}

export function getStatusColor(status: string): string {
  if (status === 'active') return '#22c55e';
  if (status === 'paused') return '#f59e0b';
  return '#9ca3af';
}

export function clsx(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getDaysInRange(startDate: string, endDate: string): string[] {
  const days: string[] = [];
  const current = new Date(startDate);
  const end = new Date(endDate);
  while (current <= end) {
    days.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return days;
}

export function getDateRangeFromPreset(preset: string): { start: string; end: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = today.toISOString().split('T')[0];

  const sub = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const startOfWeek = () => {
    const d = new Date(today);
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split('T')[0];
  };

  const startOfMonth = () => {
    const d = new Date(today.getFullYear(), today.getMonth(), 1);
    return d.toISOString().split('T')[0];
  };

  switch (preset) {
    case 'this_week': return { start: startOfWeek(), end };
    case 'this_month': return { start: startOfMonth(), end };
    case 'previous_week': {
      const d = new Date(today);
      d.setDate(d.getDate() - d.getDay() - 7);
      const start = d.toISOString().split('T')[0];
      const e = new Date(d);
      e.setDate(e.getDate() + 6);
      return { start, end: e.toISOString().split('T')[0] };
    }
    case 'previous_month': {
      const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const e = new Date(today.getFullYear(), today.getMonth(), 0);
      return { start: d.toISOString().split('T')[0], end: e.toISOString().split('T')[0] };
    }
    case 'last_7_days': return { start: sub(6), end };
    case 'last_14_days': return { start: sub(13), end };
    case 'last_30_days': return { start: sub(29), end };
    case 'last_90_days': return { start: sub(89), end };
    default: return { start: sub(29), end };
  }
}
