/**
 * UI-only job store backing the dashboard Services page.
 *
 * Jobs move between In Progress -> Completed (awaiting client notice) -> Disputed
 * (client disputed the completion notice). Marking a disputed job as completed
 * starts a fresh notice cycle and moves it back to Completed.
 *
 * BACKEND INTEGRATION:
 * - GET  /services/jobs (provider jobs with paid invoices)
 * - POST /services/jobs/:id/complete  (creates a completion notice for the client)
 * - POST /completion-notices/:id/approve | /dispute
 */

import {
  autoCompleteNotice,
  approveCompletionNotice,
  disputeCompletionNotice,
  isNoticeExpired,
  noticeAutoCompleteAt,
  readCompletionNotices,
  sendCompletionNotice,
  subscribeReviewData,
  type CompletionNotice,
  type CompletionNoticeReview,
  type MandateCategoryId,
} from './reviewMandates';
import {
  addServiceNotification,
  sendNoticeEmailPrompt,
} from './serviceNotifications';

export type ServiceJobStatus = 'In Progress' | 'Completed' | 'Disputed';
export type ServiceJobFilter = 'in-progress' | 'completed' | 'disputed';

export interface ServiceJob {
  id: string;
  /** Invoice ID; also the completion-notice reference. */
  reference: string;
  jobTitle: string;
  listingId: string;
  listingName: string;
  categoryId: MandateCategoryId;
  categoryLabel: string;
  serviceProvider: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  price: number;
  /** Date the invoice was paid (start of the job). */
  startDate: string;
  deadline: string;
  completedDate: string | null;
  status: ServiceJobStatus;
  disputedDate: string | null;
  disputeReason: string | null;
}

const JOBS_STORAGE_KEY = 'afrisciencehub_service_jobs_v1';
export const SERVICE_JOBS_EVENT = 'afrisciencehub:service-jobs';

const CATEGORY_LABELS: Record<MandateCategoryId, string> = {
  scientist: 'Scientists & Technologists',
  center: 'Specialist Centers',
};

export const SERVICE_CATEGORY_LABELS = CATEGORY_LABELS;

