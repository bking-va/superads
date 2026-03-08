import type {
  Organization, Workspace, User, AdAccount, Ad, AdMetrics,
  SuperadsScores, CreativeBreakdown, Board, Report, AIConversation
} from '../types';

export const organization: Organization = {
  id: 'org-1',
  name: 'Acme Marketing Co.',
  plan: 'professional',
  createdAt: '2024-01-15T00:00:00Z',
};

export const workspace: Workspace = {
  id: 'ws-1',
  organizationId: 'org-1',
  name: 'Main Workspace',
};

export const currentUser: User = {
  id: 'user-1',
  email: 'alex@acmemarketing.co',
  name: 'Alex Johnson',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  role: 'admin',
  status: 'active',
  organizationId: 'org-1',
};

export const members: User[] = [
  currentUser,
  {
    id: 'user-2',
    email: 'sarah@acmemarketing.co',
    name: 'Sarah Chen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    role: 'member',
    status: 'active',
    organizationId: 'org-1',
  },
  {
    id: 'user-3',
    email: 'mike@agency.com',
    name: 'Mike Torres',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    role: 'member',
    status: 'pending',
    organizationId: 'org-1',
  },
];

export const adAccounts: AdAccount[] = [
  {
    id: 'acc-1',
    workspaceId: 'ws-1',
    platform: 'meta',
    externalAccountId: '1234567890',
    accountName: 'Acme - Meta Business',
    lastSyncedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    dataSinceDate: '2024-01-01T00:00:00Z',
  },
  {
    id: 'acc-2',
    workspaceId: 'ws-1',
    platform: 'tiktok',
    externalAccountId: '9876543210',
    accountName: 'Acme - TikTok Ads',
    lastSyncedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    dataSinceDate: '2024-03-01T00:00:00Z',
  },
  {
    id: 'acc-3',
    workspaceId: 'ws-1',
    platform: 'linkedin',
    externalAccountId: '5555555555',
    accountName: 'Acme - LinkedIn Campaign',
    lastSyncedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    dataSinceDate: '2024-02-01T00:00:00Z',
  },
];

// Thumbnail images from Unsplash (free to use)
const thumbnails = [
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1556742111-a301076d9d18?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=400&fit=crop',
];

const campaigns = [
  { id: 'camp-1', name: 'Summer Sale 2024', adsetId: 'as-1', adsetName: 'Retargeting - Website Visitors' },
  { id: 'camp-1', name: 'Summer Sale 2024', adsetId: 'as-2', adsetName: 'Lookalike - Top Customers' },
  { id: 'camp-2', name: 'Brand Awareness Q3', adsetId: 'as-3', adsetName: 'Broad - US 25-45' },
  { id: 'camp-2', name: 'Brand Awareness Q3', adsetId: 'as-4', adsetName: 'Interest - Fitness & Health' },
  { id: 'camp-3', name: 'Product Launch - Pro', adsetId: 'as-5', adsetName: 'Custom - Email List' },
  { id: 'camp-3', name: 'Product Launch - Pro', adsetId: 'as-6', adsetName: 'Prospecting - Cold' },
  { id: 'camp-4', name: 'Holiday Campaign', adsetId: 'as-7', adsetName: 'Retargeting - Cart Abandoners' },
  { id: 'camp-5', name: 'Lead Gen - B2B', adsetId: 'as-8', adsetName: 'Professional - Decision Makers' },
];

const adNames = [
  'UGC Testimonial - Happy Customer Story',
  'Product Demo - 60s Overview',
  'Static Image - Bold Headline',
  'Carousel - 3 Key Benefits',
  'Video Hook - "Stop Scrolling"',
  'Talking Head - CEO Explainer',
  'Before/After Transformation',
  'Social Proof - 10k Reviews',
  'Urgency - Limited Time Offer',
  'Problem-Solution Video',
  'Feature Highlight - New Dashboard',
  'Influencer Collab - @fitguru',
  'Animation - How It Works',
  'Text-Only Bold Statement',
  'Customer Journey Story',
  'Comparison - vs Competitor',
  'Tutorial - Quick Start Guide',
  'Case Study - 300% ROI',
  'Seasonal - Back to School',
  'Retargeting - You Left Something',
  'Black Friday Countdown',
  'New Collection Reveal',
  'Free Trial - No Credit Card',
  'Testimonial - Video Review',
  'Lifestyle - Morning Routine',
];

