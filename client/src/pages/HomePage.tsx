import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, MoreHorizontal, Plus } from 'lucide-react';
import { MetricCard } from '../components/ui/MetricCard';
import { PlatformLogo } from '../components/ui/PlatformLogo';
import { Header } from '../components/layout/Header';
import { adAccounts, boards, reports, adMetrics, ads, organization, currentUser } from '../data/mockData';
import { formatMetric, formatNumber, timeAgo, getDateRangeFromPreset } from '../utils';

function getSparkline(metricKey: string, days = 14) {
  const { start, end } = getDateRangeFromPreset('last_14_days');
  const startDate = new Date(start);
  const endDate = new Date(end);

  const byDate = new Map<string, number>();
  const curr = new Date(startDate);
  while (curr <= endDate) {
    byDate.set(curr.toISOString().split('T')[0], 0);
    curr.setDate(curr.getDate() + 1);
  }

  for (const m of adMetrics) {
    const d = new Date(m.date);
    if (d >= startDate && d <= endDate) {
      const key = d.toISOString().split('T')[0];
      const val = (m[metricKey as keyof typeof m] as number) || 0;
      byDate.set(key, (byDate.get(key) || 0) + val);
    }
  }

  return Array.from(byDate.values()).map(v => ({ value: v }));
}

function getSummaryMetrics() {
  const { start, end } = getDateRangeFromPreset('last_30_days');
  const { start: prevStart, end: prevEnd } = getDateRangeFromPreset('previous_month');

  const startDate = new Date(start);
  const endDate = new Date(end);
  const prevStartDate = new Date(prevStart);
  const prevEndDate = new Date(prevEnd);

  const curr = adMetrics.filter(m => {
    const d = new Date(m.date);
    return d >= startDate && d <= endDate;
  });
  const prev = adMetrics.filter(m => {
    const d = new Date(m.date);
    return d >= prevStartDate && d <= prevEndDate;
  });

  const sum = (arr: typeof adMetrics, key: string) =>
    arr.reduce((acc, m) => acc + ((m[key as keyof typeof m] as number) || 0), 0);

  const totalClicks = sum(curr, 'clicks');
  const totalImpressions = sum(curr, 'impressions');
  const prevClicks = sum(prev, 'clicks');
  const prevImpressions = sum(prev, 'impressions');

  return {
    cpc: { value: totalClicks > 0 ? sum(curr, 'amountSpent') / totalClicks : 0, prev: prevClicks > 0 ? sum(prev, 'amountSpent') / prevClicks : 0 },
    activeAds: { value: ads.filter(a => a.status === 'active').length, prev: ads.filter(a => a.status === 'active').length - 2 },
    impressions: { value: totalImpressions, prev: prevImpressions },
    ctr: { value: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0, prev: prevImpressions > 0 ? (prevClicks / prevImpressions) * 100 : 0 },
  };
}

export function HomePage() {
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  const metrics = getSummaryMetrics();
  const firstName = currentUser.name.split(' ')[0];
  const recentReports = [...reports].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header breadcrumbs={[{ label: 'Home' }]} showAI={false} />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {greeting()}, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1">Welcome to Vendasta Ads — simple and powerful ad analytics for modern marketing teams.</p>
        </div>

        {/* Upgrade banner - free plan */}
        {organization.plan === 'free' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800">Your Free plan has a 1-report limit.</p>
              <p className="text-xs text-amber-700">Upgrade to Professional to unlock unlimited reports, AI insights, and more.</p>
            </div>
            <button className="bg-amber-500 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors whitespace-nowrap">
              Upgrade now
            </button>
          </div>
        )}

        {/* Key Metrics */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Key Metrics <span className="text-gray-400 font-normal">· Last 30 days</span></h2>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <MetricCard label="CPC" value={metrics.cpc.value} prevValue={metrics.cpc.prev} metricKey="cpc" sparklineData={getSparkline('cpc')} />
            <MetricCard label="Active Ads" value={metrics.activeAds.value} prevValue={metrics.activeAds.prev} metricKey="activeAds" sparklineData={getSparkline('clicks')} />
            <MetricCard label="Impressions" value={metrics.impressions.value} prevValue={metrics.impressions.prev} metricKey="impressions" sparklineData={getSparkline('impressions')} />
            <MetricCard label="CTR" value={metrics.ctr.value} prevValue={metrics.ctr.prev} metricKey="ctr" sparklineData={getSparkline('ctr')} />
          </div>
        </div>

        {/* Latest Activity */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Latest activity</h2>
            <button className="text-xs text-[#2d7a4f] hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {/* Create new card */}
            <Link
              to="/report/new"
              className="flex-shrink-0 w-52 h-44 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-[#2d7a4f] hover:bg-green-50 transition-all group"
            >
              <div className="w-10 h-10 bg-gray-100 group-hover:bg-green-100 rounded-full flex items-center justify-center transition-colors">
                <Plus size={20} className="text-gray-400 group-hover:text-[#2d7a4f]" />
              </div>
              <span className="text-sm font-medium text-gray-500 group-hover:text-[#2d7a4f]">Create new</span>
            </Link>

            {recentReports.map(report => (
              <Link
                key={report.id}
                to={`/report/${report.id}`}
                className="flex-shrink-0 w-52 bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all group"
              >
                {/* Thumbnail grid */}
                <div className="h-24 bg-gray-50 grid grid-cols-3 gap-0.5 overflow-hidden p-1">
                  {[0, 1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="bg-gray-200 rounded overflow-hidden">
                      <img
                        src={`https://images.unsplash.com/photo-${1556742049 + i * 1000000}?w=80&h=80&fit=crop`}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  ))}
                </div>
                {/* Info */}
                <div className="p-2.5">
                  <div className="flex items-center gap-1 mb-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      report.boardId ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {report.boardId ? 'REPORT' : 'BOARD'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-gray-800 truncate">{report.name}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">Updated {timeAgo(report.updatedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Connected Ad Accounts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Connected ad accounts</h2>
            <button className="text-xs text-[#2d7a4f] hover:underline flex items-center gap-1">
              Add account <Plus size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {adAccounts.map(account => (
              <div key={account.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                <PlatformLogo platform={account.platform} size={32} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{account.accountName}</p>
                  <p className="text-xs text-gray-500">ID: {account.externalAccountId}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-xs text-green-600 font-medium mb-0.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    Synced {timeAgo(account.lastSyncedAt)}
                  </div>
                  <p className="text-xs text-gray-400">Data since {new Date(account.dataSinceDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                  <MoreHorizontal size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
