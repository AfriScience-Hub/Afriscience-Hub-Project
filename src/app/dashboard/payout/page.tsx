'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/utils';
import {
  formatUsd,
  matchesPayoutSearch,
  MOCK_PAYOUT_JOBS,
  MOCK_PAYOUT_TRANSACTIONS,
  newCheckoutId,
  sumPayoutTotals,
  type PayoutJob,
  type PayoutTransaction,
} from './data';
import { saveDispute } from '@/lib/payoutDisputes';
import { saveCheckoutRequest } from '@/lib/checkoutLedger';
import PayoutSummaryCards from './components/PayoutSummaryCards';
import PayoutSearchBar from './components/PayoutSearchBar';
import PayoutJobsTable from './components/PayoutJobsTable';
import PayoutRequestsPanel from './components/PayoutRequestsPanel';
import PayoutStatusPanel from './components/PayoutStatusPanel';
import TransactionHistoryTable from './components/TransactionHistoryTable';
import PayoutInvoiceModal from './components/PayoutInvoiceModal';
import PayoutJobDetailModal from './components/PayoutJobDetailModal';
import FailureNoticeModal from './components/FailureNoticeModal';
import DisputeFormModal, { type DisputeFormValues } from './components/DisputeFormModal';
import RequestReviewModal from './components/RequestReviewModal';
import type { JobActionHandlers } from './components/jobActions';

type FilterTab =
  | 'all'
  | 'completed'
  | 'in_progress'
  | 'payout_requests'
  | 'pending'
  | 'successful'
  | 'history';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Jobs' },
  { id: 'completed', label: 'Completed Jobs' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'payout_requests', label: 'Payout Requests' },
  { id: 'pending', label: 'Pending Payouts' },
  { id: 'successful', label: 'Successful Payouts' },
  { id: 'history', label: 'Transaction History' },
];