const SEED_JOBS: ServiceJob[] = [
  {
    id: 'sj-1',
    reference: 'ESC-2026-0101',
    jobTitle: 'Soil Microbiome & Fertility Lab Analysis',
    listingId: 'scientist-1',
    listingName: 'Dr. Chidi Nnamdi — Soil Scientist',
    categoryId: 'scientist',
    categoryLabel: CATEGORY_LABELS.scientist,
    serviceProvider: 'Dr. Chidi Nnamdi',
    clientName: 'Amara Farms Cooperative',
    clientEmail: 'procurement@amarafarms.ng',
    clientPhone: '+234 803 555 0112',
    price: 450,
    startDate: '2026-10-12',
    deadline: '2026-10-30',
    completedDate: '2026-10-28',
    status: 'Completed',
    disputedDate: null,
    disputeReason: null,
  },
  {
    id: 'sj-2',
    reference: 'ESC-2026-0102',
    jobTitle: 'Genomic Sequencing & Bioinformatics Report',
    listingId: 'center-1',
    listingName: 'Pan-African Molecular Diagnostics Centre',
    categoryId: 'center',
    categoryLabel: CATEGORY_LABELS.center,
    serviceProvider: 'Pan-African Molecular Diagnostics Centre',
    clientName: 'BioHealth Research Lab',
    clientEmail: 'grants@biohealth.org',
    clientPhone: '+254 712 555 340',
    price: 1200,
    startDate: '2026-10-18',
    deadline: '2026-11-05',
    completedDate: '2026-11-02',
    status: 'Completed',
    disputedDate: null,
    disputeReason: null,
  },
  {
    id: 'sj-3',
    reference: 'ESC-2026-0103',
    jobTitle: 'Solar Micro-Grid Feasibility & Sizing Consultation',
    listingId: 'scientist-3',
    listingName: 'Engr. Kwame Mensah — Renewable Energy',
    categoryId: 'scientist',
    categoryLabel: CATEGORY_LABELS.scientist,
    serviceProvider: 'Engr. Kwame Mensah',
    clientName: 'SunGrid West Africa Ltd',
    clientEmail: 'ops@sungridwa.com',
    clientPhone: '+233 244 555 891',
    price: 800,
    startDate: '2026-10-25',
    deadline: '2026-11-08',
    completedDate: '2026-11-05',
    status: 'Completed',
    disputedDate: null,
    disputeReason: null,
  },
  {
    id: 'sj-4',
    reference: 'ESC-2026-0104',
    jobTitle: 'Industrial Water Filtration Prototype Testing',
    listingId: 'center-2',
    listingName: 'AquaPure Membrane Unit',
    categoryId: 'center',
    categoryLabel: CATEGORY_LABELS.center,
    serviceProvider: 'AquaPure Membrane Unit',
    clientName: 'CleanWater Initiative Kenya',
    clientEmail: 'projects@cleanwater.ke',
    clientPhone: '+254 733 555 208',
    price: 950,
    startDate: '2026-11-01',
    deadline: '2026-11-20',
    completedDate: null,
    status: 'In Progress',
    disputedDate: null,
    disputeReason: null,
  },
  {
    id: 'sj-5',
    reference: 'ESC-2026-0105',
    jobTitle: 'Clinical Trial Protocol Review & Ethics Advisory',
    listingId: 'scientist-4',
    listingName: 'Dr. Wanjiku Muthoni — Clinical Researcher',
    categoryId: 'scientist',
    categoryLabel: CATEGORY_LABELS.scientist,
    serviceProvider: 'Dr. Wanjiku Muthoni',
    clientName: 'AfriMed Pharmaceuticals',
    clientEmail: 'clinical@afrimed.co',
    clientPhone: '+254 701 555 477',
    price: 650,
    startDate: '2026-11-04',
    deadline: '2026-11-25',
    completedDate: null,
    status: 'In Progress',
    disputedDate: null,
    disputeReason: null,
  },
  {
    id: 'sj-6',
    reference: 'ESC-2026-0098',
    jobTitle: 'Biogas Reactor Performance Audit',
    listingId: 'scientist-3',
    listingName: 'Engr. Kwame Mensah — Renewable Energy',
    categoryId: 'scientist',
    categoryLabel: CATEGORY_LABELS.scientist,
    serviceProvider: 'Engr. Kwame Mensah',
    clientName: 'Sahel Green Energy Ltd',
    clientEmail: 'finance@sahelgreen.com',
    clientPhone: '+221 77 555 913',
    price: 780,
    startDate: '2026-09-15',
    deadline: '2026-10-05',
    completedDate: '2026-10-03',
    status: 'Disputed',
    disputedDate: '2026-10-10',
    disputeReason: 'Deliverables did not include the commissioning checklist agreed in the scope.',
  },
  {
    id: 'sj-7',
    reference: 'ESC-2026-0096',
    jobTitle: 'Water Quality Panel Validation',
    listingId: 'center-1',
    listingName: 'Pan-African Molecular Diagnostics Centre',
    categoryId: 'center',
    categoryLabel: CATEGORY_LABELS.center,
    serviceProvider: 'Pan-African Molecular Diagnostics Centre',
    clientName: 'CleanWater Initiative Kenya',
    clientEmail: 'projects@cleanwater.ke',
    clientPhone: '+254 733 555 208',
    price: 1100,
    startDate: '2026-09-01',
    deadline: '2026-09-25',
    completedDate: '2026-09-22',
    status: 'Disputed',
    disputedDate: '2026-09-28',
    disputeReason: 'The validation report covered only two of the four water sources in the brief.',
  },
];

function notify() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SERVICE_JOBS_EVENT));
}

function writeJobs(jobs: ServiceJob[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobs));
  } catch {
    // Ignore storage failures; the UI still re-renders via the event.
  }
  notify();
}

export function readServiceJobs(): ServiceJob[] {
  if (typeof window === 'undefined') return SEED_JOBS;
  try {
    const raw = window.localStorage.getItem(JOBS_STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(SEED_JOBS));
      return SEED_JOBS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ServiceJob[]) : SEED_JOBS;
  } catch {
    return SEED_JOBS;
  }
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function updateJobs(
  updates: { reference: string; patch: Partial<ServiceJob> }[],
  insert?: ServiceJob,
): ServiceJob[] {
  const jobs = readServiceJobs();
  const byReference = new Map(updates.map((item) => [item.reference, item.patch]));
  let next = jobs.map((job) => {
    const patch = byReference.get(job.reference);
    return patch ? { ...job, ...patch } : job;
  });
  if (insert) next = [insert, ...next];
  writeJobs(next);
  return next;
}

