'use client';

import Link from 'next/link';
import { ClipboardList, Funnel, RotateCcw, Search } from 'lucide-react';
import {
  TRANSACTION_AREAS,
  TRANSACTION_STATUSES,
  TRANSACTION_TYPES,
} from '../data';

export interface FinancialFilterState {
  search: string;
  type: string;
  area: string;
  status: string;
  from: string;
  to: string;
}

export const DEFAULT_FINANCE_FILTERS: FinancialFilterState = {
  search: '',
  type: '',
  area: '',
  status: '',
  from: '',
  to: '',
};

interface FinancialFiltersProps {
  filters: FinancialFilterState;
  /** Number of transactions matching the current filters (including date range). */
  resultCount: number;
  onChange: (patch: Partial<FinancialFilterState>) => void;
  onReset: () => void;
}

const SELECT_CLS =
  'cursor-pointer rounded-lg border border-neutral-gray-light bg-white px-3 py-2 text-xs text-neutral-black outline-none focus:border-brand-red-600';

export default function FinancialFilters({
  filters,
  resultCount,
  onChange,
  onReset,
}: FinancialFiltersProps) {
  const activeCount = [
    filters.search.trim() !== '',
    filters.type !== '',
    filters.area !== '',
    filters.status !== '',
    filters.from !== '',
    filters.to !== '',
  ].filter(Boolean).length;

  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="finance-search" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
            Search
          </label>
          <Search className="pointer-events-none absolute left-3 top-[30px] h-4 w-4 text-neutral-gray-medium" />
          <input
            id="finance-search"
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search by transaction ID, payer, description..."
            className="w-full rounded-lg border border-neutral-gray-light py-2 pl-9 pr-3 text-xs text-neutral-black outline-none focus:border-brand-red-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:flex xl:flex-wrap xl:items-end">
          <div>
            <label htmlFor="finance-type" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
              Transaction Type
            </label>
            <select
              id="finance-type"
              value={filters.type}
              onChange={(event) => onChange({ type: event.target.value })}
              className={`${SELECT_CLS} w-full xl:w-auto`}
            >
              <option value="">All Types</option>
              {TRANSACTION_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finance-area" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
              Finance Area
            </label>
            <select
              id="finance-area"
              value={filters.area}
              onChange={(event) => onChange({ area: event.target.value })}
              className={`${SELECT_CLS} w-full xl:w-auto`}
            >
              <option value="">All Areas</option>
              {TRANSACTION_AREAS.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finance-status" className="mb-1.5 block text-[11px] font-semibold text-neutral-gray-medium">
              Status
            </label>
            <select
              id="finance-status"
              value={filters.status}
              onChange={(event) => onChange({ status: event.target.value })}
              className={`${SELECT_CLS} w-full xl:w-auto`}
            >
              <option value="">All Statuses</option>
              {TRANSACTION_STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-gray-light pt-3">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-gray-medium">
          <Funnel className="h-3.5 w-3.5" />
          Total Transactions:{' '}
          <span className="font-bold text-neutral-black">{resultCount.toLocaleString('en-US')}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset filters
            </button>
          )}
          <Link
            href="/admin/financial-transactions/checkout-ledger"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy-900 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-brand-navy-800"
          >
            <ClipboardList className="h-3.5 w-3.5" /> Checkout Ledger
          </Link>
        </div>
      </div>
    </div>
  );
}
