'use client';

import { Star, X } from 'lucide-react';
import type { CompletionNotice } from '@/lib/reviewMandates';
import { noticeDeadline } from '@/lib/serviceJobs';
import { formatServiceDate, formatUsdAmount } from '../format';
import { NoticeStatusBadge } from './StatusBadges';

interface NoticeDetailModalProps {
  notice: CompletionNotice | null;
  onClose: () => void;
}

export default function NoticeDetailModal({ notice, onClose }: NoticeDetailModalProps) {
  if (!notice) return null;

  const deadline = noticeDeadline(notice);
  const fields: { label: string; value: string }[] = [
    { label: 'Job Title', value: notice.jobTitle },
    { label: 'Invoice ID', value: notice.reference },
    { label: 'Amount', value: formatUsdAmount(notice.amount ?? 0) },
    { label: 'Category', value: notice.categoryLabel },
    { label: 'Service Provider', value: notice.serviceProvider },
    { label: 'Listing', value: notice.listingName },
    { label: 'Completion Date', value: formatServiceDate(notice.completedDate) },
  ];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Completion notice details"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div>
            <h3 className="text-base font-bold text-neutral-black">Completion Notice Details</h3>
            <p className="mt-1 text-xs text-neutral-gray-medium">
              Sent {formatServiceDate(notice.sentAt)} &bull; Ref {notice.reference}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice details"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 px-4 py-3">
            <span className="text-xs font-semibold text-neutral-gray-dark">Status</span>
            <NoticeStatusBadge status={notice.status} autoCompleted={notice.autoCompleted} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className={field.label === 'Job Title' ? 'sm:col-span-2' : ''}>
                <p className="text-[11px] font-medium text-neutral-gray-medium">{field.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-black">{field.value}</p>
              </div>
            ))}
          </div>

          {notice.status === 'pending' && deadline && (
            <p className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-900">
              If this notice is neither approved nor disputed by {formatServiceDate(deadline)}, the job
              will be marked as Completed automatically.
            </p>
          )}

          {notice.status === 'approved' && notice.review && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                Approved with a {notice.review.rating}-star review
              </p>
              {notice.review.comment && (
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-gray-dark">
                  &ldquo;{notice.review.comment}&rdquo;
                </p>
              )}
            </div>
          )}

          {notice.status === 'disputed' && (
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
              <p className="text-xs font-bold text-red-700">
                Disputed on {formatServiceDate(notice.disputedDate)}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-gray-dark">
                {notice.disputeReason || 'No reason provided.'}
              </p>
            </div>
          )}

          {notice.status === 'completed' && notice.autoCompleted && (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
              No approval or dispute was received within 48 hours, so the job was marked as Completed
              automatically.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
