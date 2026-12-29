'use client';

import { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { MOCK_NOTIFICATIONS, type Notification } from '../data';
import { relativeTime } from '../my-services/format';
import {
  markAllServiceNotificationsRead,
  markServiceNotificationRead,
  readServiceNotifications,
  subscribeServiceNotifications,
  type ServiceNotification,
} from '@/lib/serviceNotifications';
import NotificationList from './components/NotificationList';

function toNumericId(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 1_000_000_000;
  }
  return hash;
}

function toDisplayNotification(item: ServiceNotification): Notification {
  return {
    id: toNumericId(item.id),
    type: 'service',
    title: item.title,
    message: item.message,
    time: relativeTime(item.createdAt),
    read: item.read,
    icon: ClipboardCheck,
  };
}

export default function NotificationsPage() {
  const [mockNotifications, setMockNotifications] = useState(MOCK_NOTIFICATIONS);
  const [serviceNotifications, setServiceNotifications] = useState<ServiceNotification[]>([]);

  useEffect(() => {
    const sync = () => setServiceNotifications(readServiceNotifications());
    sync();
    return subscribeServiceNotifications(sync);
  }, []);

  const notifications = useMemo<Notification[]>(
    () => [...serviceNotifications.map(toDisplayNotification), ...mockNotifications],
    [serviceNotifications, mockNotifications],
  );

  const handleMarkNotificationRead = (id: number) => {
    const serviceMatch = serviceNotifications.find((item) => toNumericId(item.id) === id);
    if (serviceMatch) {
      markServiceNotificationRead(serviceMatch.id);
      return;
    }
    setMockNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllRead = () => {
    markAllServiceNotificationsRead();
    setMockNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <NotificationList
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
      />
    </div>
  );
}
