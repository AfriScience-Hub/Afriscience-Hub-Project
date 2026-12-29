import { DONATIONS } from '../categories/donations/data';

export type TransactionType =
  | 'Listing Payment'
  | 'Service Payment'
  | 'Donation'
  | 'Advertisement'
  | 'Sponsorship'
  | 'Payout';

export type TransactionStatus = 'Completed' | 'Pending' | 'Failed' | 'Refunded';

export type TransactionArea =
  | 'Afro-Innovations'
  | 'Scientists & Technologists'
  | 'Specialist Centers'
  | 'Educational Institutes'
  | 'Donations'
  | 'Homepage Adverts'
  | 'Sponsorships'
  | 'Payouts';

export type FinanceCurrency = 'USD' | 'NGN' | 'GHS' | 'GBP';

export interface PlatformTransaction {
  id: string;
  type: TransactionType;
  area: TransactionArea;
  description: string;
  counterparty: string;
  email: string;
  amount: number;
  currency: FinanceCurrency;
  /** USD equivalent used for totals and stat cards. */
  usd: number;
  date: string;
  status: TransactionStatus;
  method: string;
  direction: 'inflow' | 'outflow';
}

export const TRANSACTION_TYPES: TransactionType[] = [
  'Listing Payment',
  'Service Payment',
  'Donation',
  'Advertisement',
  'Sponsorship',
  'Payout',
];

export const TRANSACTION_AREAS: TransactionArea[] = [
  'Afro-Innovations',
  'Scientists & Technologists',
  'Specialist Centers',
  'Educational Institutes',
  'Donations',
  'Homepage Adverts',
  'Sponsorships',
  'Payouts',
];

export const TRANSACTION_STATUSES: TransactionStatus[] = [
  'Completed',
  'Pending',
  'Failed',
  'Refunded',
];

export const FINANCE_CURRENCIES: FinanceCurrency[] = ['USD', 'NGN', 'GHS', 'GBP'];

const CURRENCY_SYMBOL: Record<FinanceCurrency, string> = {
  USD: '$',
  NGN: '₦',
  GHS: 'GH₵',
  GBP: '£',
};

