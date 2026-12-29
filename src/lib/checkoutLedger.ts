/**
 * UI-only store for checkout requests submitted from the user payout section.
 * Requests are grouped into two payout batches: 10:00 AM (before noon) and
 * 2:00 PM (from noon onwards).
 *
 * BACKEND INTEGRATION:
 * - POST /payouts/checkouts creates a ledger entry.
 * - GET /admin/payouts/checkouts?slot=10am|2pm returns the batch for admins.
 */

export type PayoutSlot = '10am' | '2pm';
/** `Paid` is set by an admin from the Checkout Ledger (Mark as Paid). */
export type CheckoutLedgerStatus = 'Pending' | 'Processing' | 'Paid' | 'Failed';

export interface CheckoutLedgerEntry {
  id: string;
  /** ISO timestamp the provider submitted the checkout request. */
  requestedAt: string;
  slot: PayoutSlot;
  providerName: string;
  providerEmail: string;
  category: string;
  method: string;
  bankName: string | null;
  accountName: string;
  accountNumber: string | null;
  amount: number;
  jobIds: string[];
  jobTitle: string;
  status: CheckoutLedgerStatus;
  /** ISO timestamp when an admin marked the request as paid. */
  paidAt?: string;
}

export const PAYOUT_SLOTS: { id: PayoutSlot; label: string; time: string; cutoff: string }[] = [
  {
    id: '10am',
    label: '10:00 AM Payout',
    time: '10:00 AM',
    cutoff: 'Requests submitted before 12:00 PM',
  },
  {
    id: '2pm',
    label: '2:00 PM Payout',
    time: '2:00 PM',
    cutoff: 'Requests submitted from 12:00 PM',
  },
];

export const CHECKOUT_LEDGER_STORAGE_KEY = 'afrisciencehub_checkout_ledger_v1';
export const CHECKOUT_LEDGER_EVENT = 'afrisciencehub:checkout-ledger';

