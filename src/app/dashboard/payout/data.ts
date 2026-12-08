export type PayoutJobStatus =
  | 'Completed'
  | 'In Progress'
  | 'Payout Requested'
  | 'Pending Payout'
  | 'Successful';

export type PayoutListingCategory =
  | 'Scientists & Technologists'
  | 'Specialist Centers'
  | 'Educational Institutes'
  | 'Afro-Innovation';

export interface PayoutJob {
  id: string;
  reference: string;
  jobTitle: string;
  listingName: string;
  listingCategory: PayoutListingCategory;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  price: number;
  startDate: string;
  deadline: string;
  completedDate: string | null;
  status: PayoutJobStatus;
  escrowNote: string;
  failureReason?: string | null;
}

export type TransactionStatus = 'Processing' | 'Successful' | 'Pending' | 'Failed';

export interface PayoutTransaction {
  id: string;
  date: string;
  amount: number;
  status: TransactionStatus;
  method: string;
  jobIds: string[];
}

/** Platform tax deduction applied to each payout (percent of job price). */
export const TAX_RATE = 5;
/** Payout processing fee (percent of job price). */
export const PROCESSING_FEE_RATE = 1.5;

export interface PayoutTotals {
  totalAmount: number;
  taxDeduction: number;
  processingFee: number;
  netAmount: number;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function payoutTotals(price: number): PayoutTotals {
  const totalAmount = round2(price);
  const taxDeduction = round2((price * TAX_RATE) / 100);
  const processingFee = round2((price * PROCESSING_FEE_RATE) / 100);
  return {
    totalAmount,
    taxDeduction,
    processingFee,
    netAmount: round2(totalAmount - taxDeduction - processingFee),
  };
}

export function sumPayoutTotals(jobs: PayoutJob[]): PayoutTotals {
  return jobs.reduce<PayoutTotals>(
    (acc, job) => {
      const totals = payoutTotals(job.price);
      return {
        totalAmount: round2(acc.totalAmount + totals.totalAmount),
        taxDeduction: round2(acc.taxDeduction + totals.taxDeduction),
        processingFee: round2(acc.processingFee + totals.processingFee),
        netAmount: round2(acc.netAmount + totals.netAmount),
      };
    },
    { totalAmount: 0, taxDeduction: 0, processingFee: 0, netAmount: 0 },
  );
}

export const MOCK_PAYOUT_JOBS: PayoutJob[] = [
  {
    id: 'pj-1',
    reference: 'ESC-2026-0101',
    jobTitle: 'Soil Microbiome & Fertility Lab Analysis',
    listingName: 'Dr. Chidi Nnamdi — Soil Scientist',
    listingCategory: 'Scientists & Technologists',
    clientName: 'Amara Farms Cooperative',
    clientEmail: 'procurement@amarafarms.ng',
    clientPhone: '+234 803 555 0112',
    price: 450,
    startDate: '2026-10-12',
    deadline: '2026-10-30',
    completedDate: '2026-10-28',
    status: 'Completed',
    escrowNote: 'Client confirmed job completion. Funds are ready for escrow checkout.',
  },
  {
    id: 'pj-2',
    reference: 'ESC-2026-0102',
    jobTitle: 'Genomic Sequencing & Bioinformatics Report',
    listingName: 'Pan-African Molecular Diagnostics Centre',
    listingCategory: 'Specialist Centers',
    clientName: 'BioHealth Research Lab',
    clientEmail: 'grants@biohealth.org',
    clientPhone: '+254 712 555 340',
    price: 1200,
    startDate: '2026-10-18',
    deadline: '2026-11-05',
    completedDate: '2026-11-02',
    status: 'Completed',
    escrowNote: 'Deliverables verified by client. Ready for payout.',
  },
  {
    id: 'pj-3',
    reference: 'ESC-2026-0103',
    jobTitle: 'Solar Micro-Grid Feasibility & Sizing Consultation',
    listingName: 'Engr. Kwame Mensah — Renewable Energy',
    listingCategory: 'Scientists & Technologists',
    clientName: 'SunGrid West Africa Ltd',
    clientEmail: 'ops@sungridwa.com',
    clientPhone: '+233 244 555 891',
    price: 800,
    startDate: '2026-10-25',
    deadline: '2026-11-08',
    completedDate: '2026-11-05',
    status: 'Completed',
    escrowNote: 'All milestones completed and approved. Ready for escrow release.',
  },
  {
    id: 'pj-4',
    reference: 'ESC-2026-0104',
    jobTitle: 'Industrial Water Filtration Prototype Testing',
    listingName: 'AquaPure Membrane Unit',
    listingCategory: 'Specialist Centers',
    clientName: 'CleanWater Initiative Kenya',
    clientEmail: 'projects@cleanwater.ke',
    clientPhone: '+254 733 555 208',
    price: 950,
    startDate: '2026-11-01',
    deadline: '2026-11-20',
    completedDate: null,
    status: 'In Progress',
    escrowNote: 'Payment held in escrow while the service is still being worked on.',
  },
  {
    id: 'pj-5',
    reference: 'ESC-2026-0105',
    jobTitle: 'Clinical Trial Protocol Review & Ethics Advisory',
    listingName: 'Dr. Wanjiku Muthoni — Clinical Researcher',
    listingCategory: 'Scientists & Technologists',
    clientName: 'AfriMed Pharmaceuticals',
    clientEmail: 'clinical@afrimed.co',
    clientPhone: '+254 701 555 477',
    price: 650,
    startDate: '2026-11-04',
    deadline: '2026-11-25',
    completedDate: null,
    status: 'In Progress',
    escrowNote: 'Payment held in escrow until job completion is confirmed.',
  },
  {
    id: 'pj-6',
    reference: 'ESC-2026-0094',
    jobTitle: 'STEM Curriculum & Laboratory Setup Workshop',
    listingName: 'Lagos Science Academy',
    listingCategory: 'Educational Institutes',
    clientName: 'EduForward Foundation',
    clientEmail: 'programs@eduforward.org',
    clientPhone: '+234 806 555 774',
    price: 600,
    startDate: '2026-09-20',
    deadline: '2026-10-10',
    completedDate: '2026-10-08',
    status: 'Payout Requested',
    escrowNote: 'Added to payout requests. Submit checkout to authorize disbursement.',
  },
  {
    id: 'pj-7',
    reference: 'ESC-2026-0088',
    jobTitle: 'Cassava Bio-Polymer Material Stress Testing',
    listingName: 'EcoPack Bio-Materials Lab',
    listingCategory: 'Specialist Centers',
    clientName: 'GreenPack Industries',
    clientEmail: 'rd@greenpack.com',
    clientPhone: '+234 809 555 660',
    price: 500,
    startDate: '2026-09-02',
    deadline: '2026-09-20',
    completedDate: '2026-09-19',
    status: 'Pending Payout',
    escrowNote: 'Checkout received. Disbursement is queued for the next payout run.',
    failureReason:
      'The payout could not be processed during the last disbursement cycle because our finance team experienced a temporary bank reconciliation delay. No action is needed from you — your funds are safe in escrow and will be included in the next payout run.',
  },
  {
    id: 'pj-8',
    reference: 'ESC-2026-0079',
    jobTitle: 'Agro-Waste Briquette Production Feasibility Study',
    listingName: 'Dr. Fatou Diallo — Bioenergy Specialist',
    listingCategory: 'Scientists & Technologists',
    clientName: 'Sahel Green Energy Ltd',
    clientEmail: 'finance@sahelgreen.com',
    clientPhone: '+221 77 555 913',
    price: 750,
    startDate: '2026-08-10',
    deadline: '2026-08-28',
    completedDate: '2026-08-27',
    status: 'Successful',
    escrowNote: 'Escrow funds released and disbursed to your ASH Wallet.',
  },
  {
    id: 'pj-9',
    reference: 'ESC-2026-0071',
    jobTitle: 'Mobile Soil Testing Kit Usability Trial',
    listingName: 'AgriSense Diagnostics Unit',
    listingCategory: 'Specialist Centers',
    clientName: 'Rural Farmers Network',
    clientEmail: 'field@ruralfarmers.org',
    clientPhone: '+256 772 555 126',
    price: 400,
    startDate: '2026-07-15',
    deadline: '2026-07-31',
    completedDate: '2026-07-30',
    status: 'Successful',
    escrowNote: 'Escrow funds released and disbursed to your bank account.',
  },
];

export const MOCK_PAYOUT_TRANSACTIONS: PayoutTransaction[] = [
  {
    id: 'CHK-2026-0051',
    date: '2026-09-24',
    amount: 701.25,
    status: 'Successful',
    method: 'ASH Wallet',
    jobIds: ['pj-8'],
  },
  {
    id: 'CHK-2026-0044',
    date: '2026-08-02',
    amount: 374.0,
    status: 'Successful',
    method: 'Bank Transfer',
    jobIds: ['pj-9'],
  },
  {
    id: 'CHK-2026-0058',
    date: '2026-10-02',
    amount: 467.5,
    status: 'Pending',
    method: 'ASH Wallet',
    jobIds: ['pj-7'],
  },
];

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Case-insensitive match across job title, invoice no., listing and client. */
export function matchesPayoutSearch(job: PayoutJob, query: string): boolean {
  if (!query) return true;
  const hay =
    `${job.jobTitle} ${job.reference} ${job.listingName} ${job.clientName} ${job.clientEmail}`.toLowerCase();
  return hay.includes(query);
}

export function newCheckoutId(): string {
  return `CHK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
}
