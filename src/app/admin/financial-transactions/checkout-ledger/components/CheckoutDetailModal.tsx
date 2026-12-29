'use client';

import { Download, Receipt, X } from 'lucide-react';
import { PAYOUT_SLOTS, type CheckoutLedgerEntry } from '@/lib/checkoutLedger';
import {
  downloadCheckoutLedgerCsv,
  formatCheckoutDate,
  formatCheckoutTime,
  formatUsd,
} from '../format';

interface CheckoutDetailModalProps {
  entry: CheckoutLedgerEntry | null;
  onClose: () => void;
}

export default function CheckoutDetailModal({ entry, onClose }: CheckoutDetailModalProps) {
  if (!entry) return null;

  const slotLabel = PAYOUT_SLOTS.find((slot) => slot.id === entry.slot)?.label || entry.slot;
  const fields: { label: string; value: string; wide?: boolean }[] = [
    { label: 'Checkout ID', value: entry.id },
    { label: 'Payout Batch', value: slotLabel },
    {
      label: 'Requested At',
      value: `${formatCheckoutDate(entry.requestedAt)} • ${formatCheckoutTime(entry.requestedAt)}`,
    },
    { label: 'Status', value: entry.status },
    ...(entry.paidAt
      ? [
          {
            label: 'Paid At',
            value: `${formatCheckoutDate(entry.paidAt)} • ${formatCheckoutTime(entry.paidAt)}`,
          },
        ]
      : []),
    { label: 'Service Provider', value: entry.providerName },
    { label: 'Provider Email', value: entry.providerEmail || '—' },
    { label: 'Category', value: entry.category },
    { label: 'Job Title', value: entry.jobTitle, wide: true },
    { label: 'Jobs in Request', value: `${entry.jobIds.length} (${entry.jobIds.join(', ')})` },
    { label: 'Payout Method', value: entry.method },
    { label: 'Bank Name', value: entry.bankName || '—' },
    { label: 'Account Name', value: entry.accountName },
    { label: 'Account Number', value: entry.accountNumber || '—' },
    { label: 'Amount', value: formatUsd(entry.amount) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout request details"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
              <Receipt className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-neutral-black">Checkout Request Details</h3>
              <p className="mt-0.5 font-mono text-[11px] text-neutral-gray-medium">{entry.id}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout details"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className={field.wide ? 'sm:col-span-2' : ''}>
                <p className="text-[11px] font-medium text-neutral-gray-medium">{field.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-black">{field.value}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2.5 border-t border-neutral-gray-light pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-neutral-gray-light bg-white px-4 py-2 text-xs font-semibold text-neutral-gray-dark hover:bg-neutral-bg-light"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => downloadCheckoutLedgerCsv([entry], entry.slot)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-800"
            >
              <Download className="h-3.5 w-3.5" /> Download Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
