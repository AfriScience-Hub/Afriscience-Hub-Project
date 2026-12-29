'use client';

import { RefreshCw, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const MESSAGE_LISTING_FILTERS = [
  { value: 'SCIENTIST_TECHNOLOGIST', label: 'Scientists & Technologists' },
  { value: 'SPECIAL_CENTER', label: 'Specialist Centers' },
  { value: 'AFRO_INNOVATION', label: 'Afro-Innovations' },
] as const;

interface MessagesToolbarProps {
  chatCount: number;
  listingFilter: string;
  searchTerm: string;
  loading: boolean;
  activeId: string | null;
  onFilterChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
}

export default function MessagesToolbar({
  chatCount,
  listingFilter,
  searchTerm,
  loading,
  activeId,
  onFilterChange,
  onSearchChange,
  onRefresh,
}: MessagesToolbarProps) {
  return (
    <div className={cn(
      'flex flex-col gap-2 border-b border-neutral-gray-light bg-gradient-to-r from-brand-red-50/80 to-white px-4 py-3 lg:flex-row lg:items-center lg:justify-between',
      activeId && 'hidden lg:flex',
    )}>
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <span className="whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-red-700 ring-1 ring-brand-red-100">
          {chatCount} chat{chatCount === 1 ? '' : 's'}
        </span>
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full rounded-lg border border-black bg-white py-2 pl-9 pr-3 text-sm text-neutral-black outline-none transition focus:border-brand-red-500 focus:ring-2 focus:ring-brand-red-100"
          />
        </div>
        <select
          id="listing-filter"
          aria-label="Filter by listing type"
          value={listingFilter}
          onChange={(event) => onFilterChange(event.target.value)}
          className="w-full min-w-[190px] rounded-lg border border-brand-navy-900 bg-white px-3 py-2 text-sm font-medium text-neutral-black outline-none transition focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20 sm:w-auto"
        >
          <option value="all">All Listings</option>
          {MESSAGE_LISTING_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-2 self-start rounded-lg border border-brand-red-200 bg-white px-3 py-2 text-xs font-semibold text-brand-red-700 transition hover:bg-brand-red-50 disabled:opacity-50 lg:self-auto"
      >
        <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
        Refresh
      </button>
    </div>
  );
}
