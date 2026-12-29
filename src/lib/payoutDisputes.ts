export interface DisputeRecord {
  id: string;
  submittedAt: string;
  invoiceTitle: string;
  invoiceNo: string;
  serviceProvider: string;
  client: string;
  startDate: string;
  deadlineDate: string;
  completionDate: string;
  /** Date the client disputed the completion notice (Services jobs). */
  disputedDate?: string;
  jobPrice: number;
  reason: string;
  status: 'Pending Review' | 'Reviewed';
}

export const DISPUTES_STORAGE_KEY = 'afrisciencehub_payout_disputes';

export function readDisputes(): DisputeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISPUTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DisputeRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveDispute(dispute: DisputeRecord): DisputeRecord[] {
  const next = [dispute, ...readDisputes()];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DISPUTES_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function updateDisputeStatus(id: string, status: DisputeRecord['status']): DisputeRecord[] {
  const next = readDisputes().map((item) => (item.id === id ? { ...item, status } : item));
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DISPUTES_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
