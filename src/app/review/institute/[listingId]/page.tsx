'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { ShieldCheck, Star } from 'lucide-react';
import { Avatar } from '@/app/components/Avatar';
import { findReviewListing, type ReviewListing } from '@/app/dashboard/reviews/reviewData';
import InstituteReviewForm from './components/InstituteReviewForm';

export default function InstituteReviewLinkPage() {
  const params = useParams<{ listingId: string }>();
  const listingId = decodeURIComponent(String(params?.listingId || ''));

  const listing: ReviewListing = useMemo(() => {
    const found = findReviewListing(listingId);
    if (found) return found;
    // BACKEND: resolve the listing from the signed review-link token.
    return {
      id: listingId,
      name: 'Educational Institute',
      categoryId: 'institute',
      categoryLabel: 'Educational Institute',
      image: '',
      location: '',
    };
  }, [listingId]);

  return (
    <div className="min-h-screen bg-neutral-bg-light py-8 sm:py-12">
      <div className="container mx-auto max-w-2xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-neutral-gray-light bg-white shadow-sm">
          <div className="border-b border-white/10 bg-gradient-to-br from-brand-navy-900 to-brand-navy-800 px-6 py-6 text-white sm:px-8">
            <div className="flex items-center gap-4">
              <Avatar src={listing.image} name={listing.name} size="xl" className="ring-white/30" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/80">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {listing.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-200">
                    <ShieldCheck className="h-3 w-3" /> Personalised Invite
                  </span>
                </div>
                <h1 className="mt-2 truncate text-xl font-bold sm:text-2xl">{listing.name}</h1>
                <p className="mt-1 text-xs leading-relaxed text-white/65">
                  Share your honest experience to help future students, parents, and partners make informed
                  decisions.
                </p>
              </div>
            </div>
          </div>

          <InstituteReviewForm listing={listing} />
        </div>

        <p className="mt-5 text-center text-[11px] text-neutral-gray-medium">
          This is a personalised review link issued by {listing.name} on AfriScience Hub.
        </p>
      </div>
    </div>
  );
}
