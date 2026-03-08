import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Pencil } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { formatMetric } from '../../utils';

interface MetricCardProps {
  label: string;
  value: number;
  prevValue: number;
  metricKey: string;
  sparklineData?: { value: number }[];
  onEdit?: () => void;
}

export function MetricCard({ label, value, prevValue, metricKey, sparklineData, onEdit }: MetricCardProps) {
  const hasData = value > 0 || prevValue > 0;
  const change = prevValue > 0 ? ((value - prevValue) / prevValue) * 100 : 0;
  const isPositive = change >= 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-colors group">
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        {onEdit && (
          <button
            onClick={onEdit}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-100 text-gray-400 transition-all"
          >
            <Pencil size={12} />
          </button>
        )}
      </div>

      {!hasData ? (
        <div className="flex flex-col items-center justify-center py-4 text-gray-400">
          <AlertTriangle size={20} className="mb-1" />
          <span className="text-xs">No data</span>
        </div>
      ) : (
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-2xl font-bold text-gray-900 tabular-nums">
              {formatMetric(value, metricKey)}
            </div>
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
              {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(change).toFixed(1)}% vs prev period
            </div>
          </div>
          {sparklineData && sparklineData.length > 0 && (
            <div className="w-20 h-10">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={isPositive ? '#22c55e' : '#ef4444'}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
