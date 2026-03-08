import { useMemo } from 'react';
import { ads, adMetrics, superadsScores, creativeBreakdowns, adAccounts } from '../data/mockData';
import type { ReportConfig, AggregatedAdData } from '../types';
import { getDateRangeFromPreset } from '../utils';

export function useReportData(config: ReportConfig) {
  const data = useMemo(() => {
    const { start, end } = config.dateRange.preset
      ? getDateRangeFromPreset(config.dateRange.preset)
      : config.dateRange;

    const startDate = new Date(start);
    const endDate = new Date(end);

    // Filter ads by account
    const accountIds = config.accountIds.length > 0 ? config.accountIds : adAccounts.map(a => a.id);
    const filteredAds = ads.filter(ad => accountIds.includes(ad.adAccountId));

    // Apply ad-level filters
    const filterAd = (ad: typeof ads[0]) => {
      for (const f of config.filters) {
        if (f.field === 'status' && ad.status !== f.value) return false;
        if (f.field === 'adType' && ad.adType !== f.value) return false;
        if (f.field === 'platform' && ad.platform !== f.value) return false;
      }
      return true;
    };

    const visibleAds = filteredAds.filter(filterAd);
    const adIdSet = new Set(visibleAds.map(a => a.id));

    // Filter metrics by date range
    const filteredMetrics = adMetrics.filter(m => {
      const d = new Date(m.date);
      return adIdSet.has(m.adId) && d >= startDate && d <= endDate;
    });

    // Group metrics by adId first
    const metricsByAd = new Map<string, typeof filteredMetrics>();
    for (const m of filteredMetrics) {
      if (!metricsByAd.has(m.adId)) metricsByAd.set(m.adId, []);
      metricsByAd.get(m.adId)!.push(m);
    }

    // Determine group key for each ad
    const getGroupKey = (adId: string): string => {
      const ad = ads.find(a => a.id === adId);
      if (!ad) return 'Unknown';
      const cb = creativeBreakdowns.find(c => c.adId === adId);

      switch (config.groupBy) {
        case 'adName': return ad.adName;
        case 'campaignName': return ad.campaignName;
        case 'adsetName': return ad.adsetName;
        case 'adType': return ad.adType;
        case 'platform': return ad.platform;
        case 'status': return ad.status;
        case 'creativeStyle': return cb?.creativeStyle || 'Unknown';
        case 'emotion': return cb?.emotion || 'Unknown';
        case 'messageStrategy': return cb?.messageStrategy || 'Unknown';
        case 'videoHookType': return cb?.videoHookType || 'N/A';
        case 'videoCameraStyle': return cb?.videoCameraStyle || 'N/A';
        case 'videoPace': return cb?.videoPace || 'N/A';
        default: return ad.adName;
      }
    };

    // Group ads
    const groups = new Map<string, { adIds: string[] }>();
    for (const ad of visibleAds) {
      const key = getGroupKey(ad.id);
      if (!groups.has(key)) groups.set(key, { adIds: [] });
      groups.get(key)!.adIds.push(ad.id);
    }

    // Aggregate metrics per group
    const result: AggregatedAdData[] = [];

    for (const [groupKey, { adIds }] of groups) {
      const groupMetrics = adIds.flatMap(id => metricsByAd.get(id) || []);

      if (groupMetrics.length === 0) continue;

      const sum = (key: keyof typeof groupMetrics[0]) =>
        groupMetrics.reduce((acc, m) => acc + ((m[key] as number) || 0), 0);

      const totalSpend = sum('amountSpent');
      const totalClicks = sum('clicks');
      const totalImpressions = sum('impressions');
      const totalVideoPlays = sum('videoPlays');

      const firstAdId = adIds[0];
      const firstAd = ads.find(a => a.id === firstAdId);
      const scores = superadsScores.find(s => s.adId === firstAdId);
      const creative = creativeBreakdowns.find(c => c.adId === firstAdId);

      result.push({
        groupKey,
        groupLabel: groupKey,
        adIds,
        thumbnailUrl: firstAd?.thumbnailUrl,
        adType: firstAd?.adType,
        status: firstAd?.status,
        platform: firstAd?.platform,
        amountSpent: totalSpend,
        impressions: totalImpressions,
        reach: sum('reach'),
        clicks: totalClicks,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        outboundClicks: sum('outboundClicks'),
        linkClicks: sum('linkClicks'),
        videoPlays: totalVideoPlays || undefined,
        videoHookRate: totalVideoPlays > 0 ? (sum('videoHoldRate') / groupMetrics.filter(m => (m.videoPlays || 0) > 0).length) || 0 : undefined,
        videoHoldRate: totalVideoPlays > 0 ? (sum('videoHoldRate') / groupMetrics.filter(m => (m.videoPlays || 0) > 0).length) || 0 : undefined,
        videoP100: totalVideoPlays > 0 ? (sum('videoP100') / totalVideoPlays) * 100 : undefined,
        likes: sum('likes'),
        comments: sum('comments'),
        shares: sum('shares'),
        saves: sum('saves'),
        purchases: sum('purchases'),
        leads: sum('leads'),
        addToCart: sum('addToCart'),
        costPerPurchase: sum('purchases') > 0 ? totalSpend / sum('purchases') : 0,
        roas: totalSpend > 0 ? (sum('purchases') * 45) / totalSpend : 0,
        scores,
        creative,
      });
    }

    // Sort
    result.sort((a, b) => {
      const aVal = (a[config.sortBy as keyof AggregatedAdData] as number) || 0;
      const bVal = (b[config.sortBy as keyof AggregatedAdData] as number) || 0;
      return config.sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });

    return result;
  }, [config]);

  return { data, loading: false, totalRows: data.length };
}
