import React, { useState } from 'react';
import { Play, Image as ImageIcon } from 'lucide-react';
import type { AggregatedAdData } from '../../types';
import { formatMetric, getMetricLabel } from '../../utils';
import { AdDetailModal } from './AdDetailModal';

interface GalleryGridProps {
  data: AggregatedAdData[];
  primaryMetric: string;
  size?: 'small' | 'medium' | 'large';
}

function AdCard({ item, primaryMetric, onClick }: { item: AggregatedAdData; primaryMetric: string; onClick: () => void }) {
  const value = item[primaryMetric as keyof AggregatedAdData] as number;
  const isVideo = item.adType === 'video';

  return (
    <button
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#2d7a4f] hover:shadow-md transition-all text-left group"
    >
      {/* Thumbnail */}
      <div className="relative bg-gray-100 aspect-square overflow-hidden">
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.groupLabel}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ImageIcon size={32} />
          </div>
        )}
        {isVideo && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium">
            <Play size={9} fill="white" />
            Video
          </div>
        )}
        {item.adIds.length > 1 && (
          <div className="absolute top-2 right-2 bg-[#1a3a2a]/80 text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium">
            {item.adIds.length} ads
          </div>
        )}
      </div>
      {/* Info */}
      <div className="p-3">
        <p className="text-xs font-semibold text-gray-800 truncate mb-1" title={item.groupLabel}>
          {item.groupLabel}
        </p>
        <p className="text-sm font-bold text-gray-900">
          {typeof value === 'number' ? formatMetric(value, primaryMetric) : '—'}
        </p>
        <p className="text-[11px] text-gray-400">{getMetricLabel(primaryMetric)}</p>
      </div>
    </button>
  );
}

export function GalleryGrid({ data, primaryMetric, size = 'medium' }: GalleryGridProps) {
  const [selectedItem, setSelectedItem] = useState<AggregatedAdData | null>(null);

  const gridCols = size === 'small' ? 'grid-cols-5 lg:grid-cols-6' : size === 'large' ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-3 lg:grid-cols-4';

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <ImageIcon size={40} className="mb-3 text-gray-300" />
        <p className="text-sm font-medium">No ads found</p>
        <p className="text-xs mt-1">Try adjusting your filters or date range</p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid ${gridCols} gap-4`}>
        {data.map(item => (
          <AdCard
            key={item.groupKey}
            item={item}
            primaryMetric={primaryMetric}
            onClick={() => setSelectedItem(item)}
          />
        ))}
      </div>

      {selectedItem && (
        <AdDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </>
  );
}
