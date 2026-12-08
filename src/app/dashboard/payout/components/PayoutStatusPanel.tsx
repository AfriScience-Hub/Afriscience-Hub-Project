'use client';

import { AlertTriangle, CheckCircle2, DollarSign } from 'lucide-react';
import RowActionMenu from '@/app/dashboard/components/RowActionMenu';
import { formatUsd, payoutTotals, type PayoutJob } from '../data';
import { buildJobActions, PayoutStatusBadge, type JobActionHandlers } from './jobActions';

interface PayoutStatusPanelProps {
  jobs: PayoutJob[];
  variant: 'pending' | 'successful';
  handlers: JobActionHandlers;
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function PayoutStatusPanel({ jobs, variant, handlers }: PayoutStatusPanelProps) {
  if (jobs.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        {variant === 'pending' ? (
          <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
        ) : (
          <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
        )}
        <p className="text-sm font-semibold text-neutral-black">
          {variant === 'pending' ? 'No pending payouts' : 'No successful payouts yet'}
        </p>
        <p className="mt-1 text-xs text-neutral-gray-medium">
          {variant === 'pending'
            ? 'Requested payouts that need another disbursement cycle will appear here.'
            : 'Payouts that have been fully processed will appear here.'}
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-neutral-gray-light">
      {jobs.map((job) => {
        const net = payoutTotals(job.price).netAmount;
        return (
          <div key={job.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-neutral-black">{job.jobTitle}</p>
                <PayoutStatusBadge status={job.status} />
              </div>
              <p className="mt-1 text-[11px] text-neutral-gray-medium">
                Invoice No. <span className="font-mono text-brand-navy-900">{job.reference}</span>
                {' '}&bull; {job.listingName}
              </p>
              <p className="text-[11px] text-neutral-gray-medium">
                Client: {job.clientName} &bull; {job.clientEmail}
              </p>

              {variant === 'pending' && job.failureReason && (
                <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-orange-50 px-2.5 py-2 text-[11px] leading-relaxed text-orange-800">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-2">{job.failureReason}</span>
                </p>
              )}

              {variant === 'successful' && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-neutral-gray-medium">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                  Disbursed {formatDate(job.completedDate)} &bull; Net {formatUsd(net)}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <p className="text-sm font-bold text-neutral-black">{formatUsd(job.price)}</p>
              <RowActionMenu label={`Actions for ${job.jobTitle}`} items={buildJobActions(job, handlers)} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
