'use client';

import { FileText, X } from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import { formatUsd, sumPayoutTotals, type PayoutJob, type PayoutTransaction } from '../data';

interface PayoutInvoiceModalProps {
  transaction: PayoutTransaction | null;
  jobs: PayoutJob[];
  onClose: () => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/** Read-only copy of the payout request invoice used for a checkout. */
export default function PayoutInvoiceModal({ transaction, jobs, onClose }: PayoutInvoiceModalProps) {
  if (!transaction) return null;
  const totals = sumPayoutTotals(jobs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-gray-light px-6 py-4">
          <div>
            <p className="font-mono text-xs font-semibold text-brand-red-600">{transaction.id}</p>
            <h3 className="text-base font-bold text-neutral-black">Payout Request Invoice</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-neutral-gray-medium">Checkout Date</p>
              <p className="mt-0.5 font-semibold text-neutral-black">{formatDate(transaction.date)}</p>
            </div>
            <div>
              <p className="text-neutral-gray-medium">Payout Method</p>
              <p className="mt-0.5 font-semibold text-neutral-black">{transaction.method}</p>
            </div>
            <div>
              <p className="text-neutral-gray-medium">Transaction Status</p>
              <p className="mt-0.5 font-semibold text-neutral-black">{transaction.status}</p>
            </div>
            <div>
              <p className="text-neutral-gray-medium">Jobs Included</p>
              <p className="mt-0.5 font-semibold text-neutral-black">{jobs.length}</p>
            </div>
          </div>

          <div className="divide-y divide-neutral-gray-light rounded-xl border border-neutral-gray-light">
            {jobs.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-neutral-gray-medium">
                The jobs linked to this checkout are no longer available.
              </p>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="flex items-start justify-between gap-3 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-black">{job.jobTitle}</p>
                    <p className="mt-0.5 text-[11px] text-neutral-gray-medium">
                      <span className="font-mono text-brand-navy-900">{job.reference}</span>
                      {' '}&bull; {job.listingName}
                    </p>
                    <p className="text-[11px] text-neutral-gray-medium">Client: {job.clientName}</p>
                  </div>
                  <p className="shrink-0 font-bold text-neutral-black">{formatUsd(job.price)}</p>
                </div>
              ))
            )}
          </div>

          <div className="space-y-1.5 rounded-xl bg-neutral-bg-light/60 p-4 text-xs">
            <div className="flex justify-between text-neutral-gray-dark">
              <span>Total Amount</span>
              <span className="font-semibold text-neutral-black">{formatUsd(totals.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-neutral-gray-dark">
              <span>Tax Deduction (5%)</span>
              <span className="font-medium text-neutral-black">-{formatUsd(totals.taxDeduction)}</span>
            </div>
            <div className="flex justify-between text-neutral-gray-dark">
              <span>Processing Fee (1.5%)</span>
              <span className="font-medium text-neutral-black">-{formatUsd(totals.processingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-neutral-gray-light pt-2 text-sm font-bold text-neutral-black">
              <span>Net Amount</span>
              <span className="text-brand-red-600">{formatUsd(totals.netAmount)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 p-3 text-[11px] text-blue-900">
            <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span>
              This invoice is the snapshot submitted when you authorized the checkout. It is kept for
              your records and cannot be edited.
            </span>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
