'use client';

import { Clock, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PAYOUT_SLOTS, type CheckoutLedgerEntry, type PayoutSlot } from '@/lib/checkoutLedger';
import { formatUsd } from '../format';

interface CheckoutSlotToggleProps {
  active: PayoutSlot;
  entries: CheckoutLedgerEntry[];
  onChange: (slot: PayoutSlot) => void;
}

export default function CheckoutSlotToggle({ active, entries, onChange }: CheckoutSlotToggleProps) {
  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white p-3 shadow-sm print:hidden">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PAYOUT_SLOTS.map((slot) => {
          const slotEntries = entries.filter((entry) => entry.slot === slot.id);
          const total = slotEntries.reduce((sum, entry) => sum + entry.amount, 0);
          const pendingCount = slotEntries.filter(
            (entry) => entry.status === 'Pending' || entry.status === 'Processing',
          ).length;
          const isActive = active === slot.id;
          const Icon = slot.id === '10am' ? Clock : Timer;

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => onChange(slot.id)}
              aria-pressed={isActive}
              className={cn(
                'flex cursor-pointer flex-col rounded-xl border p-4 text-left transition-all',
                isActive
                  ? 'border-brand-red-600 bg-brand-red-50/50 ring-1 ring-brand-red-600'
                  : 'border-neutral-gray-light bg-white hover:border-brand-red-100 hover:bg-neutral-bg-light/60',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-neutral-black">
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      isActive ? 'bg-brand-red-600 text-white' : 'bg-neutral-bg-light text-neutral-gray-dark',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {slot.label}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[10px] font-bold',
                    isActive ? 'bg-brand-red-600 text-white' : 'bg-neutral-bg-light text-neutral-gray-dark',
                  )}
                >
                  {slotEntries.length} request{slotEntries.length === 1 ? '' : 's'}
                </span>
              </div>
              <p className="mt-2.5 text-[11px] text-neutral-gray-medium">{slot.cutoff}</p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-lg font-bold leading-tight text-neutral-black">{formatUsd(total)}</p>
                  <p className="mt-0.5 text-[10px] text-neutral-gray-medium">Total payout value in batch</p>
                </div>
                <p className="text-[10px] font-medium text-neutral-gray-medium">
                  {pendingCount} awaiting payout
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
