'use client';

import { X } from 'lucide-react';
import type { ServiceJob } from '@/lib/serviceJobs';
import { formatServiceDate, formatUsdAmount } from '../format';
import { JobStatusBadge } from './StatusBadges';

interface JobDetailModalProps {
  job: ServiceJob | null;
  onClose: () => void;
}

export default function JobDetailModal({ job, onClose }: JobDetailModalProps) {
  if (!job) return null;

  const fields: { label: string; value: string; wide?: boolean }[] = [
    { label: 'Job Title', value: job.jobTitle, wide: true },
    { label: 'Invoice ID', value: job.reference },
    { label: 'Listing Name', value: job.listingName },
    { label: 'Category', value: job.categoryLabel },
    { label: 'Service Provider', value: job.serviceProvider },
    { label: 'Client Name', value: job.clientName },
    { label: 'Client Email', value: job.clientEmail },
    { label: 'Client Phone', value: job.clientPhone },
    { label: 'Start Date', value: formatServiceDate(job.startDate) },
    { label: 'Deadline', value: formatServiceDate(job.deadline) },
    { label: 'Completion Date', value: formatServiceDate(job.completedDate) },
    ...(job.status === 'Disputed'
      ? [{ label: 'Dispute Date', value: formatServiceDate(job.disputedDate) }]
      : []),
    { label: 'Price (in USD)', value: formatUsdAmount(job.price) },
  ];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Job details"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-gray-light px-6 py-5">
          <div>
            <h3 className="text-base font-bold text-neutral-black">Job Details</h3>
            <p className="mt-1 text-xs text-neutral-gray-medium">
              {job.clientName} &bull; <span className="font-mono">{job.reference}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 px-4 py-3">
            <span className="text-xs font-semibold text-neutral-gray-dark">Status</span>
            <JobStatusBadge status={job.status} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className={field.wide ? 'sm:col-span-2' : ''}>
                <p className="text-[11px] font-medium text-neutral-gray-medium">{field.label}</p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-black">{field.value}</p>
              </div>
            ))}
          </div>

          {job.status === 'Disputed' && (
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
              <p className="text-xs font-bold text-red-700">Client&apos;s Dispute Reason</p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-gray-dark">
                {job.disputeReason || 'No reason provided.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
