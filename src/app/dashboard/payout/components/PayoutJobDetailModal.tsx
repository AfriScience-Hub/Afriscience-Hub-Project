'use client';

import {
  AlertTriangle, Calendar, Mail, Phone, ShieldCheck, User, X,
} from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import { formatUsd, payoutTotals, type PayoutJob } from '../data';
import { PayoutStatusBadge } from './jobActions';

interface PayoutJobDetailModalProps {
  job: PayoutJob | null;
  onClose: () => void;
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function PayoutJobDetailModal({ job, onClose }: PayoutJobDetailModalProps) {
  if (!job) return null;
  const totals = payoutTotals(job.price);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-gray-light px-6 py-4">
          <div>
            <p className="font-mono text-xs font-semibold text-brand-red-600">{job.reference}</p>
            <h3 className="text-base font-bold text-neutral-black">Escrow Job Details</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <p className="text-sm font-bold text-neutral-black">{job.jobTitle}</p>
            <p className="mt-0.5 text-xs text-neutral-gray-medium">
              {job.listingName} &bull; {job.listingCategory}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 px-3.5 py-2.5">
            <span className="text-xs font-medium text-neutral-gray-dark">Escrow Status</span>
            <PayoutStatusBadge status={job.status} />
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <User className="h-3.5 w-3.5" /> Client
              </span>
              <span className="text-right font-semibold text-neutral-black">{job.clientName}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <Mail className="h-3.5 w-3.5" /> E-mail
              </span>
              <span className="truncate text-right font-medium text-neutral-black">{job.clientEmail}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <Phone className="h-3.5 w-3.5" /> Phone
              </span>
              <span className="text-right font-medium text-neutral-black">{job.clientPhone}</span>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <Calendar className="h-3.5 w-3.5" /> Started On
              </span>
              <span className="font-medium text-neutral-black">{formatDate(job.startDate)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <Calendar className="h-3.5 w-3.5" /> Deadline
              </span>
              <span className="font-medium text-neutral-black">{formatDate(job.deadline)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-gray-light pb-2">
              <span className="flex items-center gap-1.5 text-neutral-gray-medium">
                <Calendar className="h-3.5 w-3.5" /> Completed On
              </span>
              <span className="font-medium text-neutral-black">
                {job.completedDate ? formatDate(job.completedDate) : 'Still in progress'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/40 p-3.5 text-xs">
            <div className="flex justify-between text-neutral-gray-dark">
              <span>Job Price</span>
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
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span>{job.escrowNote}</span>
          </div>

          {job.status === 'Pending Payout' && job.failureReason && (
            <div className="flex items-start gap-2 rounded-lg border border-orange-100 bg-orange-50/70 p-3 text-[11px] text-orange-900">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{job.failureReason}</span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
