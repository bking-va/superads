import React, { useState } from 'react';
import { Plus, X, ChevronDown } from 'lucide-react';
import type { Filter } from '../../types';

const FILTER_DIMENSIONS = [
  { label: 'Ad Status', value: 'status', options: ['active', 'paused', 'inactive'] },
  { label: 'Ad Type', value: 'adType', options: ['video', 'image', 'carousel'] },
  { label: 'Platform', value: 'platform', options: ['meta', 'tiktok', 'linkedin', 'google'] },
  { label: 'Campaign Name', value: 'campaignName', options: [] },
  { label: 'Creative Style', value: 'creativeStyle', options: ['UGC', 'Testimonial', 'Demo', 'Talking Head', 'Animation', 'Lifestyle', 'Comparison'] },
  { label: 'Emotion', value: 'emotion', options: ['Trust', 'Urgency', 'Curiosity', 'Joy', 'Fear of Missing Out', 'Empathy', 'Excitement'] },
  { label: 'Message Strategy', value: 'messageStrategy', options: ['Problem-Solution', 'Social Proof', 'Feature Highlight', 'Storytelling', 'Comparison', 'Authority'] },
  { label: 'Video Hook Type', value: 'videoHookType', options: ['Question', 'Bold Statement', 'Story', 'Statistic', 'Humor', 'Challenge'] },
];

const GROUP_BY_OPTIONS = [
  { label: 'Ad Name', value: 'adName' },
  { label: 'Campaign', value: 'campaignName' },
  { label: 'Ad Set', value: 'adsetName' },
  { label: 'Ad Type', value: 'adType' },
  { label: 'Platform', value: 'platform' },
  { label: 'Status', value: 'status' },
  { label: 'Creative Style', value: 'creativeStyle' },
  { label: 'Emotion', value: 'emotion' },
  { label: 'Message Strategy', value: 'messageStrategy' },
  { label: 'Video Hook Type', value: 'videoHookType' },
  { label: 'Video Camera Style', value: 'videoCameraStyle' },
  { label: 'Video Pace', value: 'videoPace' },
];

interface FilterBarProps {
  filters: Filter[];
  groupBy: string;
  onFiltersChange: (filters: Filter[]) => void;
  onGroupByChange: (groupBy: string) => void;
}

export function FilterBar({ filters, groupBy, onFiltersChange, onGroupByChange }: FilterBarProps) {
  const [addingFilter, setAddingFilter] = useState(false);
  const [newFilter, setNewFilter] = useState<Partial<Filter>>({});
  const [groupByOpen, setGroupByOpen] = useState(false);

  const selectedDim = FILTER_DIMENSIONS.find(d => d.value === newFilter.field);

  const addFilter = () => {
    if (newFilter.field && newFilter.value) {
      onFiltersChange([...filters, { field: newFilter.field, operator: 'equals', value: newFilter.value }]);
      setNewFilter({});
      setAddingFilter(false);
    }
  };

  return (
    <div className="space-y-2">
      {/* Row 1: Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((f, i) => {
          const dim = FILTER_DIMENSIONS.find(d => d.value === f.field);
          return (
            <span key={i} className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-full text-xs text-blue-800 font-medium">
              <span className="text-blue-400">{dim?.label || f.field}</span>
              <span>= {f.value}</span>
              <button onClick={() => onFiltersChange(filters.filter((_, j) => j !== i))} className="text-blue-400 hover:text-blue-700">
                <X size={11} />
              </button>
            </span>
          );
        })}

        {addingFilter ? (
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1">
            <select
              className="text-xs text-gray-700 bg-transparent outline-none"
              value={newFilter.field || ''}
              onChange={e => setNewFilter({ field: e.target.value })}
            >
              <option value="">Select dimension</option>
              {FILTER_DIMENSIONS.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            {newFilter.field && (
              <>
                <span className="text-xs text-gray-400 px-1">=</span>
                {selectedDim?.options.length ? (
                  <select
                    className="text-xs text-gray-700 bg-transparent outline-none"
                    value={newFilter.value || ''}
                    onChange={e => setNewFilter(prev => ({ ...prev, value: e.target.value }))}
                  >
                    <option value="">Select value</option>
                    {selectedDim.options.map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Value..."
                    className="text-xs text-gray-700 bg-transparent outline-none w-24"
                    value={newFilter.value || ''}
                    onChange={e => setNewFilter(prev => ({ ...prev, value: e.target.value }))}
                  />
                )}
              </>
            )}
            <button onClick={addFilter} className="text-xs text-[#2d7a4f] font-medium ml-1 hover:text-[#1a3a2a]">Add</button>
            <button onClick={() => { setAddingFilter(false); setNewFilter({}); }} className="text-xs text-gray-400 hover:text-gray-600">
              <X size={12} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddingFilter(true)}
            className="flex items-center gap-1 px-2.5 py-1 text-xs text-gray-600 border border-dashed border-gray-300 rounded-full hover:border-gray-400 transition-colors"
          >
            <Plus size={12} />
            Add filter
          </button>
        )}
      </div>

      {/* Row 2: Group by */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Group by:</span>
        <div className="relative">
          <button
            onClick={() => setGroupByOpen(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:border-gray-300 transition-colors"
          >
            {GROUP_BY_OPTIONS.find(o => o.value === groupBy)?.label || groupBy}
            <ChevronDown size={12} />
          </button>
          {groupByOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setGroupByOpen(false)} />
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-20 w-48 py-1 max-h-64 overflow-y-auto">
                {GROUP_BY_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { onGroupByChange(opt.value); setGroupByOpen(false); }}
                    className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${
                      groupBy === opt.value ? 'bg-[#1a3a2a] text-white' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
