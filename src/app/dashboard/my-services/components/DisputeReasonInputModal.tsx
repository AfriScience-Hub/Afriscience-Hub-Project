'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, MessageSquareWarning, X } from 'lucide-react';
import type { CompletionNotice } from '@/lib/reviewMandates';
import type { ServiceJob } from '@/lib/serviceJobs';
import { countWords, formatServiceDate, formatUsdAmount } from '../format';

const MAX_WORDS = 100;

interface DisputeReasonInputModalProps {
  notice: CompletionNotice | null;
  job?: ServiceJob | null;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

/** Client entry box for stating why a completion notice is being disputed. */
export default function DisputeReasonInputModal({
  notice,
  job,
  onClose,
  onSubmit,
}: DisputeReasonInputModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReason('');
    setError('');
  }, [notice?.id]);

  if (!notice) return null;

  const words = countWords(reason);
  const limitReached = words >= MAX_WORDS;

  const handleReasonChange = (value: string) => {
    // Once 100 words are reached, ignore any change that would add more words.
    if (countWords(value) > MAX_WORDS) return;
    setReason(value);
    setError('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Please state the reason for disputing this completion notice.');
      return;
    }
    if (words > MAX_WORDS) {
      setError(`Reason must be ${MAX_WORDS} words or fewer.`);
      return;
    }
    onSubmit(reason.trim());
    setReason('');
    setError('');
  };

  const fields: { label: string; value: string; wide?: boolean }[] = [
    { label: 'Invoice Title', value: notice.jobTitle, wide: true },
    { label: 'Invoice ID', value: notice.reference },
    { label: 'Name of Service Provider', value: notice.serviceProvider },
    { label: 'Name of Client', value: job?.clientName || 'You' },
    { label: 'Start Date', value: formatServiceDate(job?.startDate) },
    { label: 'Deadline Date', value: formatServiceDate(job?.deadline) },
    { label: 'Completion Date', value: formatServiceDate(notice.completedDate) },
    { label: 'Disputed Date', value: formatServiceDate(new Date().toISOString().slice(0, 10)) },
    { label: 'Job Price', value: formatUsdAmount(notice.amount ?? job?.price ?? 0) },
  ];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dispute-reason-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <MessageSquareWarning className="h-5 w-5" />
            </span>
            <div>
              <h3 id="dispute-reason-title" className="text-base font-bold text-neutral-black">
                Dispute Completion Notice
              </h3>
              <p className="mt-1 text-xs text-neutral-gray-medium">
                {notice.jobTitle} &bull; <span className="font-mono">{notice.reference}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dispute reason dialog"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className={field.wide ? 'sm:col-span-2' : ''}>
                <p className="text-[11px] font-medium text-neutral-gray-medium">{field.label}</p>
                <p className="mt-0.5 rounded-lg border border-neutral-gray-light bg-neutral-bg-light/60 px-3 py-2 text-xs font-semibold text-neutral-black">
                  {field.value}
                </p>
              </div>
            ))}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="notice-dispute-reason" className="text-xs font-bold text-neutral-black">
                Dispute Reason <span className="text-brand-red-600">*</span>
              </label>
              <span
                className={`text-[10px] font-semibold ${
                  words > MAX_WORDS
                    ? 'text-brand-red-600'
                    : limitReached
                      ? 'text-amber-600'
                      : 'text-neutral-gray-medium'
                }`}
              >
                {words}/{MAX_WORDS} words{limitReached ? ' • limit reached' : ''}
              </span>
            </div>
            <textarea
              id="notice-dispute-reason"
              rows={4}
              value={reason}
              onChange={(event) => handleReasonChange(event.target.value)}
              placeholder="Explain why you are disputing this completion claim..."
              className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm text-neutral-black outline-none transition-colors focus:ring-2 ${
                limitReached
                  ? 'cursor-not-allowed border-amber-200 bg-amber-50/40 focus:border-amber-300 focus:ring-amber-200/40'
                  : 'border-neutral-gray-light focus:border-brand-navy-900 focus:ring-brand-navy-900/15'
              }`}
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-brand-red-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-red-700"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
