'use client';

import { Eye, Mail, MailOpen, MoreVertical, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Notification } from '../../data';

interface NotificationItemProps {
  notification: Notification;
  onOpen: (notification: Notification) => void;
  onSeeMore: (notification: Notification) => void;
  onToggleRead: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
}

const TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  message: { bg: 'bg-blue-100', color: 'text-blue-600' },
  invoice: { bg: 'bg-purple-100', color: 'text-purple-600' },
  booking: { bg: 'bg-green-100', color: 'text-green-600' },
  verification: { bg: 'bg-emerald-100', color: 'text-emerald-600' },
  payment: { bg: 'bg-amber-100', color: 'text-amber-600' },
  impact: { bg: 'bg-sky-100', color: 'text-sky-600' },
  competition: { bg: 'bg-amber-100', color: 'text-amber-600' },
  award: { bg: 'bg-yellow-100', color: 'text-yellow-700' },
  service: { bg: 'bg-indigo-100', color: 'text-indigo-600' },
};

export default function NotificationItem({
  notification,
  onOpen,
  onSeeMore,
  onToggleRead,
  onDelete,
}: NotificationItemProps) {
  const Icon = notification.icon;
  const style = TYPE_STYLES[notification.type] ?? { bg: 'bg-neutral-bg-light', color: 'text-neutral-gray-medium' };
  const unread = !notification.read;
  const toggleLabel = notification.read ? 'Mark as Unread' : 'Mark as Read';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(notification)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(notification);
        }
      }}
      className={cn(
        'group flex cursor-pointer items-start gap-4 border-l-4 px-5 py-4 transition-colors',
        unread
          ? 'border-l-brand-navy-900 bg-blue-50/40 hover:bg-blue-50/70'
          : 'border-l-transparent bg-white hover:bg-neutral-bg-light',
      )}
    >
      <div className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full', style.bg)}>
        <Icon className={cn('h-5 w-5', style.color)} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn('text-sm', unread ? 'font-bold text-neutral-black' : 'font-medium text-neutral-gray-dark')}>
            {notification.title}
          </p>
          {unread && (
            <span className="rounded-full bg-brand-navy-900/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand-navy-900">
              Unread
            </span>
          )}
        </div>
        <p className={cn('mt-0.5 text-sm', unread ? 'text-neutral-gray-dark' : 'text-neutral-gray-medium')}>
          {notification.message}
        </p>
        <p className="mt-1 text-xs text-neutral-gray-medium">{notification.time}</p>
      </div>

      <div
        className="flex shrink-0 items-center gap-1.5"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleRead(notification);
          }}
          title={toggleLabel}
          aria-label={toggleLabel}
          className={cn(
            'cursor-pointer rounded-full p-2 transition-colors',
            notification.read
              ? 'text-neutral-gray-medium hover:bg-amber-50 hover:text-amber-600'
              : 'text-brand-navy-900 hover:bg-brand-navy-900/10',
          )}
        >
          {notification.read ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(event) => event.stopPropagation()}
              className="cursor-pointer rounded-full p-2 text-neutral-gray-medium transition hover:bg-neutral-gray-light hover:text-neutral-black"
              aria-label="Notification actions"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
            onClick={(event) => event.stopPropagation()}
          >
            <DropdownMenuItem onSelect={() => onSeeMore(notification)}>
              <Eye className="h-4 w-4 text-brand-red-600" />
              See More
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onToggleRead(notification)}>
              {notification.read ? (
                <MailOpen className="h-4 w-4 text-amber-600" />
              ) : (
                <Mail className="h-4 w-4 text-brand-navy-900" />
              )}
              {toggleLabel}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => onDelete(notification)}
              className="text-brand-red-600 focus:text-brand-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete Notification
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
