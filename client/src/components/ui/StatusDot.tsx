import React from 'react';
import { getStatusColor } from '../../utils';

interface StatusDotProps {
  status: 'active' | 'paused' | 'inactive';
  showLabel?: boolean;
}

export function StatusDot({ status, showLabel = false }: StatusDotProps) {
  const color = getStatusColor(status);
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <div className="flex items-center gap-1.5">
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: color }}
      />
      {showLabel && (
        <span className="text-sm text-gray-700">{label}</span>
      )}
    </div>
  );
}