const SEED_CHECKOUTS: CheckoutLedgerEntry[] = [
  {
    id: 'CHK-2026-0062',
    requestedAt: '2026-12-29T08:45:00.000Z',
    slot: '10am',
    providerName: 'Dr. Chidi Nnamdi',
    providerEmail: 'chidi.nnamdi@soilhub.ng',
    category: 'Scientists & Technologists',
    method: 'Bank Transfer',
    bankName: 'Zenith Bank',
    accountName: 'Chidi Nnamdi',
    accountNumber: '0123456789',
    amount: 701.25,
    jobIds: ['pj-8'],
    jobTitle: 'Agro-Waste Briquette Production Feasibility Study',
    status: 'Pending',
  },
  {
    id: 'CHK-2026-0061',
    requestedAt: '2026-12-29T07:20:00.000Z',
    slot: '10am',
    providerName: 'Engr. Kwame Mensah',
    providerEmail: 'kwame.mensah@renewables.gh',
    category: 'Scientists & Technologists',
    method: 'ASH Wallet',
    bankName: null,
    accountName: 'Kwame Mensah',
    accountNumber: null,
    amount: 374,
    jobIds: ['pj-9'],
    jobTitle: 'Mobile Soil Testing Kit Usability Trial',
    status: 'Pending',
  },
  {
    id: 'CHK-2026-0060',
    requestedAt: '2026-12-28T09:10:00.000Z',
    slot: '10am',
    providerName: 'Pan-African Molecular Diagnostics Centre',
    providerEmail: 'billing@pamdc.org',
    category: 'Specialist Centers',
    method: 'Bank Transfer',
    bankName: 'Stanbic IBTC',
    accountName: 'PAMDC Ltd',
    accountNumber: '2233445566',
    amount: 1140,
    jobIds: ['pj-2', 'pj-7'],
    jobTitle: 'Genomic Sequencing & Bioinformatics Report',
    status: 'Paid',
  },
  {
    id: 'CHK-2026-0058',
    requestedAt: '2026-12-27T06:30:00.000Z',
    slot: '10am',
    providerName: 'Dr. Wanjiku Muthoni',
    providerEmail: 'wanjiku.muthoni@afrimed.co',
    category: 'Scientists & Technologists',
    method: 'Bank Transfer',
    bankName: 'Equity Bank Kenya',
    accountName: 'Wanjiku Muthoni',
    accountNumber: '0987654321',
    amount: 498,
    jobIds: ['pj-5'],
    jobTitle: 'Clinical Trial Protocol Review & Ethics Advisory',
    status: 'Paid',
  },
  {
    id: 'CHK-2026-0056',
    requestedAt: '2026-12-24T11:05:00.000Z',
    slot: '10am',
    providerName: 'AquaPure Membrane Unit',
    providerEmail: 'billing@aquapure.co.ke',
    category: 'Specialist Centers',
    method: 'Bank Transfer',
    bankName: 'KCB Bank',
    accountName: 'AquaPure Ltd',
    accountNumber: '3344556677',
    amount: 467.5,
    jobIds: ['pj-4'],
    jobTitle: 'Industrial Water Filtration Prototype Testing',
    status: 'Failed',
  },
  {
    id: 'CHK-2026-0054',
    requestedAt: '2026-12-23T10:20:00.000Z',
    slot: '10am',
    providerName: 'GeoAssay Analytical Lab',
    providerEmail: 'finance@geoassay.co.za',
    category: 'Specialist Centers',
    method: 'Bank Transfer',
    bankName: 'FNB South Africa',
    accountName: 'GeoAssay Pty Ltd',
    accountNumber: '8899001122',
    amount: 873,
    jobIds: ['pj-15'],
    jobTitle: 'Mine Tailings Heavy Metal Assay',
    status: 'Paid',
  },

  // 2:00 PM batch
  {
    id: 'CHK-2026-0063',
    requestedAt: '2026-12-29T13:15:00.000Z',
    slot: '2pm',
    providerName: 'Dr. Fatou Diallo',
    providerEmail: 'fatou.diallo@bioenergy.sn',
    category: 'Scientists & Technologists',
    method: 'ASH Wallet',
    bankName: null,
    accountName: 'Fatou Diallo',
    accountNumber: null,
    amount: 712.5,
    jobIds: ['pj-10'],
    jobTitle: 'Bioenergy Crop Yield Assessment',
    status: 'Pending',
  },
  {
    id: 'CHK-2026-0064',
    requestedAt: '2026-12-29T14:40:00.000Z',
    slot: '2pm',
    providerName: 'Lagos Science Academy',
    providerEmail: 'accounts@lagosscience.edu.ng',
    category: 'Educational Institutes',
    method: 'Bank Transfer',
    bankName: 'GTBank',
    accountName: 'Lagos Science Academy',
    accountNumber: '4455667788',
    amount: 570,
    jobIds: ['pj-6'],
    jobTitle: 'STEM Curriculum & Laboratory Setup Workshop',
    status: 'Pending',
  },
  {
    id: 'CHK-2026-0059',
    requestedAt: '2026-12-28T15:25:00.000Z',
    slot: '2pm',
    providerName: 'Dr. Amina Bello',
    providerEmail: 'amina.bello@medlab.ng',
    category: 'Specialist Centers',
    method: 'Bank Transfer',
    bankName: 'Access Bank',
    accountName: 'Amina Bello',
    accountNumber: '5566778899',
    amount: 945,
    jobIds: ['pj-11'],
    jobTitle: 'Malaria Rapid Test Quality Audit',
    status: 'Paid',
  },
  {
    id: 'CHK-2026-0055',
    requestedAt: '2026-12-26T13:50:00.000Z',
    slot: '2pm',
    providerName: 'EcoPack Bio-Materials Lab',
    providerEmail: 'rd@greenpack.com',
    category: 'Specialist Centers',
    method: 'ASH Wallet',
    bankName: null,
    accountName: 'EcoPack Lab',
    accountNumber: null,
    amount: 475,
    jobIds: ['pj-7'],
    jobTitle: 'Cassava Bio-Polymer Material Stress Testing',
    status: 'Paid',
  },
  {
    id: 'CHK-2026-0053',
    requestedAt: '2026-12-23T16:05:00.000Z',
    slot: '2pm',
    providerName: 'Dr. Chidi Nnamdi',
    providerEmail: 'chidi.nnamdi@soilhub.ng',
    category: 'Scientists & Technologists',
    method: 'Bank Transfer',
    bankName: 'Zenith Bank',
    accountName: 'Chidi Nnamdi',
    accountNumber: '0123456789',
    amount: 693.5,
    jobIds: ['pj-12'],
    jobTitle: 'Irrigation Water Salinity Mapping',
    status: 'Paid',
  },
  {
    id: 'CHK-2026-0052',
    requestedAt: '2026-12-22T12:35:00.000Z',
    slot: '2pm',
    providerName: 'Dr. Kojo Mensah',
    providerEmail: 'kojo@solarworks.gh',
    category: 'Scientists & Technologists',
    method: 'Bank Transfer',
    bankName: 'Ecobank',
    accountName: 'Kojo Mensah',
    accountNumber: '6677889900',
    amount: 356,
    jobIds: ['pj-13'],
    jobTitle: 'Solar Dryer Efficiency Assessment',
    status: 'Failed',
  },
  {
    id: 'CHK-2026-0050',
    requestedAt: '2026-12-20T14:10:00.000Z',
    slot: '2pm',
    providerName: 'Nairobi Innovation Hub',
    providerEmail: 'finance@nairobihub.ke',
    category: 'Educational Institutes',
    method: 'Bank Transfer',
    bankName: 'Equity Bank Kenya',
    accountName: 'Nairobi Innovation Hub',
    accountNumber: '7788990011',
    amount: 540,
    jobIds: ['pj-14'],
    jobTitle: 'Prototype Fabrication Mentorship',
    status: 'Paid',
  },
];

