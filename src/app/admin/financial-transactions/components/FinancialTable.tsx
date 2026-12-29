'use client';

import { ArrowDownToLine, ArrowUpFromLine, Eye, Receipt } from 'lucide-react';
import RowActionMenu from '@/app/dashboard/components/RowActionMenu';
import { cn } from '@/lib/utils';
import {
  formatMoney,
  formatTransactionDate,
  formatUsd,
  type PlatformTransaction,
  type TransactionStatus,
  type TransactionType,
} from '../data';

interface FinancialTableProps {
  transactions: PlatformTransaction[];
  onView: (transaction: PlatformTransaction) => void;
}

const TYPE_STYLES: Record<TransactionType, string> = {
  'Listing Payment': 'bg-indigo-50 text-indigo-700',
  'Service Payment': 'bg-blue-50 text-blue-700',
  Donation: 'bg-purple-50 text-purple-700',
  Advertisement: 'bg-amber-50 text-amber-700',
  Sponsorship: 'bg-teal-50 text-teal-700',
  Payout: 'bg-slate-100 text-slate-700',
};

const STATUS_STYLES: Record<TransactionStatus, string> = {
  Completed: 'bg-green-50 text-green-600',
  Pending: 'bg-yellow-50 text-yellow-700',
  Failed: 'bg-red-50 text-red-600',
  Refunded: 'bg-slate-100 text-slate-600',
};

export default function FinancialTable({ transactions, onView }: FinancialTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-gray-light bg-neutral-bg-light">
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Transaction ID</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Type</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Description</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Payer / Payee</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Date</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Amount</th>
              <th className="px-4 py-3 font-medium text-neutral-gray-dark">Status</th>
              <th className="px-4 py-3 text-right font-medium text-neutral-gray-dark">Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <Receipt className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
                  <p className="text-sm font-semibold text-neutral-black">No transactions found</p>
                  <p className="mt-1 text-xs text-neutral-gray-medium">
                    Try adjusting your filters or date range.
                  </p>
                </td>
              </tr>
            ) : (
              transactions.map((tx) => {
                const isOutflow = tx.direction === 'outflow';
                return (
                  <tr
                    key={tx.id}
                    className="border-b border-neutral-gray-light last:border-0 hover:bg-neutral-bg-light/50"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-brand-navy-900">{tx.id}</p>
                      <p className="mt-0.5 text-[10px] text-neutral-gray-medium">{tx.method}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          TYPE_STYLES[tx.type],
                        )}
                      >
                        {isOutflow ? (
                          <ArrowUpFromLine className="h-3 w-3" />
                        ) : (
                          <ArrowDownToLine className="h-3 w-3" />
                        )}
                        {tx.type}
                      </span>
                    </td>
                    <td className="min-w-[220px] px-4 py-3">
                      <p className="text-xs font-medium text-neutral-black">{tx.description}</p>
                      <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{tx.area}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-neutral-black">{tx.counterparty}</p>
                      {tx.email && <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{tx.email}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-neutral-gray-dark">
                      {formatTransactionDate(tx.date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p
                        className={cn(
                          'text-xs font-bold',
                          isOutflow ? 'text-red-600' : 'text-neutral-black',
                        )}
                      >
                        {isOutflow ? '−' : '+'}
                        {formatMoney(tx.amount, tx.currency)}
                      </p>
                      {tx.currency !== 'USD' && (
                        <p className="mt-0.5 text-[10px] text-neutral-gray-medium">
                          ≈ {formatUsd(tx.usd)}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          STATUS_STYLES[tx.status],
                        )}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <RowActionMenu
                        label={`Actions for ${tx.id}`}
                        items={[
                          {
                            label: 'View',
                            icon: <Eye className="h-3.5 w-3.5" />,
                            onClick: () => onView(tx),
                          },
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
