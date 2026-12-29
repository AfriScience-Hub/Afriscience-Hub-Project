'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Scale, X } from 'lucide-react';
import type { ServiceJob } from '@/lib/serviceJobs';
import { countWords, formatServiceDate, formatUsdAmount } from '../format';

const MAX_WORDS = 100;

interface EscalateDisputeModalProps {
  job: ServiceJob | null;
  onClose: () => void;
  onSubmit: (job: ServiceJob, reason: string) => void;
}

/**
 * Dispute Form submitted by a service provider. All job fields are pre-filled
 * from the disputed job; the provider only enters the dispute reason.
 */
export default function EscalateDisputeModal({ job, onClose, onSubmit }: EscalateDisputeModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReason('');
    setError('');
  }, [job?.id]);

  if (!job) return null;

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
      setError('Please provide the reason for escalating this dispute.');
      return;
    }
    if (words > MAX_WORDS) {
      setError(`Dispute reason must be ${MAX_WORDS} words or fewer.`);
      return;
    }
    onSubmit(job, reason.trim());
  };

  const fields: { label: string; value: string; wide?: boolean }[] = [
    { label: 'Invoice Title', value: job.jobTitle, wide: true },
    { label: 'Invoice ID', value: job.reference },
    { label: 'Name of Service Provider', value: job.serviceProvider },
    { label: 'Name of Client', value: job.clientName },
    { label: 'Start Date', value: formatServiceDate(job.startDate) },
    { label: 'Deadline Date', value: formatServiceDate(job.deadline) },
    { label: 'Completion Date', value: formatServiceDate(job.completedDate) },
    { label: 'Disputed Date', value: formatServiceDate(job.disputedDate) },
    { label: 'Job Price', value: formatUsdAmount(job.price) },
  ];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="escalate-dispute-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-brand-navy-900 to-brand-navy-800 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <h3 id="escalate-dispute-title" className="text-base font-bold">
                Dispute Form
              </h3>
              <p className="text-xs text-white/75">Submit this dispute to the AfriScience Hub admin team</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dispute form"
            className="cursor-pointer rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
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
              <label htmlFor="escalate-dispute-reason" className="text-xs font-bold text-neutral-black">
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
              id="escalate-dispute-reason"
              rows={4}
              value={reason}
              onChange={(event) => handleReasonChange(event.target.value)}
              placeholder="Explain why this dispute should be reviewed by the admin team..."
              className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-xs text-neutral-black outline-none focus:ring-2 ${
                limitReached
                  ? 'cursor-not-allowed border-amber-200 bg-amber-50/40 focus:border-amber-300 focus:ring-amber-200/40'
                  : 'border-neutral-gray-light focus:border-brand-navy-900 focus:ring-brand-navy-900/20'
              }`}
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-red-600">
              <AlertTriangle className="h-3.5 w-3.5" /> {error}
            </p>
          )}

          <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-900">
            Your dispute will be submitted to the Disputed Transactions section of the admin dashboard for
            review. You will be contacted if additional information is required.
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-red-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-red-700"
            >
              <Scale className="h-4 w-4" /> Submit Dispute
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