export default function PayoutPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [jobs, setJobs] = useState<PayoutJob[]>(MOCK_PAYOUT_JOBS);
  const [transactions, setTransactions] = useState<PayoutTransaction[]>(MOCK_PAYOUT_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [detailJob, setDetailJob] = useState<PayoutJob | null>(null);
  const [failureJob, setFailureJob] = useState<PayoutJob | null>(null);
  const [disputeJob, setDisputeJob] = useState<PayoutJob | null>(null);
  const [reviewJob, setReviewJob] = useState<PayoutJob | null>(null);
  const [invoiceTransaction, setInvoiceTransaction] = useState<PayoutTransaction | null>(null);

  const query = search.trim().toLowerCase();

  const completedJobs = useMemo(() => jobs.filter((job) => job.status === 'Completed'), [jobs]);
  const inProgressJobs = useMemo(() => jobs.filter((job) => job.status === 'In Progress'), [jobs]);
  const requestedJobs = useMemo(() => jobs.filter((job) => job.status === 'Payout Requested'), [jobs]);
  const pendingJobs = useMemo(() => jobs.filter((job) => job.status === 'Pending Payout'), [jobs]);
  const successfulJobs = useMemo(() => jobs.filter((job) => job.status === 'Successful'), [jobs]);

  const visibleJobs = useMemo(
    () => jobs.filter((job) => matchesPayoutSearch(job, query)),
    [jobs, query],
  );
  const visibleRequested = useMemo(
    () => requestedJobs.filter((job) => matchesPayoutSearch(job, query)),
    [requestedJobs, query],
  );
  const visiblePending = useMemo(
    () => pendingJobs.filter((job) => matchesPayoutSearch(job, query)),
    [pendingJobs, query],
  );
  const visibleSuccessful = useMemo(
    () => successfulJobs.filter((job) => matchesPayoutSearch(job, query)),
    [successfulJobs, query],
  );
  const visibleTransactions = useMemo(() => {
    if (!query) return transactions;
    return transactions.filter(
      (transaction) =>
        transaction.id.toLowerCase().includes(query) ||
        transaction.status.toLowerCase().includes(query),
    );
  }, [transactions, query]);

  const readyTotal = sumPayoutTotals(completedJobs).netAmount;
  const inProgressTotal = sumPayoutTotals(inProgressJobs).netAmount;
  const pendingTotal = sumPayoutTotals(pendingJobs).netAmount;
  const successfulTotal = sumPayoutTotals(successfulJobs).netAmount;

  const setJobStatus = (job: PayoutJob, status: PayoutJob['status'], escrowNote: string) => {
    setJobs((prev) =>
      prev.map((item) => (item.id === job.id ? { ...item, status, escrowNote } : item)),
    );
  };

  const handlers: JobActionHandlers = {
    onViewDetail: setDetailJob,
    onAddToRequest: (job) => {
      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id
            ? {
                ...item,
                status: 'Payout Requested',
                failureReason: null,
                escrowNote: 'Added to payout requests. Submit checkout to authorize disbursement.',
              }
            : item,
        ),
      );
      toast.success(`"${job.jobTitle}" added to your payout request.`);
    },
    onRemoveFromRequest: (job) => {
      setJobStatus(job, 'Completed', 'Removed from payout request. Funds remain in escrow, ready for checkout.');
      toast.success(`"${job.jobTitle}" returned to Completed Jobs.`);
    },
    onFailureNotice: setFailureJob,
    onDispute: setDisputeJob,
    onRequestReview: setReviewJob,
  };

  const handleCheckout = (method: string) => {
    if (requestedJobs.length === 0) return;
    const ids = new Set(requestedJobs.map((job) => job.id));
    const amounts = sumPayoutTotals(requestedJobs);
    const transaction: PayoutTransaction = {
      id: newCheckoutId(),
      date: new Date().toISOString().slice(0, 10),
      amount: amounts.netAmount,
      status: 'Processing',
      method,
      jobIds: requestedJobs.map((job) => job.id),
    };

    setJobs((prev) =>
      prev.map((job) =>
        ids.has(job.id)
          ? {
              ...job,
              status: 'Pending Payout',
              failureReason: null,
              escrowNote: `Checkout received via ${method}. Disbursement is queued for the next payout run.`,
            }
          : job,
      ),
    );
    setTransactions((prev) => [transaction, ...prev]);

    const firstJob = requestedJobs[0];
    const providerName = user?.name || 'Service Provider';
    saveCheckoutRequest({
      id: transaction.id,
      providerName,
      providerEmail: user?.email || '',
      category: firstJob?.listingCategory || 'Services',
      method,
      bankName: method === 'Bank Transfer' ? 'Bank account on file' : null,
      accountName: providerName,
      accountNumber: null,
      amount: amounts.netAmount,
      jobIds: transaction.jobIds,
      jobTitle:
        requestedJobs.length > 1 && firstJob
          ? `${firstJob.jobTitle} +${requestedJobs.length - 1} more`
          : firstJob?.jobTitle || 'Service job',
      status: 'Pending',
    });

    toast.success(
      `Checkout submitted! ${formatUsd(amounts.netAmount)} is queued for disbursement to ${method}.`,
    );
    setActiveTab('pending');
  };

  const handleDisputeSubmit = (job: PayoutJob, values: DisputeFormValues) => {
    saveDispute({
      id: `DSP-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      invoiceTitle: job.jobTitle,
      invoiceNo: job.reference,
      serviceProvider: user?.name || 'Service Provider',
      client: job.clientName,
      startDate: job.startDate,
      deadlineDate: job.deadline,
      completionDate: job.completedDate || job.deadline,
      disputedDate: new Date().toISOString().slice(0, 10),
      jobPrice: job.price,
      reason: values.reason,
      status: 'Pending Review',
    });
    setDisputeJob(null);
    toast.success('Dispute submitted. The admin team will review it shortly.');
  };

  const countForTab = (tab: FilterTab) => {
    switch (tab) {
      case 'all':
        return jobs.length;
      case 'completed':
        return completedJobs.length;
      case 'in_progress':
        return inProgressJobs.length;
      case 'payout_requests':
        return requestedJobs.length;
      case 'pending':
        return pendingJobs.length;
      case 'successful':
        return successfulJobs.length;
      case 'history':
        return transactions.length;
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-black">Payout &amp; Escrow</h2>
            <p className="mt-0.5 text-sm text-neutral-gray-medium">
              Track jobs in progress, completed service earnings held in escrow, and request payout checkout.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-brand-navy-900/15 bg-brand-navy-900/[0.03] px-4 py-3 text-xs text-neutral-gray-dark">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy-900" />
          <p className="leading-relaxed">
            <span className="font-semibold text-neutral-black">How Escrow Payout Works:</span>{' '}
            Client payments to service providers are securely held in escrow by AfriScience Hub while the job
            is being worked on. Once a job is marked <span className="font-semibold text-emerald-700">Completed</span>,
            use the action menu on that job and select{' '}
            <span className="font-semibold text-brand-red-600">Add to Payout Requests</span> to notify the
            platform to release your funds. Use the{' '}
            <span className="font-semibold text-brand-red-600">Checkout</span> button in the{' '}
            <span className="font-semibold text-neutral-black">Payout Requests</span> menu to authorize the
            platform to disburse your funds.
          </p>
        </div>
      </div>

      {/* Infographic Stats */}
      <div>
        <PayoutSummaryCards
          readyTotal={readyTotal}
          readyCount={completedJobs.length}
          inProgressTotal={inProgressTotal}
          inProgressCount={inProgressJobs.length}
          pendingTotal={pendingTotal}
          pendingCount={pendingJobs.length}
          totalPayouts={successfulTotal}
          totalCount={successfulJobs.length}
        />
      </div>

      {/* Search */}
      <PayoutSearchBar value={search} onChange={setSearch} />

      {/* Menus + Table */}
      <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
        <div className="flex overflow-x-auto border-b border-neutral-gray-light px-2">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-xs font-semibold transition-colors',
                  active
                    ? 'border-brand-red-600 text-brand-red-600'
                    : 'border-transparent text-neutral-gray-medium hover:text-neutral-black',
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    active
                      ? 'bg-brand-red-50 text-brand-red-600'
                      : 'bg-neutral-bg-light text-neutral-gray-dark',
                  )}
                >
                  {countForTab(tab.id)}
                </span>
              </button>
            );
          })}
        </div>

        {(activeTab === 'all' || activeTab === 'completed' || activeTab === 'in_progress') && (
          <PayoutJobsTable
            visibleJobs={visibleJobs.filter((job) => {
              if (activeTab === 'completed') return job.status === 'Completed';
              if (activeTab === 'in_progress') return job.status === 'In Progress';
              return true;
            })}
            handlers={handlers}
          />
        )}

        {activeTab === 'payout_requests' && (
          <PayoutRequestsPanel
            jobs={visibleRequested}
            onRemove={handlers.onRemoveFromRequest}
            onCheckout={handleCheckout}
          />
        )}

        {activeTab === 'pending' && (
          <PayoutStatusPanel jobs={visiblePending} variant="pending" handlers={handlers} />
        )}

        {activeTab === 'successful' && (
          <PayoutStatusPanel jobs={visibleSuccessful} variant="successful" handlers={handlers} />
        )}

        {activeTab === 'history' && (
          <TransactionHistoryTable
            transactions={visibleTransactions}
            onViewDetails={setInvoiceTransaction}
          />
        )}
      </div>

      <PayoutJobDetailModal job={detailJob} onClose={() => setDetailJob(null)} />
      <FailureNoticeModal job={failureJob} onClose={() => setFailureJob(null)} />
      <DisputeFormModal
        job={disputeJob}
        serviceProvider={user?.name || 'Service Provider'}
        disputedDate={new Date().toISOString().slice(0, 10)}
        onClose={() => setDisputeJob(null)}
        onSubmit={handleDisputeSubmit}
      />
      <RequestReviewModal
        job={reviewJob}
        onClose={() => setReviewJob(null)}
        onSubmit={(job) => {
          toast.success(`Review request sent to ${job.clientName}.`);
          setReviewJob(null);
        }}
      />
      <PayoutInvoiceModal
        transaction={invoiceTransaction}
        jobs={
          invoiceTransaction
            ? jobs.filter((job) => invoiceTransaction.jobIds.includes(job.id))
            : []
        }
        onClose={() => setInvoiceTransaction(null)}
      />
    </div>
  );
}
