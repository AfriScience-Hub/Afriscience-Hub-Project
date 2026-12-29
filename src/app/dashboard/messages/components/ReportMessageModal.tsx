'use client';

import { useEffect, useState } from 'react';
import { Flag, X } from 'lucide-react';
import type { Conversation } from '@/lib/conversations';

interface ReportMessageModalProps {
  conversation: Conversation;
  onClose: () => void;
  onSubmit: (note: string) => void;
}

export default function ReportMessageModal({
  conversation,
  onClose,
  onSubmit,
}: ReportMessageModalProps) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = () => {
    const trimmed = note.trim();
    if (!trimmed) {
      setError('Please describe the issue in your note.');
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-message-title"
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-gray-light px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Flag className="h-5 w-5" />
            </span>
            <div>
              <h3 id="report-message-title" className="text-base font-bold text-neutral-black">
                Report conversation
              </h3>
              <p className="mt-0.5 text-xs text-neutral-gray-medium">
                {conversation.participantName} · {conversation.listingName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-neutral-gray-medium transition hover:text-neutral-black"
            aria-label="Close report dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2 px-6 py-5">
          <label htmlFor="report-note" className="block text-xs font-semibold text-neutral-black">
            Note <span className="text-brand-red-600">*</span>
          </label>
          <textarea
            id="report-note"
            rows={5}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (error) setError('');
            }}
            placeholder="Tell us what happened. Your note will be submitted to the admin Feedback section."
            className="w-full resize-none rounded-xl border border-neutral-gray-light px-3 py-2.5 text-sm text-neutral-black outline-none transition focus:border-brand-red-500 focus:ring-2 focus:ring-brand-red-100"
          />
          {error ? (
            <p className="text-xs font-medium text-brand-red-600">{error}</p>
          ) : (
            <p className="text-[11px] text-neutral-gray-medium">
              Reports are reviewed by the AfriScience Hub support team.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-neutral-gray-light px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition hover:bg-neutral-bg-light"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="cursor-pointer rounded-xl bg-brand-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-red-700"
          >
            Submit report
          </button>
        </div>
      </div>
    </div>
  );
}
