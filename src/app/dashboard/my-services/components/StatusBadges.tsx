'use client';

import { AlertTriangle, CheckCircle2, Clock, TimerOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CompletionNoticeStatus } from '@/lib/reviewMandates';
import type { ServiceJobStatus } from '@/lib/serviceJobs';

const NOTICE_STYLES: Record<CompletionNoticeStatus, { label: string; className: string; icon: React.ReactNode }> = {
  pending: {
    label: 'Pending',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
    icon: <Clock className="h-3 w-3" />,
  },
  approved: {
    label: 'Approved',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  disputed: {
    label: 'Disputed',
    className: 'border-red-200 bg-red-50 text-red-600',
    icon: <AlertTriangle className="h-3 w-3" />,
  },
  completed: {
    label: 'Completed',
    className: 'border-slate-200 bg-slate-50 text-slate-600',
    icon: <TimerOff className="h-3 w-3" />,
  },
};

export function NoticeStatusBadge({
  status,
  autoCompleted = false,
}: {
  status: CompletionNoticeStatus;
  autoCompleted?: boolean;
}) {
  const style = NOTICE_STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
        style.className,
      )}
      title={autoCompleted ? 'Auto-completed after 48 hours without a response' : undefined}
    >
      {style.icon}
      {style.label}
    </span>
  );
}

const JOB_STYLES: Record<ServiceJobStatus, { className: string; icon: React.ReactNode }> = {
  'In Progress': {
    className: 'border-amber-200 bg-amber-50 text-amber-700',
    icon: <Clock className="h-3 w-3" />,
  },
  Completed: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  Disputed: {
    className: 'border-red-200 bg-red-50 text-red-600',
    icon: <AlertTriangle className="h-3 w-3" />,
  },
};

export function JobStatusBadge({ status }: { status: ServiceJobStatus }) {
  const style = JOB_STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
        style.className,
      )}
    >
      {style.icon}
      {status}
    </span>
  );
}
