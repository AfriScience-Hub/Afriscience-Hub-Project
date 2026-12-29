'use client';

import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Notification } from '../../data';
import NotificationItem from './NotificationItem';

export type NotificationFilter = 'all' | 'read' | 'unread';

interface NotificationListProps {
  notifications: Notification[];
  filter: NotificationFilter;
  unreadCount: number;
  readCount: number;
  onFilterChange: (filter: NotificationFilter) => void;
  onOpen: (notification: Notification) => void;
  onSeeMore: (notification: Notification) => void;
  onToggleRead: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
}

const FILTERS: { value: NotificationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

export default function NotificationList({
  notifications,
  filter,
  unreadCount,
  readCount,
  onFilterChange,
  onOpen,
  onSeeMore,
  onToggleRead,
  onDelete,
}: NotificationListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-gray-light p-5">
        <div>
          <h2 className="text-xl font-bold text-neutral-black">Notifications</h2>
          <p className="mt-0.5 text-sm text-neutral-gray-medium">
            {unreadCount} unread · {readCount} read
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-neutral-bg-light p-1">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onFilterChange(option.value)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                filter === option.value
                  ? 'bg-white text-brand-red-600 shadow-sm'
                  : 'text-neutral-gray-dark hover:text-neutral-black',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-bg-light">
            <Bell className="h-6 w-6 text-neutral-gray-medium" />
          </div>
          <p className="text-sm font-semibold text-neutral-black">No notifications</p>
          <p className="mt-1 text-xs text-neutral-gray-medium">
            {filter === 'unread'
              ? 'You have read all your notifications.'
              : filter === 'read'
                ? 'No read notifications yet.'
                : 'New updates will appear here.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-neutral-gray-light">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onOpen={onOpen}
              onSeeMore={onSeeMore}
              onToggleRead={onToggleRead}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
