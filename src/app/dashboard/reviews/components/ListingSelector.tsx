'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Layers } from 'lucide-react';
import { Avatar } from '@/app/components/Avatar';
import { cn } from '@/lib/utils';
import type { ReviewListing } from '../reviewData';

interface ListingSelectorProps {
  listings: ReviewListing[];
  /** `'all'` or a listing id. */
  value: string;
  onChange: (value: string) => void;
}

export default function ListingSelector({ listings, value, onChange }: ListingSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = listings.find((listing) => listing.id === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-80">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-xl border bg-white px-3.5 py-2.5 text-left shadow-sm transition-colors',
          open ? 'border-brand-red-600 ring-2 ring-brand-red-600/15' : 'border-neutral-gray-light hover:border-neutral-gray-medium',
        )}
      >
        {selected ? (
          <Avatar src={selected.image} name={selected.name} size="sm" />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-navy-900 text-white">
            <Layers className="h-4 w-4" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-neutral-black">
            {selected ? selected.name : 'All Listing'}
          </span>
          <span className="block truncate text-[11px] text-neutral-gray-medium">
            {selected ? selected.categoryLabel : `${listings.length} listings`}
          </span>
        </span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-neutral-gray-medium transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-neutral-gray-light bg-white p-1.5 shadow-xl"
        >
          <button
            type="button"
            role="option"
            aria-selected={value === 'all'}
            onClick={() => choose('all')}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
              value === 'all' ? 'bg-brand-red-50' : 'hover:bg-neutral-bg-light',
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-navy-900 text-white">
              <Layers className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-neutral-black">All Listing</span>
              <span className="block text-[11px] text-neutral-gray-medium">View reviews for every listing</span>
            </span>
            {value === 'all' && <Check className="h-4 w-4 shrink-0 text-brand-red-600" />}
          </button>

          <div className="my-1 border-t border-neutral-gray-light" />

          {listings.map((listing) => {
            const active = listing.id === value;
            return (
              <button
                key={listing.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => choose(listing.id)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                  active ? 'bg-brand-red-50' : 'hover:bg-neutral-bg-light',
                )}
              >
                <Avatar src={listing.image} name={listing.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-neutral-black">{listing.name}</span>
                  <span className="block truncate text-[11px] text-neutral-gray-medium">
                    {listing.categoryLabel}{listing.location ? ` • ${listing.location}` : ''}
                  </span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-brand-red-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
