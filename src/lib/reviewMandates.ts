/**
 * UI-only store for mandatory service-provider reviews and completion notices.
 *
 * BACKEND INTEGRATION:
 * - Replace the localStorage helpers with API calls.
 * - Completion notice approval should create/return a review mandate.
 * - The Reviews section should fetch pending mandates for the signed-in client.
 * - Completion notices should be emitted by the backend and e-mailed to the client.
 */

export type MandateCategoryId = 'scientist' | 'center';

export interface ReviewMandate {
  id: string;
  listingId: string;
  listingName: string;
  categoryId: MandateCategoryId;
  categoryLabel: string;
  serviceProvider: string;
  jobTitle: string;
  trigger: 'completion-notice' | 'reviews-tab';
  createdAt: string;
  resolvedAt?: string | null;
}

export interface CompletionNoticeReview {
  rating: number;
  comment: string;
  submittedAt: string;
}

export type CompletionNoticeStatus = 'pending' | 'approved' | 'disputed' | 'completed';

export interface CompletionNotice {
  id: string;
  reference: string;
  jobTitle: string;
  listingId: string;
  listingName: string;
  categoryId: MandateCategoryId;
  categoryLabel: string;
  serviceProvider: string;
  completedDate: string;
  /** Job value in USD, shown on the client Completion Notice table. */
  amount?: number;
  status: CompletionNoticeStatus;
  /** ISO timestamp the notice was sent; drives the 48-hour auto-completion window. */
  sentAt?: string;
  disputedDate?: string | null;
  disputeReason?: string | null;
  /** True when the 48-hour window elapsed without a client response. */
  autoCompleted?: boolean;
  review?: CompletionNoticeReview | null;
}

const MANDATES_STORAGE_KEY = 'afrisciencehub_review_mandates_v1';
const NOTICES_STORAGE_KEY = 'afrisciencehub_completion_notices_v1';
export const REVIEW_DATA_EVENT = 'afrisciencehub:review-mandates';
export const NOTICE_AUTO_COMPLETE_MS = 48 * 60 * 60 * 1000;

const SEED_MANDATES: ReviewMandate[] = [
  {
    id: 'mandate-seed-1',
    listingId: 'center-1',
    listingName: 'Pan-African Molecular Diagnostics Centre',
    categoryId: 'center',
    categoryLabel: 'Specialist Centers',
    serviceProvider: 'Pan-African Molecular Diagnostics Centre',
    jobTitle: 'Genomic Sequencing & Bioinformatics Report',
    trigger: 'reviews-tab',
    createdAt: '2026-12-20T10:00:00.000Z',
    resolvedAt: null,
  },
];

// Seeded relative to "now" so the pending notice is inside its 48-hour window.
const SEED_SENT_AT = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString();

const SEED_NOTICES: CompletionNotice[] = [
  {
    id: 'notice-seed-1',
    reference: 'ESC-2026-0101',
    jobTitle: 'Soil Microbiome & Fertility Lab Analysis',
    listingId: 'scientist-1',
    listingName: 'Dr. Chidi Nnamdi — Soil Scientist',
    categoryId: 'scientist',
    categoryLabel: 'Scientists & Technologists',
    serviceProvider: 'Dr. Chidi Nnamdi',
    completedDate: '2026-10-28',
    amount: 450,
    status: 'pending',
    sentAt: SEED_SENT_AT,
    disputedDate: null,
    disputeReason: null,
    review: null,
  },
];

function notify() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(REVIEW_DATA_EVENT));
}

function readList<T>(key: string, seed: T[]): T[] {
  if (typeof window === 'undefined') return seed;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      window.localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : seed;
  } catch {
    return seed;
  }
}

function writeList<T>(key: string, value: T[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can fail in private browsing; the in-memory UI still updates
    // through the hook listeners.
  }
}

// --- Review mandates -------------------------------------------------------

