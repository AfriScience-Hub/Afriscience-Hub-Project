'use client';

import { useMemo, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import type { CompletionNotice } from '@/lib/reviewMandates';
import {
  approveNoticeWithReview,
  disputeNoticeWithReason,
  markJobCompleted,
  type ServiceJob,
} from '@/lib/serviceJobs';
import { saveDispute } from '@/lib/payoutDisputes';
import MandatoryReviewModal, {
  type ReviewTarget,
} from '@/app/dashboard/reviews/components/MandatoryReviewModal';
import ServiceSectionTabs, { type ServiceSection } from './components/ServiceSectionTabs';
import CompletionNoticeSection, { type NoticeAction } from './components/CompletionNoticeSection';
import JobSection from './components/JobSection';
import type { JobAction } from './components/ServiceJobsTable';
import ConfirmModal, { type ConfirmTone } from './components/ConfirmModal';
import NoticeDetailModal from './components/NoticeDetailModal';
import DisputeReasonInputModal from './components/DisputeReasonInputModal';
import JobDetailModal from './components/JobDetailModal';
import JobDisputeReasonModal from './components/JobDisputeReasonModal';
import ProviderCompleteModal from './components/ProviderCompleteModal';
import EscalateDisputeModal from './components/EscalateDisputeModal';
import { useServiceJobs, useServiceNotices } from './useServiceJobs';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: ConfirmTone;
  onConfirm: () => void;
}