const ctaOptions = ['Learn More', 'Shop Now', 'Sign Up', 'Get Started', 'Download', 'Watch More', 'Book Now'];
const placementTypes = ['Feed', 'Stories', 'Reels', 'Audience Network', 'In-Stream Video'];
const devices = ['Mobile', 'Desktop', 'All Devices'];
const landingPages = [
  'https://acme.com/products/pro',
  'https://acme.com/sale',
  'https://acme.com/free-trial',
  'https://acme.com/blog/case-study',
  'https://acme.com/shop',
];

export const ads: Ad[] = adNames.map((name, i) => {
  const camp = campaigns[i % campaigns.length];
  const accountId = i < 15 ? 'acc-1' : i < 20 ? 'acc-2' : 'acc-3';
  const platform = accountId === 'acc-1' ? 'meta' : accountId === 'acc-2' ? 'tiktok' : 'linkedin';
  const isVideo = i % 3 !== 2;

  return {
    id: `ad-${i + 1}`,
    adAccountId: accountId,
    externalAdId: `ext-${100000 + i}`,
    adName: name,
    adType: i % 4 === 3 ? 'carousel' : isVideo ? 'video' : 'image',
    status: i % 5 === 4 ? 'paused' : i % 7 === 6 ? 'inactive' : 'active',
    adsetId: camp.adsetId,
    adsetName: camp.adsetName,
    campaignId: camp.id,
    campaignName: camp.name,
    facebookPage: platform === 'meta' ? 'Acme Marketing' : undefined,
    landingPage: landingPages[i % landingPages.length],
    callToAction: ctaOptions[i % ctaOptions.length],
    placementType: placementTypes[i % placementTypes.length],
    device: devices[i % devices.length],
    thumbnailUrl: thumbnails[i % thumbnails.length],
    imageUrl: thumbnails[i % thumbnails.length],
    adCopyText: `${name} — Transform your business with our proven solution. Join 50,000+ customers who've already made the switch. Start your free trial today.`,
    platform,
  };
});