function notify() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CHECKOUT_LEDGER_EVENT));
}

/** Migrates the older `Successful` status stored in localStorage to `Paid`. */
function normalizeEntries(entries: CheckoutLedgerEntry[]): CheckoutLedgerEntry[] {
  let changed = false;
  const normalized = entries.map((entry) => {
    if ((entry.status as string) === 'Successful') {
      changed = true;
      return { ...entry, status: 'Paid' as CheckoutLedgerStatus };
    }
    return entry;
  });
  return changed ? normalized : entries;
}

export function readCheckoutLedger(): CheckoutLedgerEntry[] {
  if (typeof window === 'undefined') return SEED_CHECKOUTS;
  try {
    const raw = window.localStorage.getItem(CHECKOUT_LEDGER_STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(CHECKOUT_LEDGER_STORAGE_KEY, JSON.stringify(SEED_CHECKOUTS));
      return SEED_CHECKOUTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_CHECKOUTS;
    const normalized = normalizeEntries(parsed as CheckoutLedgerEntry[]);
    if (normalized !== parsed) {
      try {
        window.localStorage.setItem(CHECKOUT_LEDGER_STORAGE_KEY, JSON.stringify(normalized));
      } catch {
        // Ignore storage failures; the normalized list is still returned.
      }
    }
    return normalized;
  } catch {
    return SEED_CHECKOUTS;
  }
}

/** Local calendar day key (YYYY-MM-DD) used by the Checkout Ledger date picker. */
export function localDateKey(value: Date | string = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Requests submitted before noon go to the 10:00 AM batch, otherwise 2:00 PM. */
export function payoutSlotFor(value: Date | string = new Date()): PayoutSlot {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.getHours() < 12 ? '10am' : '2pm';
}

export function saveCheckoutRequest(
  input: Omit<CheckoutLedgerEntry, 'slot' | 'requestedAt'> & {
    requestedAt?: string;
    slot?: PayoutSlot;
  },
): CheckoutLedgerEntry {
  const requestedAt = input.requestedAt || new Date().toISOString();
  const entry: CheckoutLedgerEntry = {
    ...input,
    requestedAt,
    slot: input.slot || payoutSlotFor(requestedAt),
  };
  const next = [entry, ...readCheckoutLedger().filter((item) => item.id !== entry.id)];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CHECKOUT_LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures; callers can still toast success.
    }
    notify();
  }
  return entry;
}

/**
 * Marks one or more checkout requests as paid (admin action).
 * Already-paid entries are left untouched. Returns all newly updated entries.
 */
export function markCheckoutRequestsPaid(ids: string[]): CheckoutLedgerEntry[] {
  const target = new Set(ids);
  const paidAt = new Date().toISOString();
  const updated: CheckoutLedgerEntry[] = [];
  const next = readCheckoutLedger().map((entry) => {
    if (!target.has(entry.id) || entry.status === 'Paid') return entry;
    const paid: CheckoutLedgerEntry = { ...entry, status: 'Paid', paidAt };
    updated.push(paid);
    return paid;
  });
  if (updated.length > 0 && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CHECKOUT_LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures; callers can still toast success.
    }
    notify();
  }
  return updated;
}

export function subscribeCheckoutLedger(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(CHECKOUT_LEDGER_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(CHECKOUT_LEDGER_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
