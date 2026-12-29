'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Lock, Send, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '@/app/components/Avatar';
import { useAuth } from '@/app/context/AuthContext';
import { cn } from '@/lib/utils';
import type { ReviewListing } from '@/app/dashboard/reviews/reviewData';

interface SubmittedReview {
  name: string;
  avatar?: string;
  registered: boolean;
  rating: number;
  comment: string;
}

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

export default function InstituteReviewForm({ listing }: { listing: ReviewListing }) {
  const { user, isAuthenticated } = useAuth();
  const [guestName, setGuestName] = useState('');
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedReview | null>(null);

  const isRegistered = isAuthenticated && !!user;
  const activeStar = hovered || rating;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isRegistered && !guestName.trim()) {
      setError('Please enter your name so your review can be attributed.');
      return;
    }
    if (rating === 0) {
      setError('Please select a star rating before submitting.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a short comment about your experience.');
      return;
    }
    setError('');
    // BACKEND: POST /reviews/link/:token { rating, comment, guestName? }
    // The server resolves the reviewer identity from the session for registered users.
    setSubmitted({
      name: isRegistered ? user?.name || 'Registered User' : guestName.trim(),
      avatar: isRegistered ? user?.avatar : undefined,
      registered: isRegistered,
      rating,
      comment: comment.trim(),
    });
    toast.success('Thank you! Your review has been submitted.');
  };

  if (submitted) {
    return (
      <div className="p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-neutral-black">Review submitted</h2>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-neutral-gray-medium">
            Thank you for sharing your experience with {listing.name}. Your feedback has been added to this
            Educational Institute listing.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/40 p-4">
          <div className="flex items-center gap-3">
            <Avatar src={submitted.avatar} name={submitted.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-neutral-black">{submitted.name}</p>
              <div className="mt-1 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={cn(
                      'h-3.5 w-3.5',
                      value <= submitted.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-gray-light',
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-neutral-gray-dark">{submitted.comment}</p>
          <p className="mt-3 text-[11px] text-neutral-gray-medium">
            {submitted.registered
              ? 'Posted automatically with your registered name and profile picture.'
              : 'Posted with the initials of your name as your display picture.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8" noValidate>
      {/* Reviewer identity */}
      <section>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
          Reviewing as
        </p>

        {isRegistered ? (
          <div className="flex items-center gap-3 rounded-xl border border-brand-navy-900/10 bg-brand-navy-900/[0.03] p-3.5">
            <Avatar src={user?.avatar} name={user?.name || 'User'} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-neutral-black">{user?.name}</p>
              <p className="truncate text-xs text-neutral-gray-medium">{user?.email}</p>
              <p className="mt-1 text-[11px] text-neutral-gray-medium">
                Your registered name and profile picture will be added to this review.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
              <Lock className="h-3 w-3" /> Verified
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/40 p-3.5">
              <Avatar src={undefined} name={guestName.trim() || 'Guest'} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-neutral-black">
                  {guestName.trim() || 'Your display name'}
                </p>
                <p className="text-[11px] text-neutral-gray-medium">
                  The initials of your name will be used as your display picture.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-neutral-gray-dark ring-1 ring-neutral-gray-light">
                Guest
              </span>
            </div>

            <div>
              <label htmlFor="reviewer-name" className="mb-1.5 block text-xs font-semibold text-neutral-black">
                Your Name <span className="text-brand-red-600">*</span>
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={guestName}
                onChange={(event) => {
                  setGuestName(event.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Adaeze Okonkwo"
                maxLength={80}
                className="w-full rounded-xl border border-neutral-gray-light px-3.5 py-2.5 text-sm text-neutral-black outline-none transition-colors focus:border-brand-red-600 focus:ring-2 focus:ring-brand-red-600/15"
              />
            </div>

            <p className="text-[11px] leading-relaxed text-neutral-gray-medium">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-brand-red-600 hover:underline">
                Log in
              </Link>{' '}
              and your name and profile picture will be added automatically.
            </p>
          </div>
        )}
      </section>

      {/* Star rating */}
      <section>
        <p className="mb-2 text-xs font-semibold text-neutral-black">
          Star Rating <span className="text-brand-red-600">*</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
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
      </section>

      {/* Comment */}
      <section>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="review-comment" className="text-xs font-semibold text-neutral-black">
            Your Comment <span className="text-brand-red-600">*</span>
          </label>
          <span className="text-[11px] text-neutral-gray-medium">{comment.length}/600</span>
        </div>
        <textarea
          id="review-comment"
          rows={5}
          maxLength={600}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            if (error) setError('');
          }}
          placeholder={`Share your experience with ${listing.name}...`}
          className="w-full resize-none rounded-xl border border-neutral-gray-light px-3.5 py-3 text-sm text-neutral-black outline-none transition-colors focus:border-brand-red-600 focus:ring-2 focus:ring-brand-red-600/15"
        />
      </section>

      {error && (
        <p className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}

      <button
        type="submit"
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-red-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-700"
      >
        <Send className="h-4 w-4" /> Submit Review
      </button>
    </form>
  );
}
