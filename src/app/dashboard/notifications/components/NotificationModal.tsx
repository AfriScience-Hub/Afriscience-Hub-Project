'use client';

import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Notification } from '../../data';

interface NotificationModalProps {
  notification: Notification;
  onClose: () => void;
  onGoTo: (href: string) => void;
}

export default function NotificationModal({
  notification,
  onClose,
  onGoTo,
}: NotificationModalProps) {
  const Icon = notification.icon;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-modal-title"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-gray-light px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-brand-red-600">Notification</p>
              <h3 id="notification-modal-title" className="mt-0.5 text-base font-bold text-neutral-black">
                {notification.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-neutral-gray-medium transition hover:text-neutral-black"
            aria-label="Close notification"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <span className={cn(
            'inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
            notification.read
              ? 'bg-neutral-bg-light text-neutral-gray-dark'
              : 'bg-brand-navy-900/10 text-brand-navy-900',
          )}>
            {notification.read ? 'Read' : 'Unread'}
          </span>
          <p className="text-sm leading-relaxed text-neutral-gray-dark">{notification.message}</p>
          <p className="text-xs text-neutral-gray-medium">{notification.time}</p>
        </div>

        <div className="flex flex-col gap-2 border-t border-neutral-gray-light bg-neutral-bg-light/50 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition hover:bg-neutral-bg-light"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onGoTo(notification.href)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-red-700"
          >
            Go to
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
