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

export interface Workspace {
  id: string;
  organizationId: string;
  name: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  status: UserStatus;
  organizationId: string;
}

export interface AdAccount {
  id: string;
  workspaceId: string;
  platform: Platform;
  externalAccountId: string;
  accountName: string;
  lastSyncedAt: string;
  dataSinceDate: string;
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

export interface AdMetrics {
  id: string;
  adId: string;
  date: string;
  amountSpent: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpc: number;
  cpm: number;
  ctr: number;
  outboundClicks: number;
  outboundCtr: number;
  linkClicks: number;
  linkClicksCtr: number;
  costPerLinkClick: number;
  videoPlays?: number;
  videoP25?: number;
  videoP50?: number;
  videoP75?: number;
  videoP100?: number;
  videoHoldRate?: number;
  videoHookRate?: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  purchases: number;
  leads: number;
  addToCart: number;
  costPerPurchase: number;
  roas: number;
  lifetimeSpent: number;
  pagePhotoViews: number;
  estimatedAdRecallers: number;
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

export interface FilterCondition {
  field: string;
  operator: string;
  value: string;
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
  chartSettings: {
    cardsOrientation?: string;
    cardsSize?: 'small' | 'medium' | 'large';
    itemsPerPage?: number;
    hideThumbnails?: boolean;
    attributionWindow?: string;
    density?: 'full' | 'compact' | 'minimal';
  };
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

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIConversation {
  id: string;
  workspaceId: string;
  userId: string;
  messages: AIMessage[];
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
