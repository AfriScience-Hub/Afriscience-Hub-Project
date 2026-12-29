'use client';

import { Calendar } from 'lucide-react';

interface DateRangeFilterProps {
  from: string;
  to: string;
  onChange: (patch: { from?: string; to?: string }) => void;
}

/** Date range filter shown above the stat cards and applied to both stats and table. */
export default function DateRangeFilter({ from, to, onChange }: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-xl border border-neutral-gray-light bg-white p-3 shadow-sm">
      <div>
        <label htmlFor="finance-from" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
          Date From
        </label>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-gray-medium" />
          <input
            id="finance-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => onChange({ from: event.target.value })}
            className="w-full rounded-lg border border-neutral-gray-light py-2 pl-8 pr-2 text-xs text-neutral-black outline-none focus:border-brand-red-600"
          />
        </div>
      </div>
      <div>
        <label htmlFor="finance-to" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
          Date To
        </label>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-gray-medium" />
          <input
            id="finance-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
            className="w-full rounded-lg border border-neutral-gray-light py-2 pl-8 pr-2 text-xs text-neutral-black outline-none focus:border-brand-red-600"
          />
        </div>
      </div>
    </div>
  );
}
