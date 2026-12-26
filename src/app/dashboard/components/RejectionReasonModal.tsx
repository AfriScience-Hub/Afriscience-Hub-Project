'use client';

import { useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';

interface RejectionReasonModalProps {
  open: boolean;
  listingName: string;
  reason?: string;
  onClose: () => void;
}

/** Shows the admin's rejection message for a rejected submission. */
export default function RejectionReasonModal({
  open,
  listingName,
  reason,
  onClose,
}: RejectionReasonModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const message = (reason || '').trim();

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Rejection reason"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-red-50 text-brand-red-600">
              <AlertCircle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-neutral-black">Rejection Reason</h2>
              <p className="text-xs text-neutral-gray-medium">{listingName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rejection reason"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="whitespace-pre-wrap break-words rounded-lg border border-neutral-gray-light bg-neutral-bg-light/50 p-3 text-sm text-neutral-black">
          {message || 'No reason was provided.'}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-brand-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-red-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
