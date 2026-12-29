'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  MessageSquare,
  MessageSquareWarning,
  Phone,
  Send,
} from 'lucide-react';
import RowActionMenu, { type RowActionItem } from '@/app/dashboard/components/RowActionMenu';
import type { ServiceJob, ServiceJobFilter } from '@/lib/serviceJobs';
import { formatServiceDate, formatUsdAmount } from '../format';
import { JobStatusBadge } from './StatusBadges';

export type JobAction = 'view' | 'complete' | 'dispute-reason' | 'escalate';

interface ServiceJobsTableProps {
  jobs: ServiceJob[];
  filter: ServiceJobFilter;
  onAction: (job: ServiceJob, action: JobAction) => void;
}

function contactClientAction(job: ServiceJob): RowActionItem {
  return {
    label: 'Contact Client',
    icon: <MessageSquare className="h-3.5 w-3.5" />,
    children: [
      {
        label: 'Call',
        icon: <Phone className="h-3.5 w-3.5" />,
        onClick: () => {
          window.location.href = `tel:${job.clientPhone.replace(/\s+/g, '')}`;
        },
      },
      {
        label: 'Message',
        icon: <MessageSquare className="h-3.5 w-3.5" />,
        onClick: () => {
          window.location.href = `/dashboard/messages?to=${encodeURIComponent(job.clientEmail)}`;
        },
      },
    ],
  };
}

function buildJobActions(
  job: ServiceJob,
  filter: ServiceJobFilter,
  onAction: ServiceJobsTableProps['onAction'],
): RowActionItem[] {
  const view: RowActionItem = {
    label: 'View Details',
    icon: <Eye className="h-3.5 w-3.5" />,
    onClick: () => onAction(job, 'view'),
  };
  const markCompleted: RowActionItem = {
    label: 'Mark as Completed',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
    onClick: () => onAction(job, 'complete'),
  };

  if (filter === 'in-progress') {
    return [view, contactClientAction(job), markCompleted];
  }
  if (filter === 'completed') {
    return [view, contactClientAction(job)];
  }
  return [
    view,
    contactClientAction(job),
    {
      label: 'Dispute Reason',
      icon: <MessageSquareWarning className="h-3.5 w-3.5 text-amber-600" />,
      onClick: () => onAction(job, 'dispute-reason'),
    },
    markCompleted,
    {
      label: 'Escalate Dispute',
      icon: <Send className="h-3.5 w-3.5 text-brand-red-600" />,
      onClick: () => onAction(job, 'escalate'),
    },
  ];
}

export default function ServiceJobsTable({ jobs, filter, onAction }: ServiceJobsTableProps) {
  const showCompletion = filter === 'completed' || filter === 'disputed';
  const showDispute = filter === 'disputed';
  const columnCount = 7 + (showCompletion ? 1 : 0) + (showDispute ? 1 : 0);

  const headers = [
    'Job / Service Info',
    'Client Name',
    'Start Date',
    'Deadline',
    ...(showCompletion ? ['Completion Date'] : []),
    ...(showDispute ? ['Dispute Date'] : []),
    'Status',
    'Price (in USD)',
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1150px] text-left text-xs">
        <thead>
          <tr className="border-b border-brand-red-100 bg-brand-red-50/60">
            {headers.map((heading) => (
              <th
                key={heading}
                className="whitespace-nowrap px-5 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700"
              >
                {heading}
              </th>
            ))}
            <th className="whitespace-nowrap px-5 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-gray-light/70">
          {jobs.length === 0 ? (
            <tr>
              <td colSpan={columnCount} className="px-6 py-14 text-center">
                <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
                <p className="text-sm font-semibold text-neutral-black">No jobs in this view</p>
                <p className="mt-1 text-xs text-neutral-gray-medium">
                  Jobs will appear here as their status changes.
                </p>
              </td>
            </tr>
          ) : (
            jobs.map((job) => (
              <tr key={job.id} className="transition-colors hover:bg-neutral-bg-light/50">
                <td className="px-5 py-4">
                  <p className="font-semibold text-neutral-black">{job.jobTitle}</p>
                  <p className="mt-1 text-[11px] text-neutral-gray-medium">
                    <span className="font-mono text-brand-navy-900">{job.reference}</span>
                    {' '}&bull; {job.listingName}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-medium text-neutral-black">{job.clientName}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{job.clientEmail}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">
                  {formatServiceDate(job.startDate)}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">
                  {formatServiceDate(job.deadline)}
                </td>
                {showCompletion && (
                  <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">
                    {formatServiceDate(job.completedDate)}
                  </td>
                )}
                {showDispute && (
                  <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">
                    {formatServiceDate(job.disputedDate)}
                  </td>
                )}
                <td className="whitespace-nowrap px-5 py-4">
                  <JobStatusBadge status={job.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-neutral-black">
                  {formatUsdAmount(job.price)}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right">
                  <RowActionMenu
                    label={`Actions for ${job.jobTitle}`}
                    items={buildJobActions(job, filter, onAction)}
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
