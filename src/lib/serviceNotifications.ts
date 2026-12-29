/**
 * Persistent in-platform notifications and e-mail prompt log for Services.
 *
 * BACKEND INTEGRATION:
 * - POST /notifications creates the in-platform entry.
 * - The notification service (or a transactional e-mail provider) sends the e-mail;
 *   the log below is a UI-only stand-in for that delivery.
 */

export type ServiceNotificationType =
  | 'completion-notice'
  | 'completion-auto'
  | 'notice-approved'
  | 'notice-disputed';

export interface ServiceNotification {
  id: string;
  type: ServiceNotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface NoticeEmailPrompt {
  id: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
}

const NOTIFICATIONS_STORAGE_KEY = 'afrisciencehub_service_notifications_v1';
const EMAILS_STORAGE_KEY = 'afrisciencehub_completion_notice_emails_v1';
export const SERVICE_NOTIFICATIONS_EVENT = 'afrisciencehub:service-notifications';
export const MAX_SERVICE_NOTIFICATIONS = 200;

function emitNotificationsChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SERVICE_NOTIFICATIONS_EVENT));
  }
}

function readStore<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStore<T>(key: string, value: T[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-browsing failures.
  }
}

export function readServiceNotifications(): ServiceNotification[] {
  return readStore<ServiceNotification>(NOTIFICATIONS_STORAGE_KEY);
}

export function addServiceNotification(
  input: Pick<ServiceNotification, 'type' | 'title' | 'message'>,
): ServiceNotification {
  const notification: ServiceNotification = {
    ...input,
    id: `svc-notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  writeStore(
    NOTIFICATIONS_STORAGE_KEY,
    [notification, ...readServiceNotifications()].slice(0, MAX_SERVICE_NOTIFICATIONS),
  );
  emitNotificationsChange();
  return notification;
}

export function setServiceNotificationRead(id: string, read: boolean): ServiceNotification[] {
  const next = readServiceNotifications().map((item) =>
    item.id === id ? { ...item, read } : item,
  );
  writeStore(NOTIFICATIONS_STORAGE_KEY, next);
  emitNotificationsChange();
  return next;
}

export function markServiceNotificationRead(id: string): ServiceNotification[] {
  return setServiceNotificationRead(id, true);
}

export function deleteServiceNotification(id: string): ServiceNotification[] {
  const next = readServiceNotifications().filter((item) => item.id !== id);
  writeStore(NOTIFICATIONS_STORAGE_KEY, next);
  emitNotificationsChange();
  return next;
}

export function markAllServiceNotificationsRead(): ServiceNotification[] {
  const next = readServiceNotifications().map((item) => ({ ...item, read: true }));
  writeStore(NOTIFICATIONS_STORAGE_KEY, next);
  emitNotificationsChange();
  return next;
}

export function subscribeServiceNotifications(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(SERVICE_NOTIFICATIONS_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(SERVICE_NOTIFICATIONS_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function readNoticeEmails(): NoticeEmailPrompt[] {
  return readStore<NoticeEmailPrompt>(EMAILS_STORAGE_KEY);
}

/**
 * Prompts the client about a completion notice by e-mail. The delivery is
 * simulated locally: the prompt is logged and can be inspected by QA.
 */
export function sendNoticeEmailPrompt(input: {
  to: string;
  clientName: string;
  serviceProvider: string;
  jobTitle: string;
  reference: string;
  amount: number;
  deadlineIso: string;
}): NoticeEmailPrompt {
  const prompt: NoticeEmailPrompt = {
    id: `email-${Date.now()}`,
    to: input.to,
    subject: `Action needed: Completion Notice for "${input.jobTitle}" (${input.reference})`,
    body:
      `Hello ${input.clientName},\n\n` +
      `${input.serviceProvider} has marked "${input.jobTitle}" (${input.reference}) as completed and sent you a completion notice for $${input.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.\n\n` +
      `Please sign in to your AfriScience Hub dashboard and approve or dispute this notice before ${new Date(input.deadlineIso).toLocaleString('en-US')}. ` +
      `If no action is taken within 48 hours, the job will be marked as Completed automatically.`,
    sentAt: new Date().toISOString(),
  };
  writeStore(EMAILS_STORAGE_KEY, [prompt, ...readNoticeEmails()]);
  // BACKEND: replace with the transactional e-mail call.
  console.info('[services][email-prompt]', prompt.to, prompt.subject);
  return prompt;
}
