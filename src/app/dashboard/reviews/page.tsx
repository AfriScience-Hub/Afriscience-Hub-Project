'use client';

import { useEffect, useMemo, useState } from 'react';
import { MessageSquareQuote, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '@/app/components/Avatar';
import { useAuth } from '@/app/context/AuthContext';
import {
  approveCompletionNotice,
  resolveMandate,
  type CompletionNotice,
} from '@/lib/reviewMandates';
import {
  MOCK_REVIEW_ENTRIES,
  REVIEW_LISTINGS,
  readReviewResponses,
  saveReviewResponse,
  type ReviewEntry,
} from './reviewData';
import { useCompletionNotices, usePendingMandates } from './useReviewMandates';
import ListingSelector from './components/ListingSelector';
import RatingSummary from './components/RatingSummary';
import ReviewList from './components/ReviewList';
import ReviewLinkCard from './components/ReviewLinkCard';
import CompletionNoticePanel from './components/CompletionNoticePanel';
import MandatoryReviewModal, { type ReviewTarget } from './components/MandatoryReviewModal';

export default function ReviewsPage() {
  const { user } = useAuth();
  const pendingMandates = usePendingMandates();
  const notices = useCompletionNotices();

  const [reviews, setReviews] = useState<ReviewEntry[]>(MOCK_REVIEW_ENTRIES);
  const [selectedListingId, setSelectedListingId] = useState<string>('all');
  const [completionTarget, setCompletionTarget] = useState<CompletionNotice | null>(null);

  // Merge responses already sent (one per thread) from the local UI store.
  useEffect(() => {
    const saved = readReviewResponses();
    if (Object.keys(saved).length === 0) return;
    setReviews((previous) =>
      previous.map((review) => (saved[review.id] ? { ...review, response: saved[review.id] } : review)),
    );
  }, []);

  const selectedListing = useMemo(
    () => (selectedListingId === 'all' ? null : REVIEW_LISTINGS.find((item) => item.id === selectedListingId) ?? null),
    [selectedListingId],
  );

  const visibleReviews = useMemo(
    () => (selectedListingId === 'all' ? reviews : reviews.filter((review) => review.listingId === selectedListingId)),
    [reviews, selectedListingId],
  );

  const activeMandate = pendingMandates[0] ?? null;
  const mandateTarget: ReviewTarget | null = activeMandate
    ? {
        key: activeMandate.id,
        listingName: activeMandate.listingName,
        categoryLabel: activeMandate.categoryLabel,
        serviceProvider: activeMandate.serviceProvider,
        jobTitle: activeMandate.jobTitle,
        trigger: 'reviews-tab',
      }
    : null;

  const completionModalTarget: ReviewTarget | null = completionTarget
    ? {
        key: completionTarget.id,
        listingName: completionTarget.listingName,
        categoryLabel: completionTarget.categoryLabel,
        serviceProvider: completionTarget.serviceProvider,
        jobTitle: completionTarget.jobTitle,
        trigger: 'completion-notice',
      }
    : null;

  const handleRespond = (reviewId: string, text: string) => {
    // BACKEND: POST /reviews/:reviewId/response — the API must reject a second reply.
    const response = saveReviewResponse(reviewId, text);
    setReviews((previous) =>
      previous.map((review) => (review.id === reviewId ? { ...review, response } : review)),
    );
    toast.success('Your response has been posted.');
  };

  const handleMandateSubmit = (rating: number, comment: string) => {
    if (!activeMandate) return;
    // BACKEND: POST /reviews { listingId, rating, comment, source: 'dashboard' }
    resolveMandate(activeMandate.id);
    toast.success(`Thank you for reviewing ${activeMandate.serviceProvider}.`);
  };

  const handleCompletionSubmit = (rating: number, comment: string) => {
    if (!completionTarget) return;
    // BACKEND: POST /completion-notices/:id/approve together with POST /reviews
    approveCompletionNotice(completionTarget.id, { rating, comment });
    toast.success('Completion notice approved. Your review has been submitted.');
    setCompletionTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header + Listing Selector */}
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
            <Star className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-neutral-black">Reviews</h2>
            <p className="mt-0.5 text-sm text-neutral-gray-medium">
              View the reviews for each of your listings and respond once to every review thread.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
            All Listing
          </label>
          <ListingSelector listings={REVIEW_LISTINGS} value={selectedListingId} onChange={setSelectedListingId} />
        </div>
      </div>

      {selectedListing?.categoryId === 'institute' && (
        <ReviewLinkCard listing={selectedListing} ownerKey={user?.email || 'owner'} />
      )}

      <CompletionNoticePanel notices={notices} onApprove={(notice) => setCompletionTarget(notice)} />

      {/* Rating Summary + Reviews */}
      <div className="rounded-xl border border-neutral-gray-light bg-white p-5 shadow-sm">
        {selectedListing ? (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 p-3">
            <Avatar src={selectedListing.image} name={selectedListing.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-neutral-black">{selectedListing.name}</p>
              <p className="truncate text-xs text-neutral-gray-medium">
                {selectedListing.categoryLabel}
                {selectedListing.location ? ` • ${selectedListing.location}` : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2 text-xs text-neutral-gray-medium">
            <MessageSquareQuote className="h-4 w-4" /> Showing reviews across all your listings
          </div>
        )}

        <RatingSummary reviews={visibleReviews} />
        <ReviewList
          reviews={visibleReviews}
          listings={REVIEW_LISTINGS}
          showListing={!selectedListing}
          onRespond={handleRespond}
        />
      </div>

      {/* Mandatory review gate when entering the Reviews section */}
      <MandatoryReviewModal
        target={mandateTarget}
        dismissible={false}
        onSubmit={handleMandateSubmit}
      />

      {/* Mandatory review when approving a completion notice */}
      <MandatoryReviewModal
        target={completionModalTarget}
        dismissible
        onClose={() => setCompletionTarget(null)}
        onSubmit={handleCompletionSubmit}
      />
    </div>
  );
}
