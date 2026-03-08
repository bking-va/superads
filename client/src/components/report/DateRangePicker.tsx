import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DateRange } from '../../types';
import { getDateRangeFromPreset } from '../../utils';

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const PRESETS = [
  { label: 'This week', value: 'this_week' },
  { label: 'This month', value: 'this_month' },
  { label: 'Previous week', value: 'previous_week' },
  { label: 'Previous month', value: 'previous_month' },
  { label: 'Last 7 days', value: 'last_7_days' },
  { label: 'Last 14 days', value: 'last_14_days' },
  { label: 'Last 30 days', value: 'last_30_days' },
  { label: 'Last 90 days', value: 'last_90_days' },
];

function getPresetLabel(preset?: string) {
  return PRESETS.find(p => p.value === preset)?.label || 'Custom range';
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const label = value.preset ? getPresetLabel(value.preset) : `${value.start} – ${value.end}`;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:border-gray-300 transition-colors"
      >
        <Calendar size={14} className="text-gray-400" />
        {label}
        <ChevronDown size={14} className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 flex">
          {/* Presets list */}
          <div className="w-44 py-2 border-r border-gray-100">
            {PRESETS.map(preset => (
              <button
                key={preset.value}
                onClick={() => {
                  const resolved = getDateRangeFromPreset(preset.value);
                  onChange({ preset: preset.value, start: resolved.start, end: resolved.end });
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  value.preset === preset.value
                    ? 'bg-[#1a3a2a] text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {/* Simple calendar display (static for prototype) */}
          <div className="p-4 w-72">
            <p className="text-xs text-gray-500 mb-3">Selected: <strong>{label}</strong></p>
            {value.preset && (() => {
              const { start, end } = getDateRangeFromPreset(value.preset);
              return (
                <div className="text-sm text-gray-700 space-y-1">
                  <div className="flex justify-between">
                    <span>From:</span><span className="font-medium">{start}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>To:</span><span className="font-medium">{end}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
