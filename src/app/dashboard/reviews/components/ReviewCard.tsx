'use client';

import { useState } from 'react';
import { CheckCircle2, CornerDownRight, MessageSquare, Send, Star } from 'lucide-react';
import { Avatar } from '@/app/components/Avatar';
import { cn } from '@/lib/utils';
import type { ReviewEntry } from '../reviewData';

interface ReviewCardProps {
  review: ReviewEntry;
  listingName?: string;
  showListing?: boolean;
  onRespond: (reviewId: string, text: string) => void;
}

export default function ReviewCard({ review, listingName, showListing, onRespond }: ReviewCardProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || review.response) return;
    onRespond(review.id, trimmed);
    setText('');
    setOpen(false);
  };

  return (
    <article className="rounded-xl border border-neutral-gray-light bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={review.reviewerAvatar} name={review.reviewerName} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-neutral-black">{review.reviewerName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      'h-3 w-3',
                      star <= review.rating ? 'fill-amber-500 text-amber-500' : 'text-neutral-gray-light',
                    )}
                  />
                ))}
              </span>
              <span className="text-[11px] text-neutral-gray-medium">{review.date}</span>
              {!review.isRegistered && (
                <span className="rounded-full bg-neutral-bg-light px-2 py-0.5 text-[10px] font-semibold text-neutral-gray-medium">
                  Guest
                </span>
              )}
              {showListing && listingName && (
                <span className="max-w-full truncate rounded-full bg-brand-navy-900/[0.06] px-2 py-0.5 text-[10px] font-semibold text-brand-navy-900">
                  {listingName}
                </span>
              )}
            </div>
          </div>
        </div>

        {review.response ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" /> Responded
          </span>
        ) : (
          !open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:border-brand-red-200 hover:bg-brand-red-50 hover:text-brand-red-600"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Respond
            </button>
          )
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-neutral-gray-dark">{review.comment}</p>

      {review.response ? (
        <div className="mt-4 rounded-xl border border-brand-navy-900/10 bg-brand-navy-900/[0.03] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-navy-900">
              <CornerDownRight className="h-3.5 w-3.5" /> Your response
            </span>
            <span className="text-[11px] text-neutral-gray-medium">{review.response.date}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-gray-dark">{review.response.text}</p>
          <p className="mt-2.5 text-[11px] text-neutral-gray-medium">You can only respond once to a review thread.</p>
        </div>
      ) : (
        open && (
          <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-2.5 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/50 p-3.5"
          >
            <label htmlFor={`response-${review.id}`} className="block text-xs font-bold text-neutral-black">
              Your response
            </label>
            <textarea
              id={`response-${review.id}`}
              rows={3}
              maxLength={500}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={`Reply to ${review.reviewerName}...`}
              className="w-full resize-none rounded-xl border border-neutral-gray-light bg-white px-3.5 py-2.5 text-sm text-neutral-black outline-none transition-colors focus:border-brand-red-600 focus:ring-2 focus:ring-brand-red-600/15"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-neutral-gray-medium">You can only send one response.</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setText('');
                  }}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-gray-medium transition-colors hover:bg-white hover:text-neutral-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Send response
                </button>
              </div>
            </div>
          </form>
        )
      )}
    </article>
  );
}
