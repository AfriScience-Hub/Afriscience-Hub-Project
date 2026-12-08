'use client';

import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import type { PayoutJob } from '../data';

interface FailureNoticeModalProps {
  job: PayoutJob | null;
  onClose: () => void;
}

export default function FailureNoticeModal({ job, onClose }: FailureNoticeModalProps) {
  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-gray-light px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-neutral-black">Failure Notice</h3>
              <p className="font-mono text-[11px] text-neutral-gray-medium">{job.reference}</p>
            </div>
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
          <p className="text-sm font-bold text-neutral-black">{job.jobTitle}</p>
          <p className="rounded-xl border border-orange-100 bg-orange-50/70 p-3.5 text-xs leading-relaxed text-orange-900">
            {job.failureReason ||
              'This payout could not be processed during the last disbursement cycle due to a delay on our end. Your funds remain safe in escrow.'}
          </p>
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
