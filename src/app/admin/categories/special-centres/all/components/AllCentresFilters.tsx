'use client';

import { Search } from 'lucide-react';
import {
  CENTRE_BOOKING_OPTIONS, CENTRE_RATING_OPTIONS, CENTRE_SUBSCRIPTION_OPTIONS,
  CENTRE_VERIFICATION_OPTIONS,
} from '../../data';

export interface CentreFilterState {
  search: string;
  field: string;
  category: string;
  service: string;
  ownership: string;
  country: string;
  rating: string;
  verification: string;
  subscription: string;
  booking: string;
}

export const DEFAULT_CENTRE_FILTERS: CentreFilterState = {
  search: '',
  field: 'All Fields',
  category: 'All Categories',
  service: 'All Services',
  ownership: 'All Ownership',
  country: 'All Countries',
  rating: 'All Ratings',
  verification: 'All Verifications',
  subscription: 'All Subscriptions',
  booking: 'All Bookings',
};

export interface CentreFilterOptions {
  fields: string[];
  categories: string[];
  services: string[];
  ownerships: string[];
  countries: string[];
}

interface Props {
  value: CentreFilterState;
  options: CentreFilterOptions;
  onChange: (patch: Partial<CentreFilterState>) => void;
}

const selectCls =
  'px-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs cursor-pointer outline-none';

/** Wrap-style search + filter row for the All Centers table. */
export default function AllCentresFilters({ value, options, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-gray-medium" />
        <input
          value={value.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by center name, description, e-mail..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs focus:ring-2 focus:ring-[#453DD8] outline-none"
        />
      </div>

      <select value={value.field} onChange={(e) => onChange({ field: e.target.value })} className={selectCls} aria-label="Field">
        <option>All Fields</option>
        {options.fields.map((f) => <option key={f}>{f}</option>)}
      </select>

      <select value={value.category} onChange={(e) => onChange({ category: e.target.value })} className={selectCls} aria-label="Category">
        <option>All Categories</option>
        {options.categories.map((c) => <option key={c}>{c}</option>)}
      </select>

      <select value={value.service} onChange={(e) => onChange({ service: e.target.value })} className={selectCls} aria-label="Services">
        <option>All Services</option>
        {options.services.map((s) => <option key={s}>{s}</option>)}
      </select>

      <select value={value.ownership} onChange={(e) => onChange({ ownership: e.target.value })} className={selectCls} aria-label="Ownership">
        <option>All Ownership</option>
        {options.ownerships.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.country} onChange={(e) => onChange({ country: e.target.value })} className={selectCls} aria-label="Country">
        <option>All Countries</option>
        {options.countries.map((c) => <option key={c}>{c}</option>)}
      </select>

      <select value={value.rating} onChange={(e) => onChange({ rating: e.target.value })} className={selectCls} aria-label="Rating">
        {CENTRE_RATING_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.verification} onChange={(e) => onChange({ verification: e.target.value })} className={selectCls} aria-label="Verification">
        {CENTRE_VERIFICATION_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.subscription} onChange={(e) => onChange({ subscription: e.target.value })} className={selectCls} aria-label="Subscription">
        {CENTRE_SUBSCRIPTION_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.booking} onChange={(e) => onChange({ booking: e.target.value })} className={selectCls} aria-label="Bookings">
        {CENTRE_BOOKING_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