/**
 * Marks every pending notice older than 48 hours as auto-completed and marks
 * the corresponding job Completed. Safe to call repeatedly.
 */
export function runAutoCompletion(now: number = Date.now()): boolean {
  const notices = readCompletionNotices();
  const expired = notices.filter((notice) => isNoticeExpired(notice, now));
  if (expired.length === 0) return false;

  const updates: { reference: string; patch: Partial<ServiceJob> }[] = [];
  expired.forEach((notice) => {
    autoCompleteNotice(notice.id);
    updates.push({
      reference: notice.reference,
      patch: { status: 'Completed', disputedDate: null, disputeReason: null },
    });
    addServiceNotification({
      type: 'completion-auto',
      title: 'Notice auto-completed',
      message: `No client response was received for "${notice.jobTitle}" (${notice.reference}) within 48 hours, so the job has been marked as Completed.`,
    });
  });
  updateJobs(updates);
  return true;
}

export interface CompletionCycleResult {
  job: ServiceJob;
  notice: CompletionNotice;
}

/**
 * Provider confirms completion. The job becomes Completed (clearing any prior
 * dispute) and a fresh Completion Notice is sent to the client.
 */
export function markJobCompleted(jobId: string): CompletionCycleResult | null {
  const job = readServiceJobs().find((item) => item.id === jobId);
  if (!job) return null;

  const completedDate = todayIso();
  const notice = sendCompletionNotice({
    reference: job.reference,
    jobTitle: job.jobTitle,
    listingId: job.listingId,
    listingName: job.listingName,
    categoryId: job.categoryId,
    categoryLabel: job.categoryLabel,
    serviceProvider: job.serviceProvider,
    completedDate,
    amount: job.price,
  });

  const updated: ServiceJob = {
    ...job,
    status: 'Completed',
    completedDate,
    disputedDate: null,
    disputeReason: null,
  };
  updateJobs([{ reference: job.reference, patch: updated }]);

  addServiceNotification({
    type: 'completion-notice',
    title: `Completion Notice sent for "${job.jobTitle}"`,
    message: `${job.serviceProvider} marked "${job.jobTitle}" (${job.reference}) as completed. ${job.clientName} has been prompted by e-mail and in-platform notification to approve or dispute it within 48 hours.`,
  });
  sendNoticeEmailPrompt({
    to: job.clientEmail,
    clientName: job.clientName,
    serviceProvider: job.serviceProvider,
    jobTitle: job.jobTitle,
    reference: job.reference,
    amount: job.price,
    deadlineIso: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
  });

  return { job: updated, notice };
}

/** Client approves a completion notice together with their mandatory review. */
export function approveNoticeWithReview(
  noticeId: string,
  review: { rating: number; comment: string },
): CompletionNotice[] {
  const notices = approveCompletionNotice(noticeId, review);
  const notice = notices.find((item) => item.id === noticeId);
  if (notice) {
    updateJobs([{ reference: notice.reference, patch: { status: 'Completed', disputedDate: null, disputeReason: null } }]);
  }
  return notices;
}

/** Client disputes a completion notice with a reason. */
export function disputeNoticeWithReason(noticeId: string, reason: string): CompletionNotice[] {
  const notices = disputeCompletionNotice(noticeId, reason);
  const notice = notices.find((item) => item.id === noticeId);
  if (notice) {
    updateJobs([
      {
        reference: notice.reference,
        patch: {
          status: 'Disputed',
          disputedDate: notice.disputedDate || todayIso(),
          disputeReason: reason,
        },
      },
    ]);
  }
  return notices;
}

export function subscribeServiceJobs(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const unsubscribeReview = subscribeReviewData(listener);
  window.addEventListener(SERVICE_JOBS_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    unsubscribeReview();
    window.removeEventListener(SERVICE_JOBS_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function noticeDeadline(notice: CompletionNotice): string | null {
  const at = noticeAutoCompleteAt(notice);
  return at ? new Date(at).toISOString() : null;
}
