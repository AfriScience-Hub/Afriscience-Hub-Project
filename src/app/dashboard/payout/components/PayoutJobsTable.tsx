'use client';

import RowActionMenu from '@/app/dashboard/components/RowActionMenu';
import { formatUsd, type PayoutJob } from '../data';
import { buildJobActions, PayoutStatusBadge, type JobActionHandlers } from './jobActions';

interface PayoutJobsTableProps {
  visibleJobs: PayoutJob[];
  handlers: JobActionHandlers;
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function PayoutJobsTable({ visibleJobs, handlers }: PayoutJobsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1100px] text-left text-xs">
        <thead>
          <tr className="border-b border-brand-red-100 bg-brand-red-50/60">
            <th className="min-w-[300px] px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Job / Service Info
            </th>
            <th className="min-w-[220px] px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Client
            </th>
            <th className="min-w-[150px] px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Deadline
            </th>
            <th className="min-w-[150px] px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Status
            </th>
            <th className="min-w-[130px] px-6 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
              Price (in USD)
            </th>
            <th className="min-w-[100px] px-6 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-gray-light/70">
          {visibleJobs.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-sm text-neutral-gray-medium">
                No jobs match the selected filter.
              </td>
            </tr>
          ) : (
            visibleJobs.map((job) => (
              <tr key={job.id} className="transition-colors hover:bg-neutral-bg-light/50">
                <td className="px-6 py-4">
                  <p className="font-semibold text-neutral-black">{job.jobTitle}</p>
                  <p className="mt-1 text-[11px] text-neutral-gray-medium">
                    <span className="font-mono text-brand-navy-900">{job.reference}</span>
                    {' '}&bull; {job.listingName}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium text-neutral-black">{job.clientName}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{job.clientEmail}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium text-neutral-black">{formatDate(job.deadline)}</p>
                  <p className="mt-0.5 text-[10px] text-neutral-gray-medium">
                    {job.completedDate ? `Completed ${formatDate(job.completedDate)}` : `Started ${formatDate(job.startDate)}`}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <PayoutStatusBadge status={job.status} />
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right font-medium text-neutral-black">
                  {formatUsd(job.price)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <RowActionMenu
                    label={`Actions for ${job.jobTitle}`}
                    items={buildJobActions(job, handlers)}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
