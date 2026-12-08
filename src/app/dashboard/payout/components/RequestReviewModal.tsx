'use client';

import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import type { PayoutJob } from '../data';

interface RequestReviewModalProps {
  job: PayoutJob | null;
  onClose: () => void;
  onSubmit: (job: PayoutJob, rating: number, comment: string) => void;
}

export default function RequestReviewModal({ job, onClose, onSubmit }: RequestReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-gray-light px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-neutral-black">Request a Review</h3>
            <p className="mt-0.5 text-xs text-neutral-gray-medium">{job.jobTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-neutral-gray-medium hover:bg-neutral-bg-light hover:text-neutral-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (rating === 0) return;
            onSubmit(job, rating, comment.trim());
            setRating(0);
            setComment('');
          }}
          className="space-y-4 p-6"
        >
          <p className="text-xs leading-relaxed text-neutral-gray-dark">
            Ask <span className="font-semibold text-neutral-black">{job.clientName}</span> to leave a
            review for this completed job. Rate your own delivery and add a short note for the client.
          </p>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-neutral-black">Your self-rating</p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  onClick={() => setRating(value)}
                  className="cursor-pointer p-0.5"
                >
                  <Star
                    className={`h-6 w-6 ${value <= rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-gray-light'}`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-black">
              Note to Client <span className="font-normal text-neutral-gray-medium">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Thank the client and invite them to share their feedback..."
              className="w-full resize-none rounded-xl border border-neutral-gray-light px-3.5 py-2.5 text-xs text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={rating === 0} className="gap-2 bg-brand-red-600 hover:bg-brand-red-700">
              <Star className="h-4 w-4" /> Send Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
