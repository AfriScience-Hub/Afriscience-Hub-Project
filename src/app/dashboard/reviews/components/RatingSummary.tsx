'use client';

import { useMemo } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReviewEntry } from '../reviewData';

interface RatingSummaryProps {
  reviews: ReviewEntry[];
}

export default function RatingSummary({ reviews }: RatingSummaryProps) {
  const totalReviews = reviews.length;
  const averageRating = useMemo(() => {
    if (totalReviews === 0) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
  }, [reviews, totalReviews]);

  const breakdown = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((stars) => {
        const count = reviews.filter((review) => review.rating === stars).length;
        return {
          stars,
          count,
          pct: totalReviews === 0 ? 0 : Math.round((count / totalReviews) * 100),
        };
      }),
    [reviews, totalReviews],
  );

  return (
    <div className="mb-6 flex flex-col gap-6 rounded-xl border border-amber-100 bg-amber-50 p-4 sm:flex-row sm:items-center">
      <div className="text-center sm:min-w-28">
        <p className="text-3xl font-bold text-neutral-black">{averageRating.toFixed(1)}</p>
        <div className="mt-1 flex items-center justify-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={cn(
                'h-4 w-4',
                star <= Math.round(averageRating)
                  ? 'fill-amber-500 text-amber-500'
                  : 'fill-amber-200 text-amber-200',
              )}
            />
          ))}
        </div>
        <p className="mt-1 text-xs text-neutral-gray-medium">
          {totalReviews} review{totalReviews === 1 ? '' : 's'}
        </p>
      </div>

      <div className="flex-1 space-y-1.5">
        {breakdown.map((bar) => (
          <div key={bar.stars} className="flex items-center gap-2">
            <span className="w-3 text-xs text-neutral-gray-medium">{bar.stars}</span>
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-100">
              <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${bar.pct}%` }} />
            </div>
            <span className="w-6 text-right text-xs text-neutral-gray-medium">{bar.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