// Generate 6 months of daily metrics
function generateMetrics(): AdMetrics[] {
  const metrics: AdMetrics[] = [];
  const today = new Date();
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  let metricId = 1;

  for (const ad of ads) {
    const baseSpend = 50 + Math.random() * 450;
    const baseImpressions = 1000 + Math.random() * 49000;
    const isVideo = ad.adType === 'video';

    const currentDate = new Date(sixMonthsAgo);
    while (currentDate <= today) {
      // Add some variance and trend
      const dayOfWeek = currentDate.getDay();
      const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1.1;
      const trendMultiplier = 0.8 + (0.4 * (currentDate.getTime() - sixMonthsAgo.getTime()) / (today.getTime() - sixMonthsAgo.getTime()));

      const spend = baseSpend * weekendMultiplier * trendMultiplier * (0.8 + Math.random() * 0.4);
      const impressions = Math.floor(baseImpressions * weekendMultiplier * trendMultiplier * (0.7 + Math.random() * 0.6));
      const ctr = 0.01 + Math.random() * 0.04;
      const clicks = Math.floor(impressions * ctr);
      const cpm = (spend / impressions) * 1000;
      const cpc = clicks > 0 ? spend / clicks : 0;

      const purchases = Math.floor(clicks * (0.02 + Math.random() * 0.08));
      const roas = purchases > 0 ? (purchases * 45 * (0.8 + Math.random() * 0.4)) / spend : 0;

      metrics.push({
        id: `metric-${metricId++}`,
        adId: ad.id,
        date: currentDate.toISOString().split('T')[0],
        amountSpent: Math.round(spend * 100) / 100,
        impressions,
        reach: Math.floor(impressions * 0.85),
        clicks,
        cpc: Math.round(cpc * 100) / 100,
        cpm: Math.round(cpm * 100) / 100,
        ctr: Math.round(ctr * 10000) / 100,
        outboundClicks: Math.floor(clicks * 0.7),
        outboundCtr: Math.round(ctr * 0.7 * 10000) / 100,
        linkClicks: Math.floor(clicks * 0.85),
        linkClicksCtr: Math.round(ctr * 0.85 * 10000) / 100,
        costPerLinkClick: Math.round((spend / Math.max(1, Math.floor(clicks * 0.85))) * 100) / 100,
        videoPlays: isVideo ? Math.floor(impressions * 0.65) : undefined,
        videoP25: isVideo ? Math.floor(impressions * 0.45) : undefined,
        videoP50: isVideo ? Math.floor(impressions * 0.3) : undefined,
        videoP75: isVideo ? Math.floor(impressions * 0.18) : undefined,
        videoP100: isVideo ? Math.floor(impressions * 0.08) : undefined,
        videoHoldRate: isVideo ? Math.round((0.2 + Math.random() * 0.5) * 100) / 100 : undefined,
        videoHookRate: isVideo ? Math.round((0.3 + Math.random() * 0.5) * 100) / 100 : undefined,
        likes: Math.floor(impressions * 0.002 * (0.5 + Math.random())),
        comments: Math.floor(impressions * 0.0005 * (0.5 + Math.random())),
        shares: Math.floor(impressions * 0.0003 * (0.5 + Math.random())),
        saves: Math.floor(impressions * 0.001 * (0.5 + Math.random())),
        purchases,
        leads: Math.floor(clicks * 0.05 * (0.5 + Math.random())),
        addToCart: Math.floor(purchases * 3),
        costPerPurchase: purchases > 0 ? Math.round((spend / purchases) * 100) / 100 : 0,
        roas: Math.round(roas * 100) / 100,
        lifetimeSpent: Math.round(spend * 45 * 100) / 100,
        pagePhotoViews: Math.floor(impressions * 0.1),
        estimatedAdRecallers: Math.floor(impressions * 0.05),
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  return metrics;
}

export const adMetrics: AdMetrics[] = generateMetrics();

export const superadsScores: SuperadsScores[] = ads.map(ad => ({
  adId: ad.id,
  startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  clickScore: Math.floor(30 + Math.random() * 70),
  conversionScore: Math.floor(20 + Math.random() * 80),
  engagementScore: Math.floor(25 + Math.random() * 75),
  holdScore: ad.adType === 'video' ? Math.floor(20 + Math.random() * 80) : 0,
  hookScore: ad.adType === 'video' ? Math.floor(30 + Math.random() * 70) : 0,
}));

const creativeStyles = ['UGC', 'Testimonial', 'Demo', 'Talking Head', 'Animation', 'Lifestyle', 'Comparison'];
const emotions = ['Trust', 'Urgency', 'Curiosity', 'Joy', 'Fear of Missing Out', 'Empathy', 'Excitement'];
const messageStrategies = ['Problem-Solution', 'Social Proof', 'Feature Highlight', 'Storytelling', 'Comparison', 'Authority'];
const videoHookTypes = ['Question', 'Bold Statement', 'Story', 'Statistic', 'Humor', 'Challenge'];
const camerStyles = ['Handheld', 'Static', 'Cinematic', 'POV', 'Aerial'];
const paces = ['Fast', 'Medium', 'Slow'];

export const creativeBreakdowns: CreativeBreakdown[] = ads.map((ad, i) => ({
  adId: ad.id,
  creativeStyle: creativeStyles[i % creativeStyles.length],
  emotion: emotions[i % emotions.length],
  productName: 'Acme Pro Suite',
  valueProposition: i % 3 === 0 ? 'Save time and money' : i % 3 === 1 ? 'Grow your business 3x faster' : 'Enterprise-grade at SMB prices',
  hasPromotion: i % 4 === 0,
  scenes: ad.adType === 'video' ? `Opening hook with ${i % 2 === 0 ? 'person speaking to camera' : 'product in use'}, followed by key benefits showcase, closing with strong CTA` : 'Single frame with product hero shot and overlay text',
  peoplePresent: i % 3 !== 2,
  messageStrategy: messageStrategies[i % messageStrategies.length],
  videoHookType: ad.adType === 'video' ? videoHookTypes[i % videoHookTypes.length] : undefined,
  videoCameraStyle: ad.adType === 'video' ? camerStyles[i % camerStyles.length] : undefined,
  videoPace: ad.adType === 'video' ? paces[i % paces.length] : undefined,
  videoVoiceover: ad.adType === 'video' ? i % 2 === 0 : undefined,
  imageHookType: ad.adType === 'image' ? ['Question', 'Statement', 'Number'][i % 3] : undefined,
  imageCameraStyle: ad.adType === 'image' ? ['Product Shot', 'Lifestyle', 'Flat Lay'][i % 3] : undefined,
}));

export const boards: Board[] = [
  {
    id: 'board-1',
    workspaceId: 'ws-1',
    name: 'Performance Overview',
    description: 'High-level campaign performance metrics',
    isPublished: true,
    createdAt: '2024-08-01T00:00:00Z',
    reports: [],
  },
  {
    id: 'board-2',
    workspaceId: 'ws-1',
    name: 'Creative Intelligence',
    description: 'AI-powered creative performance analysis',
    isPublished: false,
    createdAt: '2024-09-15T00:00:00Z',
    reports: [],
  },
  {
    id: 'board-3',
    workspaceId: 'ws-1',
    name: 'Video Analytics',
    description: 'Deep dive into video ad performance',
    isPublished: false,
    createdAt: '2024-10-01T00:00:00Z',
    reports: [],
  },
];

export const reports: Report[] = [
  {
    id: 'report-1',
    workspaceId: 'ws-1',
    boardId: 'board-1',
    name: 'Top Ads by Spend',
    description: 'Your best performing ads ranked by total spend',
    isPublished: true,
    reportType: 'gallery',
    config: {
      accountIds: ['acc-1', 'acc-2'],
      dateRange: { preset: 'last_30_days', start: '', end: '' },
      groupBy: 'adName',
      sortBy: 'amountSpent',
      sortOrder: 'desc',
      metrics: ['amountSpent', 'impressions', 'ctr', 'roas'],
      filters: [],
      chartSettings: { cardsSize: 'medium', itemsPerPage: 12 },
    },
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-08-01T00:00:00Z',
  },
  {
    id: 'report-2',
    workspaceId: 'ws-1',
    boardId: 'board-1',
    name: 'Campaign Performance',
    description: 'Spend and ROAS broken down by campaign',
    isPublished: true,
    reportType: 'bar',
    config: {
      accountIds: ['acc-1'],
      dateRange: { preset: 'this_month', start: '', end: '' },
      groupBy: 'campaignName',
      sortBy: 'amountSpent',
      sortOrder: 'desc',
      metrics: ['amountSpent', 'roas', 'cpc'],
      filters: [],
      chartSettings: {},
    },
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-08-05T00:00:00Z',
  },
  {
    id: 'report-3',
    workspaceId: 'ws-1',
    boardId: 'board-1',
    name: 'Spend Over Time',
    description: 'Daily spend trend across all campaigns',
    isPublished: false,
    reportType: 'line',
    config: {
      accountIds: ['acc-1', 'acc-2', 'acc-3'],
      dateRange: { preset: 'last_30_days', start: '', end: '' },
      groupBy: 'date',
      sortBy: 'date',
      sortOrder: 'asc',
      metrics: ['amountSpent', 'impressions'],
      filters: [],
      chartSettings: {},
    },
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-08-10T00:00:00Z',
  },
  {
    id: 'report-4',
    workspaceId: 'ws-1',
    boardId: 'board-2',
    name: 'Creative Style Analysis',
    description: 'Compare performance across creative types (UGC, Demo, Testimonial)',
    isPublished: false,
    reportType: 'bar',
    config: {
      accountIds: ['acc-1'],
      dateRange: { preset: 'last_30_days', start: '', end: '' },
      groupBy: 'creativeStyle',
      sortBy: 'roas',
      sortOrder: 'desc',
      metrics: ['roas', 'ctr', 'amountSpent'],
      filters: [],
      chartSettings: {},
    },
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-09-15T00:00:00Z',
  },
  {
    id: 'report-5',
    workspaceId: 'ws-1',
    boardId: 'board-2',
    name: 'Winning Creatives Gallery',
    description: 'Top performing creatives with AI scores',
    isPublished: false,
    reportType: 'gallery',
    config: {
      accountIds: ['acc-1', 'acc-2'],
      dateRange: { preset: 'last_14_days', start: '', end: '' },
      groupBy: 'adName',
      sortBy: 'roas',
      sortOrder: 'desc',
      metrics: ['roas', 'amountSpent', 'ctr'],
      filters: [{ field: 'status', operator: 'equals', value: 'active' }],
      chartSettings: { cardsSize: 'large' },
    },
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-09-20T00:00:00Z',
  },
  {
    id: 'report-6',
    workspaceId: 'ws-1',
    boardId: 'board-3',
    name: 'Video Hook Rate Analysis',
    description: 'Which video hooks capture attention best',
    isPublished: false,
    reportType: 'bar',
    config: {
      accountIds: ['acc-1', 'acc-2'],
      dateRange: { preset: 'last_30_days', start: '', end: '' },
      groupBy: 'videoHookType',
      sortBy: 'videoHookRate',
      sortOrder: 'desc',
      metrics: ['videoHookRate', 'videoHoldRate', 'amountSpent'],
      filters: [{ field: 'adType', operator: 'equals', value: 'video' }],
      chartSettings: {},
    },
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-10-01T00:00:00Z',
  },
  {
    id: 'report-7',
    workspaceId: 'ws-1',
    boardId: 'board-3',
    name: 'Video Completion Funnel',
    description: 'Audience drop-off at 25%, 50%, 75%, and 100%',
    isPublished: false,
    reportType: 'area',
    config: {
      accountIds: ['acc-1'],
      dateRange: { preset: 'last_30_days', start: '', end: '' },
      groupBy: 'adName',
      sortBy: 'videoP100',
      sortOrder: 'desc',
      metrics: ['videoP25', 'videoP50', 'videoP75', 'videoP100'],
      filters: [{ field: 'adType', operator: 'equals', value: 'video' }],
      chartSettings: {},
    },
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: '2024-10-05T00:00:00Z',
  },
];

// Link reports to boards
boards.forEach(board => {
  board.reports = reports.filter(r => r.boardId === board.id);
});

export const aiConversations: AIConversation[] = [];

// Helper: get aggregated metrics for date range
export function getAggregatedMetrics(
  startDate: string,
  endDate: string,
  accountIds?: string[]
): {
  totalSpend: number;
  totalImpressions: number;
  avgCtr: number;
  avgCpc: number;
  prevSpend: number;
  prevImpressions: number;
  prevCtr: number;
  prevCpc: number;
} {
  const filteredAds = accountIds?.length
    ? ads.filter(a => accountIds.includes(a.adAccountId))
    : ads;

  const adIds = new Set(filteredAds.map(a => a.id));

  const start = new Date(startDate);
  const end = new Date(endDate);
  const periodDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - periodDays);

  const currentMetrics = adMetrics.filter(m => {
    const d = new Date(m.date);
    return adIds.has(m.adId) && d >= start && d <= end;
  });

  const prevMetrics = adMetrics.filter(m => {
    const d = new Date(m.date);
    return adIds.has(m.adId) && d >= prevStart && d <= prevEnd;
  });

  const sum = (arr: AdMetrics[], key: keyof AdMetrics) =>
    arr.reduce((acc, m) => acc + ((m[key] as number) || 0), 0);

  const totalSpend = sum(currentMetrics, 'amountSpent');
  const totalImpressions = sum(currentMetrics, 'impressions');
  const totalClicks = sum(currentMetrics, 'clicks');

  const prevSpend = sum(prevMetrics, 'amountSpent');
  const prevImpressions = sum(prevMetrics, 'impressions');
  const prevClicks = sum(prevMetrics, 'clicks');

  return {
    totalSpend,
    totalImpressions,
    avgCtr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
    avgCpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
    prevSpend,
    prevImpressions,
    prevCtr: prevImpressions > 0 ? (prevClicks / prevImpressions) * 100 : 0,
    prevCpc: prevClicks > 0 ? prevSpend / prevClicks : 0,
  };
}
