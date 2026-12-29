'use client';

import { useEffect, useRef } from 'react';
import { BadgeCheck, Eye, Landmark, Receipt, Wallet } from 'lucide-react';
import RowActionMenu from '@/app/dashboard/components/RowActionMenu';
import { cn } from '@/lib/utils';
import type { CheckoutLedgerEntry, CheckoutLedgerStatus } from '@/lib/checkoutLedger';
import {
  formatCheckoutDate,
  formatCheckoutTime,
  formatUsd,
  payoutAccountHolder,
  payoutAccountLabel,
} from '../format';

interface CheckoutLedgerTableProps {
  entries: CheckoutLedgerEntry[];
  selectedIds: Set<string>;
  onView: (entry: CheckoutLedgerEntry) => void;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onMarkPaid: (entry: CheckoutLedgerEntry) => void;
}

const STATUS_STYLES: Record<CheckoutLedgerStatus, string> = {
  Pending: 'bg-yellow-50 text-yellow-700',
  Processing: 'bg-blue-50 text-blue-700',
  Paid: 'bg-emerald-50 text-emerald-700',
  Failed: 'bg-red-50 text-red-600',
};

const CHECKBOX_CLASS =
  'h-4 w-4 cursor-pointer rounded border-neutral-gray-light accent-brand-navy-900 disabled:cursor-not-allowed disabled:opacity-40';

export default function CheckoutLedgerTable({
  entries,
  selectedIds,
  onView,
  onToggleSelect,
  onToggleSelectAll,
  onMarkPaid,
}: CheckoutLedgerTableProps) {
  const selectable = entries.filter((entry) => entry.status !== 'Paid');
  const selectedCount = selectable.filter((entry) => selectedIds.has(entry.id)).length;
  const allSelected = selectable.length > 0 && selectedCount === selectable.length;
  const someSelected = selectedCount > 0 && !allSelected;

  const selectAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someSelected;
  }, [someSelected]);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm print:border-0 print:shadow-none">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1090px] text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-gray-light bg-neutral-bg-light">
              <th className="w-10 px-4 py-3 print:hidden">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allSelected}
                  disabled={selectable.length === 0}
                  onChange={onToggleSelectAll}
                  aria-label="Select all unpaid checkout requests in this batch"
                  className={CHECKBOX_CLASS}
                />
              </th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Checkout ID</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Service Provider</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Payout Account</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Jobs</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Amount (USD)</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Status</th>
              <th className="px-4 py-3 text-right font-medium text-neutral-gray-dark">Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <Receipt className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
                  <p className="text-sm font-semibold text-neutral-black">
                    No checkout requests for this date
                  </p>
                  <p className="mt-1 text-xs text-neutral-gray-medium">
                    Checkout requests from the payout section will appear here when their submission
                    date matches the selected day.
                  </p>
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const isPaid = entry.status === 'Paid';
                const isSelected = selectedIds.has(entry.id) && !isPaid;
                return (
                  <tr
                    key={entry.id}
                    className={cn(
                      'border-b border-neutral-gray-light last:border-0',
                      isSelected ? 'bg-brand-navy-900/[0.035]' : 'hover:bg-neutral-bg-light/50',
                    )}
                  >
                    <td className="w-10 px-4 py-3 print:hidden">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isPaid}
                        onChange={() => onToggleSelect(entry.id)}
                        aria-label={`Select checkout ${entry.id}`}
                        className={CHECKBOX_CLASS}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-brand-navy-900">{entry.id}</p>
                      <p className="mt-0.5 text-[11px] text-neutral-gray-medium">
                        {formatCheckoutDate(entry.requestedAt)} • {formatCheckoutTime(entry.requestedAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold text-neutral-black">{entry.providerName}</p>
                      {entry.providerEmail && (
                        <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{entry.providerEmail}</p>
                      )}
                      <p className="mt-0.5 text-[10px] text-neutral-gray-medium">{entry.category}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                          entry.method === 'ASH Wallet'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-blue-50 text-blue-700',
                        )}
                      >
                        {entry.method === 'ASH Wallet' ? (
                          <Wallet className="h-3 w-3" />
                        ) : (
                          <Landmark className="h-3 w-3" />
                        )}
                        {payoutAccountLabel(entry)}
                      </span>
                      <p className="mt-1 text-[11px] text-neutral-gray-medium">
                        {payoutAccountHolder(entry)}
                      </p>
                    </td>
                    <td className="min-w-[200px] px-4 py-3">
                      <p className="text-xs font-medium text-neutral-black">
                        {entry.jobIds.length} job{entry.jobIds.length === 1 ? '' : 's'}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-neutral-gray-medium">
                        {entry.jobTitle}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-neutral-black">
                      {formatUsd(entry.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          STATUS_STYLES[entry.status],
                        )}
                      >
                        {entry.status}
                      </span>
                      {isPaid && entry.paidAt && (
                        <p className="mt-1 text-[10px] text-neutral-gray-medium">
                          {formatCheckoutDate(entry.paidAt)}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right print:hidden">
                      <RowActionMenu
                        label={`Actions for ${entry.id}`}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye className="h-3.5 w-3.5" />,
                            onClick: () => onView(entry),
                          },
                          ...(!isPaid
                            ? [
                                {
                                  label: 'Mark as Paid',
                                  icon: <BadgeCheck className="h-3.5 w-3.5" />,
                                  onClick: () => onMarkPaid(entry),
                                },
                              ]
                            : []),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
