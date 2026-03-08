import React, { useState } from 'react';
import { Plus, X, ChevronDown } from 'lucide-react';
import { getMetricLabel, getMetricColor } from '../../utils';

const METRIC_CATEGORIES = {
  Performance: ['amountSpent', 'impressions', 'reach', 'clicks', 'cpc', 'cpm', 'ctr', 'outboundClicks', 'linkClicks', 'costPerLinkClick', 'estimatedAdRecallers'],
  Video: ['videoPlays', 'videoHookRate', 'videoHoldRate', 'videoP25', 'videoP50', 'videoP75', 'videoP100'],
  Engagement: ['likes', 'comments', 'shares', 'saves'],
  Conversion: ['purchases', 'leads', 'addToCart', 'costPerPurchase', 'roas'],
  'Vendasta Scores': ['clickScore', 'conversionScore', 'engagementScore', 'holdScore', 'hookScore'],
};

interface MetricPickerProps {
  selected: string[];
  onChange: (metrics: string[]) => void;
}

export function MetricPicker({ selected, onChange }: MetricPickerProps) {
  const [open, setOpen] = useState(false);

  const toggle = (key: string) => {
    if (selected.includes(key)) {
      onChange(selected.filter(s => s !== key));
    } else {
      onChange([...selected, key]);
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {selected.map((key, i) => (
        <span
          key={key}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-700"
        >
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: getMetricColor(i) }}
          />
          {getMetricLabel(key)}
          <button
            onClick={() => toggle(key)}
            className="text-gray-400 hover:text-gray-600 transition-colors ml-0.5"
          >
            <X size={11} />
          </button>
        </span>
      ))}

      <div className="relative">
        <button
          onClick={() => setOpen(v => !v)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors border border-gray-200"
        >
          <Plus size={12} />
          Add metric
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-20 w-64 max-h-80 overflow-y-auto py-2">
              {Object.entries(METRIC_CATEGORIES).map(([category, keys]) => (
                <div key={category}>
                  <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{category}</div>
                  {keys.map(key => (
                    <button
                      key={key}
                      onClick={() => toggle(key)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-sm hover:bg-gray-50 transition-colors ${
                        selected.includes(key) ? 'text-[#1a3a2a] font-medium' : 'text-gray-700'
                      }`}
                    >
                      <span>{getMetricLabel(key)}</span>
                      {selected.includes(key) && (
                        <span className="text-[#1a3a2a]">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
