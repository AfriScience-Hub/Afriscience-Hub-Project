'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, Building2, CheckCircle2, ShieldAlert, Star, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ReviewTarget {
  /** Unique id so the form resets when the queued target changes. */
  key: string;
  listingName: string;
  categoryLabel: string;
  serviceProvider: string;
  jobTitle: string;
  trigger: 'completion-notice' | 'reviews-tab';
}

interface MandatoryReviewModalProps {
  target: ReviewTarget | null;
  /** Completion notices can be deferred; the Reviews-tab gate cannot. */
  dismissible?: boolean;
  onClose?: () => void;
  onSubmit: (rating: number, comment: string) => void;
}

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

export default function MandatoryReviewModal({
  target,
  dismissible = false,
  onClose,
  onSubmit,
}: MandatoryReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setRating(0);
    setHovered(0);
    setComment('');
    setError('');
  }, [target?.key]);

  useEffect(() => {
    if (!target || !dismissible) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [target, dismissible, onClose]);

  if (!target) return null;

  const isCompletion = target.trigger === 'completion-notice';
  const activeStar = hovered || rating;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating to continue.');
      return;
    }
    setError('');
    onSubmit(rating, comment.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={dismissible ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mandatory-review-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative border-b border-neutral-gray-light px-6 pb-5 pt-6">
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close review dialog"
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <div className="flex items-start gap-3 pr-8">
            <div
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                isCompletion ? 'bg-brand-red-50 text-brand-red-600' : 'bg-amber-50 text-amber-600',
              )}
            >
              {isCompletion ? <ShieldAlert className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            </div>
            <div>
              <h2 id="mandatory-review-title" className="text-base font-bold text-neutral-black">
                {isCompletion ? 'Review Required to Approve Completion Notice' : 'Review Required Before You Continue'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-gray-medium">
                {isCompletion
                  ? 'Before this completion notice can be approved and escrow released, share your experience with the service provider.'
                  : 'You proceeded without rating your service provider. Submit your review to access the Reviews section of your dashboard.'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 p-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-navy-900 text-white">
                <Building2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-neutral-black">{target.serviceProvider}</p>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-gray-dark ring-1 ring-neutral-gray-light">
                    {target.categoryLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-gray-medium">{target.jobTitle}</p>
                <p className="mt-0.5 text-[11px] text-neutral-gray-medium">Listing: {target.listingName}</p>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-neutral-black">
              Your Rating <span className="text-brand-red-600">*</span>
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  onClick={() => {
                    setRating(value);
                    if (error) setError('');
                  }}
                  onMouseEnter={() => setHovered(value)}
                  onMouseLeave={() => setHovered(0)}
                  className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      'h-8 w-8 transition-colors',
                      value <= activeStar ? 'fill-amber-400 text-amber-400' : 'text-neutral-gray-light',
                    )}
                  />
                </button>
              ))}
              {activeStar > 0 && (
                <span className="ml-1.5 text-sm font-semibold text-neutral-gray-dark">
                  {RATING_LABELS[activeStar]}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="mandatory-review-comment" className="text-xs font-semibold text-neutral-black">
                Comment <span className="font-normal text-neutral-gray-medium">(optional)</span>
              </label>
              <span className="text-[11px] text-neutral-gray-medium">{comment.length}/500</span>
            </div>
            <textarea
              id="mandatory-review-comment"
              rows={3}
              maxLength={500}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder={`Tell others about your experience with ${target.serviceProvider}...`}
              className="w-full resize-none rounded-xl border border-neutral-gray-light px-3.5 py-2.5 text-sm text-neutral-black outline-none transition-colors focus:border-brand-red-600 focus:ring-2 focus:ring-brand-red-600/15"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
            </p>
          )}

          <div
            className={cn(
              'flex items-start gap-2 rounded-xl border px-3.5 py-3 text-[11px] leading-relaxed',
              isCompletion
                ? 'border-brand-red-100 bg-brand-red-50/60 text-neutral-gray-dark'
                : 'border-amber-200 bg-amber-50/60 text-neutral-gray-dark',
            )}
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-navy-900" />
            <span>
              {isCompletion
                ? 'Your review is submitted together with the completion notice approval. This action cannot be skipped.'
                : 'This review is mandatory. You will not be able to browse the Reviews section until it is submitted.'}
            </span>
          </div>

          <div className="flex justify-end gap-2.5">
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
              >
                Not now
              </button>
            )}
            <button
              type="submit"
              disabled={rating === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-red-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Star className="h-4 w-4" />
              {isCompletion ? 'Submit Review & Approve Notice' : 'Submit Review & Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
