'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import { MOCK_NOTIFICATIONS, type Notification } from '../data';
import { relativeTime } from '../my-services/format';
import {
  deleteServiceNotification,
  readServiceNotifications,
  setServiceNotificationRead,
  subscribeServiceNotifications,
  type ServiceNotification,
} from '@/lib/serviceNotifications';
import NotificationList, { type NotificationFilter } from './components/NotificationList';
import NotificationModal from './components/NotificationModal';

const MAX_DASHBOARD_NOTIFICATIONS = 200;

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
    href: '/dashboard/my-services',
  };
}

export default function NotificationsPage() {
  const router = useRouter();
  const [mockNotifications, setMockNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [serviceNotifications, setServiceNotifications] = useState<ServiceNotification[]>([]);
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setServiceNotifications(readServiceNotifications());
    sync();
    return subscribeServiceNotifications(sync);
  }, []);

  const allNotifications = useMemo<Notification[]>(
    () => [...serviceNotifications.map(toDisplayNotification), ...mockNotifications],
    [serviceNotifications, mockNotifications],
  );

  // Keep the newest 200 notifications. Once the threshold is exceeded, the
  // oldest notifications are permanently removed to make room for new ones.
  useEffect(() => {
    const excess = allNotifications.length - MAX_DASHBOARD_NOTIFICATIONS;
    if (excess <= 0) return;

    if (excess <= mockNotifications.length) {
      setMockNotifications((previous) => previous.slice(0, previous.length - excess));
      return;
    }

    const remaining = excess - mockNotifications.length;
    if (mockNotifications.length > 0) setMockNotifications([]);
    serviceNotifications
      .slice(Math.max(0, serviceNotifications.length - remaining))
      .forEach((item) => deleteServiceNotification(item.id));
  }, [allNotifications.length, mockNotifications.length, serviceNotifications]);

  const notifications = useMemo(
    () => allNotifications.slice(0, MAX_DASHBOARD_NOTIFICATIONS),
    [allNotifications],
  );

  const findServiceItem = useCallback(
    (id: number) => serviceNotifications.find((item) => toNumericId(item.id) === id),
    [serviceNotifications],
  );

  const setNotificationRead = useCallback((id: number, read: boolean) => {
    const serviceMatch = findServiceItem(id);
    if (serviceMatch) {
      setServiceNotificationRead(serviceMatch.id, read);
    } else {
      setMockNotifications((previous) => previous.map((item) => (
        item.id === id ? { ...item, read } : item
      )));
    }
    setSelectedId((current) => (current === id ? id : current));
  }, [findServiceItem]);

  const handleToggleRead = (notification: Notification) => {
    const nextRead = !notification.read;
    setNotificationRead(notification.id, nextRead);
    toast.success(nextRead ? 'Notification marked as read.' : 'Notification marked as unread.');
  };

  const handleOpen = (notification: Notification) => {
    setNotificationRead(notification.id, true);
    setSelectedId(notification.id);
  };

  const handleDelete = (notification: Notification) => {
    const serviceMatch = findServiceItem(notification.id);
    if (serviceMatch) {
      deleteServiceNotification(serviceMatch.id);
    } else {
      setMockNotifications((previous) => previous.filter((item) => item.id !== notification.id));
    }
    setSelectedId((current) => (current === notification.id ? null : current));
    toast.success('Notification deleted.');
  };

  const handleGoTo = (href: string) => {
    setSelectedId(null);
    router.push(href);
  };

  const visibleNotifications = notifications.filter((notification) => {
    if (filter === 'read') return notification.read;
    if (filter === 'unread') return !notification.read;
    return true;
  });

  const selectedNotification = selectedId === null
    ? null
    : notifications.find((notification) => notification.id === selectedId) ?? null;

  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const readCount = notifications.length - unreadCount;

  return (
    <div className="space-y-6">
      <NotificationList
        notifications={visibleNotifications}
        filter={filter}
        unreadCount={unreadCount}
        readCount={readCount}
        onFilterChange={setFilter}
        onOpen={handleOpen}
        onSeeMore={handleOpen}
        onToggleRead={handleToggleRead}
        onDelete={handleDelete}
      />

      {selectedNotification && (
        <NotificationModal
          notification={selectedNotification}
          onClose={() => setSelectedId(null)}
          onGoTo={handleGoTo}
        />
      )}
    </div>
  );
}
