'use client';

import { Search } from 'lucide-react';

export interface ScientistFilterState {
  search: string;
  status: string;
  field: string;
  profession: string;
  degree: string;
  service: string;
  country: string;
  rating: string;
  verification: string;
  subscription: string;
  booking: string;
}

export const DEFAULT_SCIENTIST_FILTERS: ScientistFilterState = {
  search: '',
  status: 'All Statuses',
  field: 'All Fields',
  profession: 'All Professions',
  degree: 'All Degrees',
  service: 'All Services',
  country: 'All Countries',
  rating: 'All Ratings',
  verification: 'All Verification',
  subscription: 'All Subscriptions',
  booking: 'All Bookings',
};

export const RATING_OPTIONS = ['All Ratings', '4 - 5', '3 - 4', '1 - 3'];
export const BOOKING_OPTIONS = [
  'All Bookings',
  '1000+ Bookings',
  '500 - 1000 Bookings',
  '100 - 500 Bookings',
  '< 100 Bookings',
];
export const STATUS_OPTIONS = ['All Statuses', 'Live', 'Unpublished'];
export const VERIFICATION_OPTIONS = ['All Verification', 'Verified', 'Unverified'];
export const SUBSCRIPTION_OPTIONS = ['All Subscriptions', 'Pro Plan', 'Free Plan'];

export interface FilterOptions {
  fields: string[];
  professions: string[];
  degrees: string[];
  services: string[];
  countries: string[];
}

interface Props {
  value: ScientistFilterState;
  options: FilterOptions;
  onChange: (patch: Partial<ScientistFilterState>) => void;
}

const selectCls =
  'px-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs cursor-pointer outline-none';

/** Wrap-style search + filter row for the All Scientists table. */
export default function AllScientistsFilters({ value, options, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-gray-medium" />
        <input
          value={value.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by name, field, profession or location..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs focus:ring-2 focus:ring-[#453DD8] outline-none"
        />
      </div>

      <select value={value.status} onChange={(e) => onChange({ status: e.target.value })} className={selectCls} aria-label="Status">
        {STATUS_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select
        value={value.field}
        onChange={(e) => onChange({ field: e.target.value, profession: 'All Professions' })}
        className={selectCls}
        aria-label="Field"
      >
        <option>All Fields</option>
        {options.fields.map((f) => <option key={f}>{f}</option>)}
      </select>

      <select value={value.profession} onChange={(e) => onChange({ profession: e.target.value })} className={selectCls} aria-label="Profession">
        <option>All Professions</option>
        {options.professions.map((p) => <option key={p}>{p}</option>)}
      </select>

      <select value={value.degree} onChange={(e) => onChange({ degree: e.target.value })} className={selectCls} aria-label="Degree">
        <option>All Degrees</option>
        {options.degrees.map((d) => <option key={d}>{d}</option>)}
      </select>

      <select value={value.service} onChange={(e) => onChange({ service: e.target.value })} className={selectCls} aria-label="Service">
        <option>All Services</option>
        {options.services.map((s) => <option key={s}>{s}</option>)}
      </select>

      <select value={value.country} onChange={(e) => onChange({ country: e.target.value })} className={selectCls} aria-label="Country">
        <option>All Countries</option>
        {options.countries.map((c) => <option key={c}>{c}</option>)}
      </select>

      <select value={value.rating} onChange={(e) => onChange({ rating: e.target.value })} className={selectCls} aria-label="Rating">
        {RATING_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.verification} onChange={(e) => onChange({ verification: e.target.value })} className={selectCls} aria-label="Verification">
        {VERIFICATION_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.subscription} onChange={(e) => onChange({ subscription: e.target.value })} className={selectCls} aria-label="Subscription">
        {SUBSCRIPTION_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>

      <select value={value.booking} onChange={(e) => onChange({ booking: e.target.value })} className={selectCls} aria-label="Bookings">
        {BOOKING_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
