'use client';

import { CheckCircle2, Scale, X } from 'lucide-react';
import { formatUsd, type DisputeRecord } from '@/lib/payoutDisputes';

interface DisputeDetailModalProps {
  dispute: DisputeRecord | null;
  onClose: () => void;
  onToggleReviewed: (dispute: DisputeRecord) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function DisputeDetailModal({
  dispute,
  onClose,
  onToggleReviewed,
}: DisputeDetailModalProps) {
  if (!dispute) return null;

  const fields: { label: string; value: string }[] = [
    { label: 'Invoice Title', value: dispute.invoiceTitle },
    { label: 'Invoice No.', value: dispute.invoiceNo },
    { label: 'Name of Service Provider', value: dispute.serviceProvider },
    { label: 'Name of Client', value: dispute.client },
    { label: 'Start Date', value: formatDate(dispute.startDate) },
    { label: 'Deadline Date', value: formatDate(dispute.deadlineDate) },
    { label: 'Completion Date', value: formatDate(dispute.completionDate) },
    ...(dispute.disputedDate
      ? [{ label: 'Disputed Date', value: formatDate(dispute.disputedDate) }]
      : []),
    { label: 'Job Price', value: formatUsd(dispute.jobPrice) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-brand-navy-900 to-brand-navy-800 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold">Dispute Review</h3>
              <p className="font-mono text-[11px] text-white/70">{dispute.invoiceNo}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className={field.label === 'Invoice Title' ? 'sm:col-span-2' : ''}>
                <p className="text-[11px] font-medium text-neutral-gray-medium">{field.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-black">{field.value}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="mb-1 text-[11px] font-medium text-neutral-gray-medium">Dispute Reason</p>
            <p className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light/60 px-3.5 py-3 text-xs leading-relaxed text-neutral-black">
              {dispute.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-gray-light pt-4">
            <p className="text-[11px] text-neutral-gray-medium">
              Submitted {formatDate(dispute.submittedAt)} &bull;{' '}
              <span className="font-semibold text-neutral-black">{dispute.status}</span>
            </p>
            <button
              type="button"
              onClick={() => onToggleReviewed(dispute)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              {dispute.status === 'Reviewed' ? 'Reopen Dispute' : 'Mark as Reviewed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
