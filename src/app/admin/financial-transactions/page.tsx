'use client';

import { useMemo, useState } from 'react';
import { Landmark } from 'lucide-react';
import Pagination from '@/app/admin/components/Pagination';
import FinancialStats from './components/FinancialStats';
import DateRangeFilter from './components/DateRangeFilter';
import FinancialFilters, {
  DEFAULT_FINANCE_FILTERS,
  type FinancialFilterState,
} from './components/FinancialFilters';
import FinancialTable from './components/FinancialTable';
import TransactionDetailModal from './components/TransactionDetailModal';
import {
  TRANSACTIONS,
  computeFinancialStats,
  type PlatformTransaction,
} from './data';

const PER_PAGE = 10;

export default function FinancialTransactionsPage() {
  const [filters, setFilters] = useState<FinancialFilterState>(DEFAULT_FINANCE_FILTERS);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PlatformTransaction | null>(null);

  const updateFilters = (patch: Partial<FinancialFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FINANCE_FILTERS);
    setPage(1);
  };

  // Date range drives the stat cards as well as the table.
  const dateFiltered = useMemo(
    () =>
      TRANSACTIONS.filter((tx) => {
        if (filters.from && tx.date < filters.from) return false;
        if (filters.to && tx.date > filters.to) return false;
        return true;
      }),
    [filters.from, filters.to],
  );

  const stats = useMemo(() => computeFinancialStats(dateFiltered), [dateFiltered]);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return dateFiltered.filter((tx) => {
      if (filters.type && tx.type !== filters.type) return false;
      if (filters.area && tx.area !== filters.area) return false;
      if (filters.status && tx.status !== filters.status) return false;
      if (query) {
        const haystack =
          `${tx.id} ${tx.description} ${tx.counterparty} ${tx.email} ${tx.area} ${tx.type} ${tx.method}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [dateFiltered, filters.search, filters.type, filters.area, filters.status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
              <Landmark className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-neutral-black">Financial Transaction</h1>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-neutral-gray-dark">
            Every payment moving through AfriScience Hub — listing payments, service payments held in
            escrow, donations, adverts, sponsorships, and provider payouts.
          </p>
        </div>
        <DateRangeFilter
          from={filters.from}
          to={filters.to}
          onChange={(patch) => updateFilters(patch)}
        />
      </div>

      <FinancialStats stats={stats} />

      <FinancialFilters
        filters={filters}
        resultCount={filtered.length}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <div>
        <FinancialTable transactions={paginated} onView={setSelected} />
        <div className="overflow-hidden rounded-b-xl border border-t-0 border-neutral-gray-light bg-white">
          <Pagination
            page={safePage}
            totalPages={totalPages}
            shownFrom={filtered.length === 0 ? 0 : (safePage - 1) * PER_PAGE + 1}
            shownTo={Math.min(safePage * PER_PAGE, filtered.length)}
            total={filtered.length}
            noun="transactions"
            onChange={setPage}
          />
        </div>
      </div>

      <TransactionDetailModal transaction={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
