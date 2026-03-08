import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart2, LineChart, TrendingUp, LayoutGrid, Table2, BarChart3, ChevronDown, Settings2, SortAsc } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { DateRangePicker } from '../components/report/DateRangePicker';
import { FilterBar } from '../components/report/FilterBar';
import { MetricPicker } from '../components/report/MetricPicker';
import { GalleryGrid } from '../components/report/GalleryGrid';
import { ReportCharts } from '../components/report/ReportCharts';
import { DataTable } from '../components/report/DataTable';
import { useReportData } from '../hooks/useReportData';
import { reports, boards, adAccounts } from '../data/mockData';
import type { Report, ReportType, Filter, DateRange } from '../types';

const CHART_TYPES: { type: ReportType; label: string; icon: React.ComponentType<any> }[] = [
  { type: 'gallery', label: 'Gallery', icon: LayoutGrid },
  { type: 'bar', label: 'Bar', icon: BarChart2 },
  { type: 'stacked_bar', label: 'Stacked', icon: BarChart3 },
  { type: 'line', label: 'Line', icon: LineChart },
  { type: 'area', label: 'Area', icon: TrendingUp },
  { type: 'table', label: 'Table', icon: Table2 },
];

function AccountSelector({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:border-gray-300 transition-colors"
      >
        {selected.length === 0 ? 'All accounts' : `${selected.length} account${selected.length > 1 ? 's' : ''}`}
        <ChevronDown size={14} className="text-gray-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-20 w-64 py-2">
            <button
              onClick={() => { onChange([]); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-sm transition-colors ${selected.length === 0 ? 'bg-[#1a3a2a] text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              All accounts
            </button>
            {adAccounts.map(acc => (
              <button
                key={acc.id}
                onClick={() => {
                  const next = selected.includes(acc.id) ? selected.filter(id => id !== acc.id) : [...selected, acc.id];
                  onChange(next);
                }}
                className={`w-full text-left px-3 py-2 text-sm transition-colors flex items-center justify-between ${
                  selected.includes(acc.id) ? 'bg-green-50 text-[#1a3a2a]' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{acc.accountName}</span>
                {selected.includes(acc.id) && <span>✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const baseReport = reports.find(r => r.id === id) || reports[0];
  const board = baseReport?.boardId ? boards.find(b => b.id === baseReport.boardId) : null;

  const [reportType, setReportType] = useState<ReportType>(baseReport?.reportType || 'gallery');
  const [config, setConfig] = useState(baseReport?.config || reports[0].config);
  const [isPublished, setIsPublished] = useState(baseReport?.isPublished || false);
  const [sortBy, setSortBy] = useState(config.sortBy);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(config.sortOrder);

  const currentConfig = { ...config, sortBy, sortOrder, reportType };
  const { data } = useReportData(currentConfig);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
  };

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    ...(board ? [{ label: board.name, path: `/board/${board.id}` }] : []),
    { label: baseReport?.name || 'Report' },
  ];

  const primaryMetric = config.metrics[0] || 'amountSpent';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        breadcrumbs={breadcrumbs}
        updatedAt={baseReport?.updatedAt}
        isPublished={isPublished}
        onPublishToggle={() => setIsPublished(v => !v)}
      />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Report title */}
        <div className="px-6 pt-5 pb-3">
          <h1 className="text-xl font-bold text-gray-900 mb-1">{baseReport?.name}</h1>
          {baseReport?.description && (
            <p className="text-sm text-gray-500">{baseReport.description}</p>
          )}
        </div>

        {/* Filter bar */}
        <div className="px-6 pb-3 space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <AccountSelector
              selected={config.accountIds}
              onChange={accountIds => setConfig(prev => ({ ...prev, accountIds }))}
            />
            <DateRangePicker
              value={config.dateRange}
              onChange={dateRange => setConfig(prev => ({ ...prev, dateRange }))}
            />
          </div>
          <FilterBar
            filters={config.filters}
            groupBy={config.groupBy}
            onFiltersChange={filters => setConfig(prev => ({ ...prev, filters }))}
            onGroupByChange={groupBy => setConfig(prev => ({ ...prev, groupBy }))}
          />
        </div>

        {/* Chart toolbar */}
        <div className="px-6 pb-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {CHART_TYPES.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                onClick={() => setReportType(type)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  reportType === type ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-gray-500 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5">
              <SortAsc size={13} />
              Sort by:
              <select
                className="bg-transparent text-gray-700 font-medium outline-none cursor-pointer"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                {config.metrics.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Metric pills */}
        <div className="px-6 pb-4">
          <MetricPicker
            selected={config.metrics}
            onChange={metrics => setConfig(prev => ({ ...prev, metrics }))}
          />
        </div>

        {/* Visualization */}
        <div className="px-6 pb-4">
          {reportType === 'gallery' ? (
            <GalleryGrid
              data={data}
              primaryMetric={primaryMetric}
              size={config.chartSettings.cardsSize}
            />
          ) : reportType === 'table' ? null : (
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <ReportCharts
                data={data}
                metrics={config.metrics}
                reportType={reportType}
              />
            </div>
          )}
        </div>

        {/* Data Table */}
        {reportType !== 'gallery' && (
          <div className="px-6 pb-6">
            <DataTable
              data={data}
              metrics={config.metrics}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </div>
        )}
        {reportType === 'gallery' && (
          <div className="px-6 pb-6">
            <DataTable
              data={data}
              metrics={config.metrics}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </div>
        )}
      </div>
    </div>
  );
}
