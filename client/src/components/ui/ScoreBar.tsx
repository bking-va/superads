import React from 'react';
import { getScoreColor } from '../../utils';

interface ScoreBarProps {
  label: string;
  score: number;
  showValue?: boolean;
}

export function ScoreBar({ label, score, showValue = true }: ScoreBarProps) {
  const color = getScoreColor(score);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600 font-medium">{label}</span>
        {showValue && (
          <span className="font-bold tabular-nums" style={{ color }}>
            {Math.round(score)}
          </span>
        )}
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, score)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
