'use client';

import { ClipboardCheck, Eye, Star, XCircle } from 'lucide-react';
import RowActionMenu, { type RowActionItem } from '@/app/dashboard/components/RowActionMenu';
import type { CompletionNotice } from '@/lib/reviewMandates';
import { formatServiceDate, formatUsdAmount } from '../format';
import { NoticeStatusBadge } from './StatusBadges';

export type NoticeAction = 'view' | 'approve' | 'dispute';

interface CompletionNoticeSectionProps {
  notices: CompletionNotice[];
  onAction: (notice: CompletionNotice, action: NoticeAction) => void;
}

function buildNoticeActions(notice: CompletionNotice, onAction: CompletionNoticeSectionProps['onAction']): RowActionItem[] {
  const items: RowActionItem[] = [
    {
      label: 'View Details',
      icon: <Eye className="h-3.5 w-3.5" />,
      onClick: () => onAction(notice, 'view'),
    },
  ];
  if (notice.status === 'pending') {
    items.push(
      {
        label: 'Approve Notice',
        icon: <Star className="h-3.5 w-3.5 text-emerald-600" />,
        onClick: () => onAction(notice, 'approve'),
      },
      {
        label: 'Dispute Notice',
        icon: <XCircle className="h-3.5 w-3.5 text-brand-red-600" />,
        onClick: () => onAction(notice, 'dispute'),
      },
    );
  }
  return items;
}

function sortNotices(notices: CompletionNotice[]): CompletionNotice[] {
  const weight: Record<CompletionNotice['status'], number> = {
    pending: 0,
    disputed: 1,
    approved: 2,
    completed: 3,
  };
  return [...notices].sort((a, b) => {
    const diff = weight[a.status] - weight[b.status];
    if (diff !== 0) return diff;
    return (b.sentAt || '').localeCompare(a.sentAt || '');
  });
}

export default function CompletionNoticeSection({ notices, onAction }: CompletionNoticeSectionProps) {
  const ordered = sortNotices(notices);
  const pendingCount = notices.filter((notice) => notice.status === 'pending').length;

  return (
    <section className="rounded-xl border border-neutral-gray-light bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-gray-light p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral-black">Completion Notice</h2>
            <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-neutral-gray-medium">
              Completion claims sent by service providers. Approve a notice to leave a review, or dispute
              it with a reason. Notices left unanswered for 48 hours are marked Completed automatically.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
          {pendingCount} pending
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-xs">
          <thead>
            <tr className="border-b border-brand-red-100 bg-brand-red-50/60">
              {['Job Title', 'Invoice ID', 'Amount', 'Category', 'Service Provider', 'Completion Date', 'Status'].map(
                (heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-5 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700"
                  >
                    {heading}
                  </th>
                ),
              )}
              <th className="whitespace-nowrap px-5 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-gray-light/70">
            {ordered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-14 text-center">
                  <ClipboardCheck className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
                  <p className="text-sm font-semibold text-neutral-black">No completion notices yet</p>
                  <p className="mt-1 text-xs text-neutral-gray-medium">
                    Notices appear here when a service provider marks a job as completed.
                  </p>
                </td>
              </tr>
            ) : (
              ordered.map((notice) => (
                <tr key={notice.id} className="transition-colors hover:bg-neutral-bg-light/50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-neutral-black">{notice.jobTitle}</p>
                    <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{notice.listingName}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-[11px] text-brand-navy-900">
                    {notice.reference}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-neutral-black">
                    {formatUsdAmount(notice.amount ?? 0)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">{notice.categoryLabel}</td>
                  <td className="px-5 py-4 text-neutral-gray-dark">{notice.serviceProvider}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-neutral-gray-dark">
                    {formatServiceDate(notice.completedDate)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <NoticeStatusBadge status={notice.status} autoCompleted={notice.autoCompleted} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <RowActionMenu
                      label={`Actions for ${notice.jobTitle}`}
                      items={buildNoticeActions(notice, onAction)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
