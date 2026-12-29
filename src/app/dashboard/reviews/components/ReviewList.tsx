'use client';

import { Star } from 'lucide-react';
import type { ReviewEntry, ReviewListing } from '../reviewData';
import ReviewCard from './ReviewCard';

interface ReviewListProps {
  reviews: ReviewEntry[];
  listings: ReviewListing[];
  showListing?: boolean;
  onRespond: (reviewId: string, text: string) => void;
}

export default function ReviewList({ reviews, listings, showListing, onRespond }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="py-12 text-center">
        <Star className="mx-auto mb-3 h-12 w-12 text-neutral-gray-light" />
        <p className="font-bold text-neutral-black">No reviews yet</p>
        <p className="mt-1 text-sm text-neutral-gray-medium">
          Reviews for this listing will appear here once received.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showListing && (
        <p className="text-xs font-medium text-neutral-gray-medium">
          Showing {reviews.length} review{reviews.length === 1 ? '' : 's'} across all your listings
        </p>
      )}
      {reviews.map((review) => {
        const listingName = listings.find((listing) => listing.id === review.listingId)?.name;
        return (
          <ReviewCard
            key={review.id}
            review={review}
            listingName={listingName}
            showListing={showListing}
            onRespond={onRespond}
          />
        );
      })}
    </div>
  );
}
