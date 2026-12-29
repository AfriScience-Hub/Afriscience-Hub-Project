'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ServiceJob } from '@/lib/serviceJobs';
import { formatServiceDate, formatUsdAmount } from '../format';

interface ProviderCompleteModalProps {
  job: ServiceJob | null;
  onClose: () => void;
  onConfirm: (job: ServiceJob) => void;
}

/** Provider confirmation shown before marking a job as completed. */
export default function ProviderCompleteModal({ job, onClose, onConfirm }: ProviderCompleteModalProps) {
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setConfirmed(false);
  }, [job?.id]);

  if (!job) return null;

  const wasDisputed = job.status === 'Disputed';

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="provider-complete-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 id="provider-complete-title" className="text-base font-bold text-neutral-black">
                Confirm Job Completion
              </h3>
              <p className="mt-1 text-xs text-neutral-gray-medium">
                A Completion Notice will be sent to the client for approval.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close completion confirmation"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 p-4">
            <p className="text-sm font-bold text-neutral-black">{job.jobTitle}</p>
            <p className="mt-1 text-[11px] text-neutral-gray-medium">
              <span className="font-mono text-brand-navy-900">{job.reference}</span> &bull; {job.listingName}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <p className="text-neutral-gray-medium">Client</p>
                <p className="mt-0.5 font-semibold text-neutral-black">{job.clientName}</p>
              </div>
              <div>
                <p className="text-neutral-gray-medium">Job Price</p>
                <p className="mt-0.5 font-semibold text-neutral-black">{formatUsdAmount(job.price)}</p>
              </div>
              <div>
                <p className="text-neutral-gray-medium">Start Date</p>
                <p className="mt-0.5 font-semibold text-neutral-black">{formatServiceDate(job.startDate)}</p>
              </div>
              <div>
                <p className="text-neutral-gray-medium">Deadline</p>
                <p className="mt-0.5 font-semibold text-neutral-black">{formatServiceDate(job.deadline)}</p>
              </div>
            </div>
          </div>

          <label
            className={cn(
              'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed transition-colors',
              confirmed
                ? 'border-emerald-200 bg-emerald-50/60 text-neutral-gray-dark'
                : 'border-neutral-gray-light bg-white text-neutral-gray-dark hover:bg-neutral-bg-light/60',
            )}
          >
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-emerald-600"
            />
            <span>
              I confirm that I have finished this job and submitted the completed work to the client.
            </span>
          </label>

          <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-neutral-gray-dark">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-navy-900" />
            <span>
              {wasDisputed
                ? 'This job was disputed. Confirming will move it back to Completed Jobs and send a new Completion Notice to the client so they can approve or dispute it again.'
                : 'The client will be prompted by e-mail and in-platform notification to approve or dispute the notice within 48 hours. If they do not respond, the job is marked Completed automatically.'}
            </span>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!confirmed}
              onClick={() => onConfirm(job)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm Completion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
