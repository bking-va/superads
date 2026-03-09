// ─── Shared domain types (mirrors client/src/types/index.ts) ─────────────────
// These are the exact shapes the frontend expects in every API response.

export type Platform = 'meta' | 'tiktok' | 'linkedin' | 'google';
export type AdType = 'video' | 'image' | 'carousel';
export type AdStatus = 'active' | 'paused' | 'inactive';
export type ReportType = 'gallery' | 'bar' | 'line' | 'area' | 'stacked_bar' | 'table';
export type Plan = 'free' | 'professional';
export type UserRole = 'admin' | 'member';
export type UserStatus = 'active' | 'pending';

export interface Organization {
  id: string;
  name: string;
  plan: Plan;
  createdAt: string;
  logoUrl?: string;
}

export interface AdAccount {
  id: string;
  workspaceId: string;
  platform: Platform;
  externalAccountId: string;
  accountName: string;
  lastSyncedAt: string;
  dataSinceDate: string;
  syncEnabled?: boolean;
}

export interface Ad {
  id: string;
  adAccountId: string;
  externalAdId: string;
  adName: string;
  adType: AdType;
  status: AdStatus;
  adsetId: string;
  adsetName: string;
  campaignId: string;
  campaignName: string;
  facebookPage?: string;
  landingPage?: string;
  callToAction?: string;
  placementType?: string;
  device?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  imageUrl?: string;
  adCopyText?: string;
  platform: Platform;
}

export interface SuperadsScores {
  adId: string;
  startDate: string;
  endDate: string;
  clickScore: number;
  conversionScore: number;
  engagementScore: number;
  holdScore: number;
  hookScore: number;
}

export interface CreativeBreakdown {
  adId: string;
  creativeStyle: string;
  emotion: string;
  productName: string;
  valueProposition: string;
  hasPromotion: boolean;
  scenes: string;
  peoplePresent: boolean;
  messageStrategy: string;
  videoHookType?: string;
  videoCameraStyle?: string;
  videoPace?: string;
  videoVoiceover?: boolean;
  imageHookType?: string;
  imageCameraStyle?: string;
}

export interface Filter {
  field: string;
  operator: string;
  value: string;
}

export interface DateRange {
  preset?: string;
  start: string;
  end: string;
}

export interface ReportConfig {
  accountIds: string[];
  dateRange: DateRange;
  groupBy: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  metrics: string[];
  filters: Filter[];
  chartSettings: Record<string, unknown>;
}

export interface Report {
  id: string;
  workspaceId: string;
  boardId?: string;
  name: string;
  description?: string;
  isPublished: boolean;
  reportType: ReportType;
  config: ReportConfig;
  updatedAt: string;
  createdAt: string;
}

export interface Board {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  isPublished: boolean;
  createdAt: string;
  reports: Report[];
}

export interface AggregatedAdData {
  groupKey: string;
  groupLabel: string;
  adIds: string[];
  thumbnailUrl?: string;
  adType?: AdType;
  status?: AdStatus;
  platform?: Platform;
  amountSpent: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpc: number;
  cpm: number;
  ctr: number;
  outboundClicks: number;
  linkClicks: number;
  videoPlays?: number;
  videoHookRate?: number;
  videoHoldRate?: number;
  videoP100?: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  purchases: number;
  leads: number;
  addToCart: number;
  costPerPurchase: number;
  roas: number;
  scores?: SuperadsScores;
  creative?: CreativeBreakdown;
}

export interface HomeSummary {
  totalSpend: number;
  totalImpressions: number;
  avgCtr: number;
  avgCpc: number;
  prevSpend: number;
  prevImpressions: number;
  prevCtr: number;
  prevCpc: number;
  activeAds: number;
  prevActiveAds: number;
}

// ─── Internal / backend-only types ───────────────────────────────────────────

export interface AuthContext {
  userId: string;
  workspaceId: string;
  organizationId: string;
  role: UserRole;
}

export interface OAuthStartResponse {
  authorizationUrl: string;
  state: string;
}

export interface OAuthConnectBody {
  platform: Platform;
  externalAccountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiry: string;
  dataSinceDate: string;
  scopes?: string[];
}

// BigQuery row shape for ad_metrics table
export interface BQMetricRow {
  metric_date: string;
  workspace_id: string;
  ad_account_id: string;
  ad_id: string;
  external_ad_id: string;
  platform: string;
  amount_spent: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpc: number;
  cpm: number;
  ctr: number;
  outbound_clicks: number;
  link_clicks: number;
  cost_per_link_click: number;
  video_plays: number | null;
  video_p25: number | null;
  video_p50: number | null;
  video_p75: number | null;
  video_p100: number | null;
  video_hold_rate: number | null;
  video_hook_rate: number | null;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  purchases: number;
  leads: number;
  add_to_cart: number;
  cost_per_purchase: number;
  roas: number;
  lifetime_spent: number;
  page_photo_views: number;
  estimated_ad_recallers: number;
}
