'use client';

import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { formatDateKeyLong, shiftDateKey } from '../format';

interface CheckoutDatePickerProps {
  value: string;
  today: string;
  onChange: (dateKey: string) => void;
}

export default function CheckoutDatePicker({ value, today, onChange }: CheckoutDatePickerProps) {
  const activeDate = value || today;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-gray-light bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-navy-900/5 text-brand-navy-900">
          <CalendarDays className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
            Payout Date
          </p>
          <p className="mt-0.5 text-sm font-semibold text-neutral-black">
            {formatDateKeyLong(activeDate)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(shiftDateKey(activeDate, -1))}
          aria-label="Previous day"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-gray-light bg-white text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <input
          type="date"
          value={activeDate}
          onChange={(event) => {
            if (event.target.value) onChange(event.target.value);
          }}
          aria-label="Select payout date"
          className="h-9 cursor-pointer rounded-lg border border-neutral-gray-light bg-white px-3 text-xs font-semibold text-neutral-black transition-colors focus:border-brand-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-navy-900/10"
        />

        <button
          type="button"
          onClick={() => onChange(shiftDateKey(activeDate, 1))}
          aria-label="Next day"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-gray-light bg-white text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {activeDate !== today && (
          <button
            type="button"
            onClick={() => onChange(today)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-navy-900/20 bg-brand-navy-900/[0.03] px-3 text-xs font-semibold text-brand-navy-900 transition-colors hover:bg-brand-navy-900/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Today
          </button>
        )}
      </div>
    </div>
  );
}
