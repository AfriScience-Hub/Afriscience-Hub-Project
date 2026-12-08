'use client';

import { useState } from 'react';
import { Building, CheckCircle2, CreditCard, FileText, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import { formatUsd, sumPayoutTotals, type PayoutJob } from '../data';

interface PayoutRequestsPanelProps {
  jobs: PayoutJob[];
  onRemove: (job: PayoutJob) => void;
  onCheckout: (method: string) => void;
}

export default function PayoutRequestsPanel({ jobs, onRemove, onCheckout }: PayoutRequestsPanelProps) {
  const [method, setMethod] = useState<'wallet' | 'bank'>('wallet');
  const [accountDetails, setAccountDetails] = useState('');
  const [undertaking, setUndertaking] = useState(false);

  if (jobs.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <FileText className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
        <p className="text-sm font-semibold text-neutral-black">No payout requests yet</p>
        <p className="mt-1 text-xs text-neutral-gray-medium">
          Add completed jobs to your payout request using the action menu under Completed Jobs.
        </p>
      </div>
    );
  }

  const totals = sumPayoutTotals(jobs);
  const bankMissing = method === 'bank' && !accountDetails.trim();
  const canCheckout = undertaking && !bankMissing;

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-gray-light pb-3">
        <div>
          <h3 className="text-base font-bold text-neutral-black">Payout Request Invoice</h3>
          <p className="mt-0.5 text-xs text-neutral-gray-medium">
            All items below will be disbursed together in a single checkout.
          </p>
        </div>
        <span className="rounded-full bg-brand-red-50 px-3 py-1 text-[11px] font-bold text-brand-red-700">
          {jobs.length} job{jobs.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Individual job information */}
      <div className="divide-y divide-neutral-gray-light">
        {jobs.map((job) => (
          <div key={job.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-bold text-neutral-black">{job.jobTitle}</p>
              <p className="mt-1 text-[11px] text-neutral-gray-medium">
                Invoice No. <span className="font-mono text-brand-navy-900">{job.reference}</span>
              </p>
              <p className="text-[11px] text-neutral-gray-medium">Listing: {job.listingName}</p>
              <p className="text-[11px] text-neutral-gray-medium">Client: {job.clientName}</p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <p className="text-sm font-bold text-neutral-black">{formatUsd(job.price)}</p>
              <button
                type="button"
                onClick={() => onRemove(job)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-red-100 px-2.5 py-1.5 text-[11px] font-semibold text-brand-red-600 transition-colors hover:bg-brand-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="mt-2 space-y-1.5 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 p-4 text-xs">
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

      {/* Payout method */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-bold text-neutral-black">Select Payout Method</p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMethod('wallet')}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
              method === 'wallet'
                ? 'border-brand-navy-900 bg-brand-navy-900 text-white'
                : 'border-neutral-gray-light bg-white text-neutral-black hover:bg-neutral-bg-light'
            }`}
          >
            <CreditCard className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-xs font-bold">ASH Wallet</p>
              <p className={`text-[10px] ${method === 'wallet' ? 'text-white/75' : 'text-neutral-gray-medium'}`}>
                Instant credit
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMethod('bank')}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
              method === 'bank'
                ? 'border-brand-navy-900 bg-brand-navy-900 text-white'
                : 'border-neutral-gray-light bg-white text-neutral-black hover:bg-neutral-bg-light'
            }`}
          >
            <Building className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-xs font-bold">Bank Transfer</p>
              <p className={`text-[10px] ${method === 'bank' ? 'text-white/75' : 'text-neutral-gray-medium'}`}>
                1–3 business days
              </p>
            </div>
          </button>
        </div>

        {method === 'bank' && (
          <input
            type="text"
            value={accountDetails}
            onChange={(event) => setAccountDetails(event.target.value)}
            placeholder="e.g. Access Bank • 0123456789 • Account Name"
            className="mt-2.5 w-full rounded-xl border border-neutral-gray-light px-3.5 py-2.5 text-xs text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
          />
        )}
      </div>

      {/* Undertaking */}
      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-3.5">
        <p className="text-[11px] leading-relaxed text-blue-900">
          <span className="font-bold">Undertaking Statement:</span> I confirm that the services for the
          jobs listed above have been fully delivered and accepted by the clients. I authorize
          AfriScience Hub to deduct applicable tax and processing fees and disburse the net amount to
          the payout method selected.
        </p>
        <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11px] font-semibold text-blue-900">
          <input
            type="checkbox"
            checked={undertaking}
            onChange={(event) => setUndertaking(event.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-brand-navy-900"
          />
          I accept the undertaking statement above.
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[11px] text-neutral-gray-medium">
          <Undo2 className="h-3.5 w-3.5" /> Removing a job sends it back to Completed Jobs.
        </p>
        <Button
          type="button"
          disabled={!canCheckout}
          onClick={() =>
            onCheckout(
              method === 'wallet' ? 'ASH Wallet' : `Bank Account (${accountDetails.trim()})`,
            )
          }
          className="gap-2 bg-brand-red-600 hover:bg-brand-red-700"
        >
          <CheckCircle2 className="h-4 w-4" /> Checkout {formatUsd(totals.netAmount)}
        </Button>
      </div>
    </div>
  );
}
