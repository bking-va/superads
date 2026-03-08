import React from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from 'recharts';
import type { AggregatedAdData, ReportType } from '../../types';
import { formatMetric, getMetricLabel, getMetricColor } from '../../utils';

interface ReportChartsProps {
  data: AggregatedAdData[];
  metrics: string[];
  reportType: ReportType;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 max-w-xs">
      <p className="text-xs font-bold text-gray-800 mb-2 truncate">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-500">{entry.name}:</span>
          <span className="font-semibold text-gray-800">{formatMetric(entry.value, entry.dataKey)}</span>
        </div>
      ))}
    </div>
  );
};

const truncateLabel = (label: string) => label.length > 20 ? label.substring(0, 18) + '…' : label;

export function ReportCharts({ data, metrics, reportType }: ReportChartsProps) {
  const chartData = data.slice(0, 20).map(item => ({
    name: item.groupLabel,
    ...metrics.reduce((acc, key) => ({
      ...acc,
      [key]: (item[key as keyof AggregatedAdData] as number) || 0,
    }), {}),
  }));

  const commonProps = {
    data: chartData,
    margin: { top: 5, right: 20, left: 10, bottom: 60 },
  };

  const axisProps = {
    tick: { fontSize: 11, fill: '#6b7280' },
    axisLine: { stroke: '#e5e7eb' },
    tickLine: false,
  };

  const xAxisProps = {
    ...axisProps,
    dataKey: 'name',
    angle: -35,
    textAnchor: 'end' as const,
    interval: 0,
    tickFormatter: truncateLabel,
    height: 70,
  };

  if (reportType === 'bar') {
    return (
      <ResponsiveContainer width="100%" height={380}>
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis {...xAxisProps} />
          <YAxis {...axisProps} tickFormatter={(v) => formatMetric(v, metrics[0])} width={70} />
          <Tooltip content={<CustomTooltip />} />
          {metrics.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {metrics.map((key, i) => (
            <Bar key={key} dataKey={key} name={getMetricLabel(key)} fill={getMetricColor(i)} radius={[4, 4, 0, 0]} maxBarSize={60} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (reportType === 'stacked_bar') {
    return (
      <ResponsiveContainer width="100%" height={380}>
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis {...xAxisProps} />
          <YAxis {...axisProps} width={70} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {metrics.map((key, i) => (
            <Bar key={key} dataKey={key} name={getMetricLabel(key)} fill={getMetricColor(i)} stackId="stack" />
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (reportType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={380}>
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...axisProps} tickFormatter={(v) => formatMetric(v, metrics[0])} width={70} />
          <Tooltip content={<CustomTooltip />} />
          {metrics.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {metrics.map((key, i) => (
            <Line key={key} type="monotone" dataKey={key} name={getMetricLabel(key)} stroke={getMetricColor(i)} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (reportType === 'area') {
    return (
      <ResponsiveContainer width="100%" height={380}>
        <AreaChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...axisProps} tickFormatter={(v) => formatMetric(v, metrics[0])} width={70} />
          <Tooltip content={<CustomTooltip />} />
          {metrics.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {metrics.map((key, i) => (
            <Area key={key} type="monotone" dataKey={key} name={getMetricLabel(key)} stroke={getMetricColor(i)} fill={getMetricColor(i)} fillOpacity={0.15} strokeWidth={2} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return null;
}
