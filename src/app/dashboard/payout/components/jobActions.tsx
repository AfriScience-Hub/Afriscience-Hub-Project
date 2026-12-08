'use client';

import {
  AlertTriangle, CheckCircle2, Clock, DollarSign, Eye, MessageSquare,
  Phone, Plus, Send, Star, Trash2, XCircle,
} from 'lucide-react';
import type { RowActionItem } from '@/app/dashboard/components/RowActionMenu';
import { cn } from '@/lib/utils';
import type { PayoutJob, PayoutJobStatus } from '../data';

export interface JobActionHandlers {
  onViewDetail: (job: PayoutJob) => void;
  onAddToRequest: (job: PayoutJob) => void;
  onRemoveFromRequest: (job: PayoutJob) => void;
  onFailureNotice: (job: PayoutJob) => void;
  onDispute: (job: PayoutJob) => void;
  onRequestReview: (job: PayoutJob) => void;
}

export function contactClientAction(job: PayoutJob): RowActionItem {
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

/** Menu actions for a job, based on its escrow status. */
export function buildJobActions(job: PayoutJob, handlers: JobActionHandlers): RowActionItem[] {
  const view: RowActionItem = {
    label: 'View Details',
    icon: <Eye className="h-3.5 w-3.5" />,
    onClick: () => handlers.onViewDetail(job),
  };
  const addToRequest: RowActionItem = {
    label: 'Add to Payout Requests',
    icon: <Plus className="h-3.5 w-3.5" />,
    onClick: () => handlers.onAddToRequest(job),
  };

  switch (job.status) {
    case 'Completed':
      return [
        view,
        contactClientAction(job),
        {
          label: 'Request Review',
          icon: <Star className="h-3.5 w-3.5" />,
          onClick: () => handlers.onRequestReview(job),
        },
        addToRequest,
      ];
    case 'In Progress':
      return [view, contactClientAction(job)];
    case 'Payout Requested':
      return [
        view,
        {
          label: 'Remove from Payout Requests',
          icon: <Trash2 className="h-3.5 w-3.5 text-brand-red-600" />,
          onClick: () => handlers.onRemoveFromRequest(job),
        },
      ];
    case 'Pending Payout':
      return [
        view,
        contactClientAction(job),
        {
          label: 'Failure Notice',
          icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />,
          onClick: () => handlers.onFailureNotice(job),
        },
        addToRequest,
      ];
    case 'Successful':
      return [
        view,
        contactClientAction(job),
        {
          label: 'Dispute Transaction',
          icon: <XCircle className="h-3.5 w-3.5 text-brand-red-600" />,
          onClick: () => handlers.onDispute(job),
        },
      ];
  }
}

export function statusBadge(status: PayoutJobStatus) {
  switch (status) {
    case 'Completed':
      return {
        tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <CheckCircle2 className="h-3 w-3" />,
      };
    case 'In Progress':
      return {
        tone: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <Clock className="h-3 w-3" />,
      };
    case 'Payout Requested':
      return {
        tone: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: <Send className="h-3 w-3" />,
      };
    case 'Pending Payout':
      return {
        tone: 'bg-orange-50 text-orange-700 border-orange-200',
        icon: <AlertTriangle className="h-3 w-3" />,
      };
    case 'Successful':
      return {
        tone: 'bg-neutral-bg-light text-neutral-gray-dark border-neutral-gray-light',
        icon: <DollarSign className="h-3 w-3" />,
      };
  }
}

export function PayoutStatusBadge({ status }: { status: PayoutJobStatus }) {
  const badge = statusBadge(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
        badge.tone,
      )}
    >
      {badge.icon}
      {status}
    </span>
  );
}