export function readMandates(): ReviewMandate[] {
  return readList<ReviewMandate>(MANDATES_STORAGE_KEY, SEED_MANDATES);
}

export function getPendingMandates(): ReviewMandate[] {
  return readMandates().filter((mandate) => !mandate.resolvedAt);
}

export function addMandate(
  mandate: Omit<ReviewMandate, 'id' | 'createdAt' | 'resolvedAt'>,
): ReviewMandate {
  const next: ReviewMandate = {
    ...mandate,
    id: `mandate-${Date.now()}`,
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  };
  writeList(MANDATES_STORAGE_KEY, [next, ...readMandates()]);
  notify();
  return next;
}

export function resolveMandate(id: string): ReviewMandate[] {
  const next = readMandates().map((mandate) =>
    mandate.id === id ? { ...mandate, resolvedAt: new Date().toISOString() } : mandate,
  );
  writeList(MANDATES_STORAGE_KEY, next);
  notify();
  return next;
}

// --- Completion notices ----------------------------------------------------

export function readCompletionNotices(): CompletionNotice[] {
  return readList<CompletionNotice>(NOTICES_STORAGE_KEY, SEED_NOTICES);
}

function updateNotice(id: string, patch: Partial<CompletionNotice>): CompletionNotice[] {
  const next = readCompletionNotices().map((notice) =>
    notice.id === id ? { ...notice, ...patch } : notice,
  );
  writeList(NOTICES_STORAGE_KEY, next);
  notify();
  return next;
}

/** Sends a fresh pending notice for a job, replacing any prior cycle for it. */
export function sendCompletionNotice(
  input: Omit<
    CompletionNotice,
    'id' | 'status' | 'sentAt' | 'review' | 'disputedDate' | 'disputeReason' | 'autoCompleted'
  >,
): CompletionNotice {
  const notice: CompletionNotice = {
    ...input,
    id: `notice-${Date.now()}`,
    status: 'pending',
    sentAt: new Date().toISOString(),
    disputedDate: null,
    disputeReason: null,
    review: null,
  };
  const next = [
    notice,
    ...readCompletionNotices().filter((item) => item.reference !== input.reference),
  ];
  writeList(NOTICES_STORAGE_KEY, next);
  notify();
  return notice;
}

export function approveCompletionNotice(
  id: string,
  review: { rating: number; comment: string },
): CompletionNotice[] {
  return updateNotice(id, {
    status: 'approved',
    review: {
      rating: review.rating,
      comment: review.comment,
      submittedAt: new Date().toISOString(),
    },
  });
}

export function disputeCompletionNotice(id: string, reason: string): CompletionNotice[] {
  return updateNotice(id, {
    status: 'disputed',
    review: null,
    disputeReason: reason,
    disputedDate: new Date().toISOString().slice(0, 10),
  });
}

export function autoCompleteNotice(id: string): CompletionNotice[] {
  const existing = readCompletionNotices().find((notice) => notice.id === id);
  if (!existing || existing.status !== 'pending') return readCompletionNotices();
  return updateNotice(id, { status: 'completed', autoCompleted: true });
}

export function isNoticeExpired(
  notice: CompletionNotice,
  now: number = Date.now(),
): boolean {
  if (notice.status !== 'pending') return false;
  const sentAt = notice.sentAt ? new Date(notice.sentAt).getTime() : NaN;
  if (Number.isNaN(sentAt)) return false;
  return now - sentAt >= NOTICE_AUTO_COMPLETE_MS;
}

export function noticeAutoCompleteAt(notice: CompletionNotice): number | null {
  const sentAt = notice.sentAt ? new Date(notice.sentAt).getTime() : NaN;
  if (Number.isNaN(sentAt)) return null;
  return sentAt + NOTICE_AUTO_COMPLETE_MS;
}

// --- Subscription ----------------------------------------------------------

export function subscribeReviewData(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(REVIEW_DATA_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(REVIEW_DATA_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
