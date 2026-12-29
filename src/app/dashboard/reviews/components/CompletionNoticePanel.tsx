'use client';

import { AlertTriangle, CheckCircle2, ClipboardCheck, Star, TimerOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CompletionNotice } from '@/lib/reviewMandates';

interface CompletionNoticePanelProps {
  notices: CompletionNotice[];
  onApprove: (notice: CompletionNotice) => void;
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CompletionNoticePanel({ notices, onApprove }: CompletionNoticePanelProps) {
  if (notices.length === 0) return null;

  const ordered = [...notices].sort((a, b) => {
    if (a.status === b.status) return 0;
    return a.status === 'pending' ? -1 : 1;
  });
  const pendingCount = notices.filter((notice) => notice.status === 'pending').length;

  return (
    <section className="rounded-xl border border-neutral-gray-light bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <ClipboardCheck className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-neutral-black">Completion Notices</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-neutral-gray-medium">
            {pendingCount > 0
              ? "Approving a completion notice releases escrow to the service provider. You'll be required to review them before approval is finalised."
              : 'All completion notices have been approved and reviewed.'}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {ordered.map((notice) => {
          const pending = notice.status === 'pending';
          const approved = notice.status === 'approved';
          const disputed = notice.status === 'disputed';
          const resolvedLabel =
            notice.status === 'approved'
              ? 'Approved'
              : disputed
                ? 'Disputed'
                : notice.status === 'completed'
                  ? 'Completed'
                  : 'Pending';
          return (
            <div
              key={notice.id}
              className={cn(
                'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
                pending
                  ? 'border-amber-200 bg-amber-50/40'
                  : approved
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : disputed
                      ? 'border-red-200 bg-red-50/50'
                      : 'border-slate-200 bg-slate-50/50',
              )}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                    pending
                      ? 'bg-amber-100 text-amber-700'
                      : approved
                        ? 'bg-emerald-100 text-emerald-700'
                        : disputed
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-600',
                  )}
                >
                  {pending ? (
                    <ClipboardCheck className="h-4 w-4" />
                  ) : approved ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : disputed ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <TimerOff className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-neutral-black">{notice.jobTitle}</p>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-gray-dark ring-1 ring-neutral-gray-light">
                      {notice.categoryLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-gray-medium">
                    {notice.serviceProvider} • Ref {notice.reference} • Completed {formatDate(notice.completedDate)}
                  </p>
                  {approved && notice.review && (
                    <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                      Completion notice approved • {notice.review.rating}-star review submitted
                    </p>
                  )}
                </div>
              </div>

              {!pending ? (
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border bg-white px-3 py-1.5 text-[11px] font-bold sm:self-center',
                    approved
                      ? 'border-emerald-200 text-emerald-700'
                      : disputed
                        ? 'border-red-200 text-red-700'
                        : 'border-slate-200 text-slate-600',
                  )}
                >
                  {approved ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : disputed ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <TimerOff className="h-3.5 w-3.5" />
                  )}
                  {resolvedLabel}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onApprove(notice)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-xl bg-brand-red-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-red-700 sm:self-center"
                >
                  <Star className="h-3.5 w-3.5" /> Approve Completion Notice
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
