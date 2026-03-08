import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ExternalLink, Play, Image as ImageIcon } from 'lucide-react';
import type { AggregatedAdData } from '../../types';
import { ScoreBar } from '../ui/ScoreBar';
import { StatusDot } from '../ui/StatusDot';
import { PlatformLogo, PlatformBadge } from '../ui/PlatformLogo';
import { formatMetric, getMetricLabel } from '../../utils';
import { ads, adAccounts } from '../../data/mockData';

interface AdDetailModalProps {
  item: AggregatedAdData;
  onClose: () => void;
}

function MetricRow({ label, value, metricKey }: { label: string; value: number; metricKey: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-semibold text-gray-800 tabular-nums">{formatMetric(value, metricKey)}</span>
    </div>
  );
}

function MetricSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden mb-2">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">{title}</span>
        <span className="text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="px-3 py-1">{children}</div>}
    </div>
  );
}

export function AdDetailModal({ item, onClose }: AdDetailModalProps) {
  const ad = ads.find(a => a.id === item.adIds[0]);
  const account = ad ? adAccounts.find(acc => acc.id === ad.adAccountId) : null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-gray-900 truncate">{item.groupLabel}</h2>
            <p className="text-xs text-gray-400">Ad name</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
            {item.platform && <PlatformBadge platform={item.platform} />}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Ad preview */}
          <div className="w-80 flex-shrink-0 border-r border-gray-100 flex flex-col">
            <div className="flex-1 bg-gray-50 flex items-center justify-center p-4 overflow-hidden">
              {item.thumbnailUrl ? (
                <div className="relative w-full">
                  <img
                    src={item.thumbnailUrl}
                    alt={item.groupLabel}
                    className="w-full rounded-xl object-cover shadow-md"
                  />
                  {item.adType === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors">
                        <Play size={20} fill="white" className="text-white ml-1" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-48 bg-gray-200 rounded-xl flex items-center justify-center text-gray-400">
                  <ImageIcon size={40} />
                </div>
              )}
            </div>
            {/* Platform tabs */}
            <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-2">
              {item.platform && <PlatformLogo platform={item.platform} size={20} />}
              {ad?.landingPage && (
                <a
                  href={ad.landingPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-[#2d7a4f] hover:underline"
                >
                  <ExternalLink size={11} />
                  Landing page
                </a>
              )}
            </div>
          </div>

          {/* Right: Data panel */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-thin">
            {/* Dimensions */}
            <MetricSection title="Dimensions">
              <div className="space-y-0">
                {ad && (
                  <>
                    {item.status && (
                      <div className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-xs text-gray-500">Status</span>
                        <StatusDot status={item.status} showLabel />
                      </div>
                    )}
                    <div className="flex items-center justify-between py-2 border-b border-gray-50">
                      <span className="text-xs text-gray-500">Ad type</span>
                      <span className="text-xs font-medium text-gray-800 capitalize">{ad.adType}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-50">
                      <span className="text-xs text-gray-500">Campaign</span>
                      <span className="text-xs font-medium text-gray-800 max-w-40 truncate text-right">{ad.campaignName}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-50">
                      <span className="text-xs text-gray-500">Ad set</span>
                      <span className="text-xs font-medium text-gray-800 max-w-40 truncate text-right">{ad.adsetName}</span>
                    </div>
                    {ad.callToAction && (
                      <div className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-xs text-gray-500">Call to action</span>
                        <span className="text-xs font-medium text-gray-800">{ad.callToAction}</span>
                      </div>
                    )}
                    {ad.placementType && (
                      <div className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-xs text-gray-500">Placement</span>
                        <span className="text-xs font-medium text-gray-800">{ad.placementType}</span>
                      </div>
                    )}
                    {account && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-xs text-gray-500">Account</span>
                        <span className="text-xs font-medium text-gray-800">{account.accountName}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </MetricSection>

            {/* Superads Scores */}
            {item.scores && (
              <MetricSection title="Superads Scores">
                <div className="space-y-3 py-2">
                  <ScoreBar label="Click Score" score={item.scores.clickScore} />
                  <ScoreBar label="Conversion Score" score={item.scores.conversionScore} />
                  <ScoreBar label="Engagement Score" score={item.scores.engagementScore} />
                  {item.adType === 'video' && (
                    <>
                      <ScoreBar label="Hook Score" score={item.scores.hookScore} />
                      <ScoreBar label="Hold Score" score={item.scores.holdScore} />
                    </>
                  )}
                </div>
              </MetricSection>
            )}

            {/* Performance */}
            <MetricSection title="Performance">
              <MetricRow label="Amount Spent" value={item.amountSpent} metricKey="amountSpent" />
              <MetricRow label="Impressions" value={item.impressions} metricKey="impressions" />
              <MetricRow label="Reach" value={item.reach} metricKey="reach" />
              <MetricRow label="Clicks" value={item.clicks} metricKey="clicks" />
              <MetricRow label="CPC" value={item.cpc} metricKey="cpc" />
              <MetricRow label="CPM" value={item.cpm} metricKey="cpm" />
              <MetricRow label="CTR" value={item.ctr} metricKey="ctr" />
              <MetricRow label="Link Clicks" value={item.linkClicks} metricKey="linkClicks" />
            </MetricSection>

            {/* Video */}
            {item.adType === 'video' && item.videoPlays !== undefined && (
              <MetricSection title="Video" defaultOpen={false}>
                <MetricRow label="Video Plays" value={item.videoPlays || 0} metricKey="videoPlays" />
                {item.videoHookRate !== undefined && <MetricRow label="Hook Rate" value={item.videoHookRate} metricKey="videoHookRate" />}
                {item.videoHoldRate !== undefined && <MetricRow label="Hold Rate" value={item.videoHoldRate} metricKey="videoHoldRate" />}
                {item.videoP100 !== undefined && <MetricRow label="Completion Rate" value={item.videoP100} metricKey="videoP100" />}
              </MetricSection>
            )}

            {/* Engagement */}
            <MetricSection title="Engagement" defaultOpen={false}>
              <MetricRow label="Likes" value={item.likes} metricKey="likes" />
              <MetricRow label="Comments" value={item.comments} metricKey="comments" />
              <MetricRow label="Shares" value={item.shares} metricKey="shares" />
              <MetricRow label="Saves" value={item.saves} metricKey="saves" />
            </MetricSection>

            {/* Conversions */}
            <MetricSection title="Conversions" defaultOpen={false}>
              <MetricRow label="Purchases" value={item.purchases} metricKey="purchases" />
              <MetricRow label="ROAS" value={item.roas} metricKey="roas" />
              <MetricRow label="Cost/Purchase" value={item.costPerPurchase} metricKey="costPerPurchase" />
              <MetricRow label="Leads" value={item.leads} metricKey="leads" />
              <MetricRow label="Add to Cart" value={item.addToCart} metricKey="addToCart" />
            </MetricSection>

            {/* Creative Breakdown */}
            {item.creative && (
              <MetricSection title="AI Creative Analysis" defaultOpen={false}>
                {[
                  ['Creative Style', item.creative.creativeStyle],
                  ['Emotion', item.creative.emotion],
                  ['Message Strategy', item.creative.messageStrategy],
                  item.adType === 'video' ? ['Hook Type', item.creative.videoHookType || '—'] : ['Image Hook', item.creative.imageHookType || '—'],
                  item.adType === 'video' ? ['Camera Style', item.creative.videoCameraStyle || '—'] : ['Camera Style', item.creative.imageCameraStyle || '—'],
                  item.adType === 'video' ? ['Pace', item.creative.videoPace || '—'] : null,
                  ['Value Prop', item.creative.valueProposition],
                  ['People Present', item.creative.peoplePresent ? 'Yes' : 'No'],
                  ['Has Promotion', item.creative.hasPromotion ? 'Yes' : 'No'],
                ].filter((x): x is string[] => x !== null).map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className="text-xs font-medium text-gray-800 max-w-40 truncate text-right">{value}</span>
                  </div>
                ))}
              </MetricSection>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