export function formatMoney(amount: number, currency: FinanceCurrency): string {
  const decimals = currency === 'USD' ? 2 : 0;
  return `${CURRENCY_SYMBOL[currency]}${amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatTransactionDate(value: string): string {
  const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const TYPE_PREFIX: Record<TransactionType, string> = {
  'Listing Payment': 'LST',
  'Service Payment': 'SVC',
  Donation: 'DON',
  Advertisement: 'ADV',
  Sponsorship: 'SPN',
  Payout: 'PAY',
};

type TxSeed = [
  type: TransactionType,
  area: TransactionArea,
  description: string,
  counterparty: string,
  email: string,
  amount: number,
  currency: FinanceCurrency,
  usd: number,
  date: string,
  status: TransactionStatus,
  method: string,
  direction?: 'inflow' | 'outflow',
];

const SEEDS: TxSeed[] = [
  // Listing payments
  ['Listing Payment', 'Afro-Innovations', 'EcoBrick Pro Plan — Annual Listing Subscription', 'Kwame Asante', 'kwame.asante@ecobrick.africa', 120, 'USD', 120, '2026-12-26', 'Completed', 'Card Payment'],
  ['Listing Payment', 'Afro-Innovations', 'AquaPure Membrane Pro Plan — Annual Listing Subscription', 'CleanWater Initiative Kenya', 'projects@cleanwater.ke', 120, 'USD', 120, '2026-12-14', 'Completed', 'Bank Transfer'],
  ['Listing Payment', 'Scientists & Technologists', 'Dr. Chidi Nnamdi — Pro Plan Listing', 'Dr. Chidi Nnamdi', 'chidi.nnamdi@soilhub.ng', 48000, 'NGN', 32, '2026-12-10', 'Completed', 'Card Payment'],
  ['Listing Payment', 'Specialist Centers', 'Pan-African Molecular Diagnostics Centre — Pro Plan', 'Pan-African Molecular Diagnostics Centre', 'billing@pamdc.org', 150, 'USD', 150, '2026-12-08', 'Completed', 'Bank Transfer'],
  ['Listing Payment', 'Educational Institutes', 'Lagos Science Academy — Featured Listing', 'Lagos Science Academy', 'accounts@lagosscience.edu.ng', 200, 'USD', 200, '2026-11-28', 'Completed', 'Bank Transfer'],
  ['Listing Payment', 'Afro-Innovations', 'Solar Irrigation Kit — Pro Plan Upgrade', 'Amara Okafor', 'amara.okafor@sunriseagri.ng', 120, 'USD', 120, '2026-12-27', 'Pending', 'Card Payment'],
  ['Listing Payment', 'Scientists & Technologists', 'Dr. Wanjiku Muthoni — Pro Plan Listing', 'Dr. Wanjiku Muthoni', 'wanjiku.muthoni@afrimed.co', 60, 'USD', 60, '2026-12-02', 'Failed', 'Card Payment'],
  ['Listing Payment', 'Specialist Centers', 'GeoAssay Analytical Lab — Pro Plan Listing', 'GeoAssay Analytical Lab', 'finance@geoassay.co.za', 90000, 'NGN', 60, '2026-11-19', 'Completed', 'Bank Transfer'],

  // Service payments (escrow inflows)
  ['Service Payment', 'Scientists & Technologists', 'Solar Micro-Grid Feasibility & Sizing Consultation', 'SunGrid West Africa Ltd', 'ops@sungridwa.com', 800, 'USD', 800, '2026-12-20', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Scientists & Technologists', 'Soil Microbiome & Fertility Lab Analysis', 'Amara Farms Cooperative', 'procurement@amarafarms.ng', 450, 'USD', 450, '2026-12-18', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Specialist Centers', 'Genomic Sequencing & Bioinformatics Report', 'BioHealth Research Lab', 'grants@biohealth.org', 1200, 'USD', 1200, '2026-12-15', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Specialist Centers', 'Industrial Water Filtration Prototype Testing', 'CleanWater Initiative Kenya', 'projects@cleanwater.ke', 950, 'USD', 950, '2026-12-22', 'Pending', 'ASH Escrow'],
  ['Service Payment', 'Scientists & Technologists', 'Biogas Reactor Performance Audit', 'Sahel Green Energy Ltd', 'finance@sahelgreen.com', 780, 'USD', 780, '2026-11-30', 'Refunded', 'ASH Escrow'],
  ['Service Payment', 'Specialist Centers', 'Water Quality Panel Validation', 'CleanWater Initiative Kenya', 'projects@cleanwater.ke', 1100, 'USD', 1100, '2026-11-12', 'Failed', 'ASH Escrow'],
  ['Service Payment', 'Scientists & Technologists', 'Clinical Trial Protocol Review & Ethics Advisory', 'AfriMed Pharmaceuticals', 'clinical@afrimed.co', 650, 'USD', 650, '2026-12-05', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Scientists & Technologists', 'Agro-Waste Briquette Production Feasibility Study', 'Sahel Green Energy Ltd', 'finance@sahelgreen.com', 750, 'USD', 750, '2026-11-20', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Scientists & Technologists', 'Mobile Soil Testing Kit Usability Trial', 'Amara Farms Cooperative', 'procurement@amarafarms.ng', 400, 'USD', 400, '2026-11-10', 'Completed', 'ASH Escrow'],
  ['Service Payment', 'Specialist Centers', 'Heavy Metals Soil Panel — Batch 12', 'GreenPack Industries', 'rd@greenpack.com', 500, 'USD', 500, '2026-10-28', 'Completed', 'ASH Escrow'],

  // Advertisements
  ['Advertisement', 'Homepage Adverts', 'GreenTech Solutions — Hero Banner (30 days)', 'GreenTech Solutions', 'marketing@greentech.africa', 350, 'USD', 350, '2026-12-23', 'Completed', 'Card Payment'],
  ['Advertisement', 'Homepage Adverts', 'AfriMed Pharmaceuticals — Sidebar Ad (14 days)', 'AfriMed Pharmaceuticals', 'clinical@afrimed.co', 180, 'USD', 180, '2026-12-16', 'Completed', 'Card Payment'],
  ['Advertisement', 'Homepage Adverts', 'SunGrid West Africa — Featured Banner (30 days)', 'SunGrid West Africa Ltd', 'ops@sungridwa.com', 350, 'USD', 350, '2026-12-28', 'Pending', 'Bank Transfer'],
  ['Advertisement', 'Homepage Adverts', 'EcoPack Bio-Materials — Homepage Slot', 'GreenPack Industries', 'rd@greenpack.com', 220, 'USD', 220, '2026-11-18', 'Completed', 'Card Payment'],
  ['Advertisement', 'Homepage Adverts', 'AgroTech Expo 2027 — Event Ad', 'AgroTech Expo', 'partners@agrotechexpo.org', 500, 'USD', 500, '2026-12-01', 'Refunded', 'Card Payment'],

  // Sponsorships
  ['Sponsorship', 'Sponsorships', 'Sponsor a Research Program — Bronze Package', 'TechCorp Africa', 'csr@techcorp.africa', 2500, 'USD', 2500, '2026-12-12', 'Completed', 'Bank Transfer'],
  ['Sponsorship', 'Sponsorships', 'Awards Gala 2026 — Gold Sponsor', 'Zenith Bank', 'partnerships@zenithbank.com', 5000, 'USD', 5000, '2026-12-06', 'Completed', 'Bank Transfer'],
  ['Sponsorship', 'Sponsorships', 'Innovation Challenge — Silver Sponsor', 'MTN Foundation', 'foundation@mtn.com', 3000, 'USD', 3000, '2026-12-24', 'Pending', 'Bank Transfer'],
  ['Sponsorship', 'Sponsorships', 'Educational Scholarship Fund — Partner', 'Nestlé Africa', 'sharedvalue@nestle.com', 4000, 'USD', 4000, '2026-11-22', 'Completed', 'Bank Transfer'],
  ['Sponsorship', 'Sponsorships', 'Community Lab Drive — Sponsor', 'Sasakawa Africa', 'programs@sasakawa.africa', 1500, 'USD', 1500, '2026-11-15', 'Failed', 'Card Payment'],

  // Payouts (outflow)
  ['Payout', 'Payouts', 'Payout to Dr. Chidi Nnamdi — Soil Microbiome Analysis', 'Dr. Chidi Nnamdi', 'chidi.nnamdi@soilhub.ng', 701.25, 'USD', 701.25, '2026-12-21', 'Completed', 'ASH Wallet', 'outflow'],
  ['Payout', 'Payouts', 'Payout to Engr. Kwame Mensah — Solar Micro-Grid Consultation', 'Engr. Kwame Mensah', 'kwame.mensah@renewables.gh', 374, 'USD', 374, '2026-12-08', 'Completed', 'Bank Transfer', 'outflow'],
  ['Payout', 'Payouts', 'Payout to AquaPure Membrane Unit — Filtration Testing', 'AquaPure Membrane Unit', 'billing@aquapure.co.ke', 467.5, 'USD', 467.5, '2026-12-27', 'Pending', 'ASH Wallet', 'outflow'],
  ['Payout', 'Payouts', 'Payout to Pan-African Molecular Diagnostics Centre', 'Pan-African Molecular Diagnostics Centre', 'billing@pamdc.org', 1140, 'USD', 1140, '2026-11-25', 'Completed', 'Bank Transfer', 'outflow'],
  ['Payout', 'Payouts', 'Payout to Dr. Wanjiku Muthoni — Clinical Trial Review', 'Dr. Wanjiku Muthoni', 'wanjiku.muthoni@afrimed.co', 498, 'USD', 498, '2026-12-11', 'Completed', 'ASH Wallet', 'outflow'],
];

const generatedTransactions: PlatformTransaction[] = SEEDS.map((seed, index) => {
  const [type, area, description, counterparty, email, amount, currency, usd, date, status, method, direction] = seed;
  return {
    id: `${TYPE_PREFIX[type]}-2026-${String(100 + index).padStart(4, '0')}`,
    type,
    area,
    description,
    counterparty,
    email,
    amount,
    currency,
    usd,
    date,
    status,
    method,
    direction: direction ?? 'inflow',
  };
});

const DONATION_METHODS = ['Card Payment', 'Bank Transfer', 'ASH Wallet'];

const donationTransactions: PlatformTransaction[] = DONATIONS.map((donation, index) => ({
  id: donation.id,
  type: 'Donation',
  area: 'Donations',
  description: `${donation.program} donation`,
  counterparty: donation.donor,
  email: '',
  amount: donation.amount,
  currency: donation.currency,
  usd: donation.usd,
  date: new Date(donation.ts).toISOString().slice(0, 10),
  status: 'Completed',
  method: DONATION_METHODS[index % DONATION_METHODS.length],
  direction: 'inflow',
}));

export const TRANSACTIONS: PlatformTransaction[] = [...generatedTransactions, ...donationTransactions].sort(
  (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
);

export interface FinancialStats {
  totalInflow: number;
  inflowCount: number;
  servicePayments: number;
  serviceCount: number;
  donations: number;
  donationCount: number;
  listingAndAdRevenue: number;
  listingAndAdCount: number;
  payouts: number;
  payoutCount: number;
  pendingAmount: number;
  pendingCount: number;
}

export function computeFinancialStats(transactions: PlatformTransaction[]): FinancialStats {
  const stats: FinancialStats = {
    totalInflow: 0,
    inflowCount: 0,
    servicePayments: 0,
    serviceCount: 0,
    donations: 0,
    donationCount: 0,
    listingAndAdRevenue: 0,
    listingAndAdCount: 0,
    payouts: 0,
    payoutCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
  };

  transactions.forEach((tx) => {
    if (tx.status === 'Pending' || tx.status === 'Failed') {
      stats.pendingAmount += tx.usd;
      stats.pendingCount += 1;
    }
    if (tx.status !== 'Completed') return;
    if (tx.direction === 'inflow') {
      stats.totalInflow += tx.usd;
      stats.inflowCount += 1;
    }
    if (tx.type === 'Service Payment') {
      stats.servicePayments += tx.usd;
      stats.serviceCount += 1;
    } else if (tx.type === 'Donation') {
      stats.donations += tx.usd;
      stats.donationCount += 1;
    } else if (tx.type === 'Listing Payment' || tx.type === 'Advertisement' || tx.type === 'Sponsorship') {
      stats.listingAndAdRevenue += tx.usd;
      stats.listingAndAdCount += 1;
    } else if (tx.type === 'Payout') {
      stats.payouts += tx.usd;
      stats.payoutCount += 1;
    }
  });

  return stats;
}