export default function ServicesPage() {
  const [section, setSection] = useState<ServiceSection>('notices');
  const notices = useServiceNotices();
  const jobs = useServiceJobs();

  const [detailNotice, setDetailNotice] = useState<CompletionNotice | null>(null);
  const [disputeReasonNotice, setDisputeReasonNotice] = useState<CompletionNotice | null>(null);
  const [reviewNotice, setReviewNotice] = useState<CompletionNotice | null>(null);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);

  const [detailJob, setDetailJob] = useState<ServiceJob | null>(null);
  const [completeJob, setCompleteJob] = useState<ServiceJob | null>(null);
  const [disputeReasonJob, setDisputeReasonJob] = useState<ServiceJob | null>(null);
  const [escalateJob, setEscalateJob] = useState<ServiceJob | null>(null);

  const scientistJobs = useMemo(() => jobs.filter((job) => job.categoryId === 'scientist'), [jobs]);
  const centerJobs = useMemo(() => jobs.filter((job) => job.categoryId === 'center'), [jobs]);

  // --- Client completion-notice flows --------------------------------------

  const handleNoticeAction = (notice: CompletionNotice, action: NoticeAction) => {
    if (action === 'view') {
      setDetailNotice(notice);
      return;
    }
    if (action === 'approve') {
      setConfirm({
        title: 'Approve Completion Notice?',
        message: `Are you sure you want to approve the completion notice for "${notice.jobTitle}" (${notice.reference})? You will be required to review the service provider before the approval is finalised.`,
        confirmLabel: 'Yes, approve notice',
        tone: 'success',
        onConfirm: () => {
          setConfirm(null);
          setReviewNotice(notice);
        },
      });
      return;
    }
    setDisputeReasonNotice(notice);
  };

  const handleDisputeReasonSubmit = (reason: string) => {
    const notice = disputeReasonNotice;
    if (!notice) return;
    setDisputeReasonNotice(null);
    setConfirm({
      title: 'Dispute Completion Notice?',
      message: `Are you sure you want to dispute the completion notice for "${notice.jobTitle}" (${notice.reference})? The service provider will see your reason and may escalate the dispute to the admin team.`,
      confirmLabel: 'Yes, dispute notice',
      tone: 'danger',
      onConfirm: () => {
        disputeNoticeWithReason(notice.id, reason);
        setConfirm(null);
        toast.success('Completion notice disputed. The service provider has been notified.');
      },
    });
  };

  const handleReviewSubmit = (rating: number, comment: string) => {
    if (!reviewNotice) return;
    // BACKEND: POST /completion-notices/:id/approve together with POST /reviews
    approveNoticeWithReview(reviewNotice.id, { rating, comment });
    setReviewNotice(null);
    toast.success('Completion notice approved. Your review has been submitted.');
  };

  const reviewTarget: ReviewTarget | null = reviewNotice
    ? {
        key: reviewNotice.id,
        listingName: reviewNotice.listingName,
        categoryLabel: reviewNotice.categoryLabel,
        serviceProvider: reviewNotice.serviceProvider,
        jobTitle: reviewNotice.jobTitle,
        trigger: 'completion-notice',
      }
    : null;

  // --- Service-provider job flows ------------------------------------------

  const handleJobAction = (job: ServiceJob, action: JobAction) => {
    if (action === 'view') setDetailJob(job);
    else if (action === 'complete') setCompleteJob(job);
    else if (action === 'dispute-reason') setDisputeReasonJob(job);
    else setEscalateJob(job);
  };

  const handleCompleteConfirm = (job: ServiceJob) => {
    // BACKEND: POST /services/jobs/:id/complete — sends the completion notice + e-mail.
    const result = markJobCompleted(job.id);
    setCompleteJob(null);
    if (!result) {
      toast.error('This job could not be found. Please refresh and try again.');
      return;
    }
    toast.success(
      `"${job.jobTitle}" marked as completed. A Completion Notice was sent to ${job.clientName}.`,
    );
  };

  const handleEscalateSubmit = (job: ServiceJob, reason: string) => {
    // BACKEND: POST /disputes — appears in the admin Disputed Transactions section.
    saveDispute({
      id: `DSP-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      invoiceTitle: job.jobTitle,
      invoiceNo: job.reference,
      serviceProvider: job.serviceProvider,
      client: job.clientName,
      startDate: job.startDate,
      deadlineDate: job.deadline,
      completionDate: job.completedDate || job.deadline,
      disputedDate: job.disputedDate || undefined,
      jobPrice: job.price,
      reason,
      status: 'Pending Review',
    });
    setEscalateJob(null);
    toast.success('Dispute submitted to the admin team for review.');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-black">Services</h2>
            <p className="mt-0.5 text-sm text-neutral-gray-medium">
              Review completion notices from your service providers and manage the jobs you deliver to
              clients.
            </p>
          </div>
        </div>
      </div>

      <ServiceSectionTabs
        active={section}
        onChange={setSection}
        counts={{
          notices: notices.length,
          scientists: scientistJobs.length,
          centers: centerJobs.length,
        }}
      />

      {section === 'notices' && (
        <CompletionNoticeSection notices={notices} onAction={handleNoticeAction} />
      )}
      {section === 'scientists' && (
        <JobSection categoryId="scientist" jobs={scientistJobs} onAction={handleJobAction} />
      )}
      {section === 'centers' && (
        <JobSection categoryId="center" jobs={centerJobs} onAction={handleJobAction} />
      )}

      {/* Client notice modals */}
      <NoticeDetailModal notice={detailNotice} onClose={() => setDetailNotice(null)} />
      <DisputeReasonInputModal
        notice={disputeReasonNotice}
        job={
          disputeReasonNotice
            ? jobs.find((job) => job.reference === disputeReasonNotice.reference) ?? null
            : null
        }
        onClose={() => setDisputeReasonNotice(null)}
        onSubmit={handleDisputeReasonSubmit}
      />
      <MandatoryReviewModal
        target={reviewTarget}
        dismissible={false}
        onSubmit={handleReviewSubmit}
      />

      {/* Provider job modals */}
      <JobDetailModal job={detailJob} onClose={() => setDetailJob(null)} />
      <JobDisputeReasonModal job={disputeReasonJob} onClose={() => setDisputeReasonJob(null)} />
      <ProviderCompleteModal
        job={completeJob}
        onClose={() => setCompleteJob(null)}
        onConfirm={handleCompleteConfirm}
      />
      <EscalateDisputeModal
        job={escalateJob}
        onClose={() => setEscalateJob(null)}
        onSubmit={handleEscalateSubmit}
      />

      {confirm && (
        <ConfirmModal
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          tone={confirm.tone}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
