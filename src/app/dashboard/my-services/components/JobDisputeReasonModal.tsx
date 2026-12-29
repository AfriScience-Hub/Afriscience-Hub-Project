'use client';

import { MessageSquareWarning, X } from 'lucide-react';
import type { ServiceJob } from '@/lib/serviceJobs';
import { formatServiceDate } from '../format';

interface JobDisputeReasonModalProps {
  job: ServiceJob | null;
  onClose: () => void;
}

/** Read-only view of the client's dispute reason for a disputed job. */
export default function JobDisputeReasonModal({ job, onClose }: JobDisputeReasonModalProps) {
  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-dispute-reason-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <MessageSquareWarning className="h-5 w-5" />
            </span>
            <div>
              <h3 id="job-dispute-reason-title" className="text-base font-bold text-neutral-black">
                Dispute Reason
              </h3>
              <p className="mt-1 text-xs text-neutral-gray-medium">
                {job.jobTitle} &bull; <span className="font-mono">{job.reference}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dispute reason"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/50 px-4 py-3 text-xs">
            <span className="font-semibold text-red-700">Disputed by {job.clientName}</span>
            <span className="text-neutral-gray-medium">{formatServiceDate(job.disputedDate)}</span>
          </div>
          <p className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light/60 px-4 py-3.5 text-sm leading-relaxed text-neutral-black">
            {job.disputeReason || 'No reason was provided by the client.'}
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
