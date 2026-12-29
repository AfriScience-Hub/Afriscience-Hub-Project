/**
 * UI-only store for user-submitted reports (e.g. reported message threads).
 *
 * BACKEND INTEGRATION:
 * - POST /feedback with category "Report"
 * - Admin Feedback should fetch these from the same endpoint instead of
 *   reading localStorage.
 */

export interface FeedbackReport {
  id: string;
  title: string;
  type: string;
  category: 'Report';
  message: string;
  createdAt: string;
  status: 'Unread';
  listingName?: string;
  conversationId?: string;
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
}

const REPORTS_STORAGE_KEY = 'afrisciencehub_feedback_reports_v1';
export const FEEDBACK_REPORTS_EVENT = 'afrisciencehub:feedback-reports';

function readAll(): FeedbackReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FeedbackReport[]) : [];
  } catch {
    return [];
  }
}

function writeAll(reports: FeedbackReport[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota / private-browsing failures.
  }
  window.dispatchEvent(new Event(FEEDBACK_REPORTS_EVENT));
}

export function readFeedbackReports(): FeedbackReport[] {
  return readAll();
}

export function addFeedbackReport(
  input: Omit<FeedbackReport, 'id' | 'createdAt' | 'status' | 'category'>,
): FeedbackReport {
  const report: FeedbackReport = {
    ...input,
    id: `RPT-${Date.now().toString(36).toUpperCase()}`,
    category: 'Report',
    status: 'Unread',
    createdAt: new Date().toISOString(),
  };
  writeAll([report, ...readAll()]);
  return report;
}

export function subscribeFeedbackReports(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(FEEDBACK_REPORTS_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(FEEDBACK_REPORTS_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
