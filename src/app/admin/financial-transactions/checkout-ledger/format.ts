import type { CheckoutLedgerEntry, PayoutSlot } from '@/lib/checkoutLedger';

export function formatCheckoutDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatCheckoutTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Formats a local `YYYY-MM-DD` key as e.g. "Monday, December 29, 2026". */
export function formatDateKeyLong(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) return key;
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Moves a local `YYYY-MM-DD` key by a number of days. */
export function shiftDateKey(key: string, delta: number): string {
  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) return key;
  const date = new Date(year, month - 1, day + delta);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function payoutAccountLabel(entry: CheckoutLedgerEntry): string {
  if (entry.method === 'ASH Wallet') return 'ASH Wallet';
  if (entry.bankName && entry.accountNumber) return `${entry.bankName} • ${entry.accountNumber}`;
  return entry.bankName || 'Bank account on file';
}

export function payoutAccountHolder(entry: CheckoutLedgerEntry): string {
  return entry.accountName || entry.providerName;
}

function escapeCsv(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const SLOT_LABEL: Record<PayoutSlot, string> = {
  '10am': '10:00 AM Payout',
  '2pm': '2:00 PM Payout',
};

/** Builds and downloads a CSV document for the selected payout batch. */
export function downloadCheckoutLedgerCsv(entries: CheckoutLedgerEntry[], slot: PayoutSlot): void {
  const headers = [
    'Checkout ID',
    'Requested At',
    'Payout Batch',
    'Service Provider',
    'Provider Email',
    'Category',
    'Payout Method',
    'Bank Name',
    'Account Name',
    'Account Number',
    'Jobs',
    'Amount (USD)',
    'Status',
    'Paid At',
  ];

  const rows = entries.map((entry) => [
    entry.id,
    `${formatCheckoutDate(entry.requestedAt)} ${formatCheckoutTime(entry.requestedAt)}`,
    SLOT_LABEL[slot],
    entry.providerName,
    entry.providerEmail,
    entry.category,
    entry.method,
    entry.bankName || '',
    entry.accountName,
    entry.accountNumber || '',
    entry.jobIds.length,
    entry.amount.toFixed(2),
    entry.status,
    entry.paidAt ? `${formatCheckoutDate(entry.paidAt)} ${formatCheckoutTime(entry.paidAt)}` : '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsv(cell)).join(','))
    .join('\r\n');

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `checkout-ledger-${slot}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
