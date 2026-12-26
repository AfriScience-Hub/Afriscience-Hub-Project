'use client';

import { X, Info } from 'lucide-react';

interface ScientistReasonModalProps {
  name: string;
  reason?: string;
  onClose: () => void;
}

/** Shows why an admin unpublished a scientist listing. */
export default function ScientistReasonModal({ name, reason, onClose }: ScientistReasonModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 grid place-items-center">
              <Info className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-neutral-black">Unpublish reason</h3>
              <p className="text-[11px] text-neutral-gray-medium">{name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-bg-light cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="rounded-lg border border-neutral-gray-light bg-neutral-bg-light/60 px-3 py-2.5 text-xs text-neutral-gray-dark whitespace-pre-wrap">
          {reason?.trim() ? reason : 'No reason was recorded for this unpublished listing.'}
        </p>
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#453DD8] text-white text-xs font-semibold hover:bg-[#3a33c0] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
