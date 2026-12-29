'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft,
  BadgeCheck,
  ClipboardList,
  Download,
  Info,
  Printer,
  X,
} from 'lucide-react';
import {
  PAYOUT_SLOTS,
  localDateKey,
  markCheckoutRequestsPaid,
  readCheckoutLedger,
  subscribeCheckoutLedger,
  type CheckoutLedgerEntry,
  type PayoutSlot,
} from '@/lib/checkoutLedger';
import { formatUsd, formatDateKeyLong, downloadCheckoutLedgerCsv } from './format';
import CheckoutDatePicker from './components/CheckoutDatePicker';
import CheckoutSlotToggle from './components/CheckoutSlotToggle';
import CheckoutSummaryCards from './components/CheckoutSummaryCards';
import CheckoutLedgerTable from './components/CheckoutLedgerTable';
import CheckoutDetailModal from './components/CheckoutDetailModal';

export default function CheckoutLedgerPage() {
  const [entries, setEntries] = useState<CheckoutLedgerEntry[]>([]);
  const [today, setToday] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [activeSlot, setActiveSlot] = useState<PayoutSlot>('10am');
  const [selected, setSelected] = useState<CheckoutLedgerEntry | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const now = localDateKey(new Date());
    setToday(now);
    setSelectedDate(now);
    const sync = () => setEntries(readCheckoutLedger());
    sync();
    return subscribeCheckoutLedger(sync);
  }, []);

  const slotMeta = PAYOUT_SLOTS.find((slot) => slot.id === activeSlot) || PAYOUT_SLOTS[0];

  const dayEntries = useMemo(
    () =>
      selectedDate
        ? entries.filter((entry) => localDateKey(entry.requestedAt) === selectedDate)
        : [],
    [entries, selectedDate],
  );

  const slotEntries = useMemo(
    () =>
      dayEntries
        .filter((entry) => entry.slot === activeSlot)
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    [dayEntries, activeSlot],
  );

  const selectedVisible = useMemo(
    () =>
      slotEntries.filter((entry) => entry.status !== 'Paid' && selectedIds.has(entry.id)),
    [slotEntries, selectedIds],
  );
  const selectedVisibleIds = selectedVisible.map((entry) => entry.id);
  const selectedTotal = selectedVisible.reduce((sum, entry) => sum + entry.amount, 0);
  const batchTotal = slotEntries.reduce((sum, entry) => sum + entry.amount, 0);

  const handleDateChange = (dateKey: string) => {
    setSelectedDate(dateKey);
    setSelectedIds(new Set());
  };

  const handleSlotChange = (slot: PayoutSlot) => {
    setActiveSlot(slot);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const selectableIds = slotEntries
      .filter((entry) => entry.status !== 'Paid')
      .map((entry) => entry.id);
    const allSelected =
      selectableIds.length > 0 && selectableIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      selectableIds.forEach((id) => {
        if (allSelected) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const markAsPaid = (ids: string[]) => {
    const updated = markCheckoutRequestsPaid(ids);
    if (updated.length === 0) {
      toast.info('Selected checkout requests are already marked as paid.');
      return;
    }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    setSelected((current) => (current && ids.includes(current.id) ? null : current));
    toast.success(
      `${updated.length} checkout request${updated.length === 1 ? '' : 's'} marked as paid.`,
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/admin/financial-transactions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-gray-medium transition-colors hover:text-brand-red-600 print:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Financial Transaction
          </Link>
          <div className="mt-3 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
              <ClipboardList className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-neutral-black">Checkout Ledger</h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-neutral-gray-dark">
            Every checkout request sent from the payout section of user dashboards, grouped into the
            10:00 AM and 2:00 PM payout batches for admin review, payment, and disbursement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark shadow-sm transition-colors hover:bg-neutral-bg-light"
          >
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => downloadCheckoutLedgerCsv(slotEntries, activeSlot)}
            disabled={slotEntries.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Download CSV
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-navy-900/15 bg-brand-navy-900/[0.03] px-4 py-3 text-xs leading-relaxed text-neutral-gray-dark print:hidden">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-navy-900" />
        <p>
          Checkout requests submitted before <span className="font-semibold text-neutral-black">12:00 PM</span>{' '}
          are assigned to the <span className="font-semibold text-neutral-black">10:00 AM</span> payout batch.
          Requests submitted from <span className="font-semibold text-neutral-black">12:00 PM</span> onwards are
          assigned to the <span className="font-semibold text-neutral-black">2:00 PM</span> payout batch. Use the
          date picker to review the batches for any day.
        </p>
      </div>

      <CheckoutDatePicker value={selectedDate} today={today || localDateKey(new Date())} onChange={handleDateChange} />

      <CheckoutSlotToggle active={activeSlot} entries={dayEntries} onChange={handleSlotChange} />

      <CheckoutSummaryCards entries={slotEntries} />

      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-neutral-black">
              {slotMeta.label} Batch
              {selectedDate && (
                <span className="ml-2 text-xs font-semibold text-neutral-gray-medium">
                  {formatDateKeyLong(selectedDate)}
                </span>
              )}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-gray-medium">
              {slotMeta.cutoff} &bull; {slotEntries.length} request
              {slotEntries.length === 1 ? '' : 's'} &bull; {formatUsd(batchTotal)} total
            </p>
          </div>
        </div>

        {selectedVisible.length > 0 && (
          <div className="mb-3 flex flex-col gap-3 rounded-xl border border-brand-navy-900/15 bg-brand-navy-900/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <p className="text-xs font-medium text-neutral-gray-dark">
              <span className="font-bold text-neutral-black">{selectedVisible.length}</span> selected
              &bull; <span className="font-bold text-neutral-black">{formatUsd(selectedTotal)}</span>{' '}
              total
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
              >
                <X className="h-3.5 w-3.5" /> Clear selection
              </button>
              <button
                type="button"
                onClick={() => markAsPaid(selectedVisibleIds)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <BadgeCheck className="h-3.5 w-3.5" /> Mark selected as Paid
              </button>
            </div>
          </div>
        )}

        <CheckoutLedgerTable
          entries={slotEntries}
          selectedIds={selectedIds}
          onView={setSelected}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onMarkPaid={(entry) => markAsPaid([entry.id])}
        />
      </div>

      <CheckoutDetailModal entry={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
