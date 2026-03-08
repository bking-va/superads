import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Image as ImageIcon } from 'lucide-react';
import type { AggregatedAdData } from '../../types';
import { formatMetric, getMetricLabel } from '../../utils';
import { AdDetailModal } from './AdDetailModal';

type Density = 'full' | 'compact' | 'minimal';

interface DataTableProps {
  data: AggregatedAdData[];
  metrics: string[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSort: (key: string) => void;
}

export function DataTable({ data, metrics, sortBy, sortOrder, onSort }: DataTableProps) {
  const [density, setDensity] = useState<Density>('full');
  const [selectedItem, setSelectedItem] = useState<AggregatedAdData | null>(null);
  const [visibleMetrics, setVisibleMetrics] = useState(metrics);

  const rowHeight = density === 'full' ? 'h-16' : density === 'compact' ? 'h-10' : 'h-8';
  const imgSize = density === 'full' ? 'w-12 h-12' : density === 'compact' ? 'w-8 h-8' : 'w-6 h-6';

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Table toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-gray-50">
        <span className="text-xs font-semibold text-gray-500">{data.length} rows</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Density:</span>
          {(['full', 'compact', 'minimal'] as Density[]).map(d => (
            <button
              key={d}
              onClick={() => setDensity(d)}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                density === d ? 'bg-[#1a3a2a] text-white' : 'text-gray-500 hover:bg-gray-200'
              }`}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-max">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 w-64 sticky left-0 bg-white">
                Ad
              </th>
              {visibleMetrics.map(key => (
                <th key={key} className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 whitespace-nowrap">
                  <button
                    onClick={() => onSort(key)}
                    className={`flex items-center gap-1 ml-auto transition-colors ${
                      sortBy === key ? 'text-[#1a3a2a]' : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {getMetricLabel(key)}
                    <span className="flex flex-col -space-y-1">
                      <ChevronUp size={10} className={sortBy === key && sortOrder === 'asc' ? 'opacity-100' : 'opacity-30'} />
                      <ChevronDown size={10} className={sortBy === key && sortOrder === 'desc' ? 'opacity-100' : 'opacity-30'} />
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, i) => (
              <tr
                key={item.groupKey}
                onClick={() => setSelectedItem(item)}
                className={`border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors ${
                  i % 2 === 0 ? '' : 'bg-gray-50/50'
                }`}
              >
                <td className={`px-4 sticky left-0 bg-white ${rowHeight} ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`${imgSize} bg-gray-100 rounded-lg overflow-hidden flex-shrink-0`}>
                      {item.thumbnailUrl ? (
                        <img src={item.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <ImageIcon size={14} />
                        </div>
                      )}
                    </div>
                    {density !== 'minimal' && (
                      <span className="text-xs font-medium text-gray-800 truncate max-w-40" title={item.groupLabel}>
                        {item.groupLabel}
                      </span>
                    )}
                  </div>
                </td>
                {visibleMetrics.map(key => {
                  const val = item[key as keyof AggregatedAdData] as number;
                  const isSort = key === sortBy;
                  return (
                    <td
                      key={key}
                      className={`px-4 text-right text-xs font-semibold tabular-nums ${
                        isSort ? 'text-[#1a3a2a] bg-green-50/50' : 'text-gray-800'
                      }`}
                    >
                      {typeof val === 'number' ? formatMetric(val, key) : '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedItem && (
        <AdDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
