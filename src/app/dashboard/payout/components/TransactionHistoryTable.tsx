'use client';

import { Eye } from 'lucide-react';
import RowActionMenu from '@/app/dashboard/components/RowActionMenu';
import { cn } from '@/lib/utils';
import { formatUsd, type PayoutTransaction } from '../data';

interface TransactionHistoryTableProps {
  transactions: PayoutTransaction[];
  onViewDetails: (transaction: PayoutTransaction) => void;
}

const STATUS_TONES: Record<PayoutTransaction['status'], string> = {
  Processing: 'bg-blue-50 text-blue-700 border-blue-200',
  Successful: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-orange-50 text-orange-700 border-orange-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TransactionHistoryTable({
  transactions,
  onViewDetails,
}: TransactionHistoryTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="text-sm font-semibold text-neutral-black">No checkout history yet</p>
        <p className="mt-1 text-xs text-neutral-gray-medium">
          Every checkout you authorize will be recorded here with its status.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead>
          <tr className="border-b border-brand-red-100 bg-brand-red-50/60">
            <th className="px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Checkout Reference ID
            </th>
            <th className="px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Date
            </th>
            <th className="px-6 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
              Amount
            </th>
            <th className="px-6 py-3.5 font-semibold uppercase tracking-wide text-brand-red-700">
              Status
            </th>
            <th className="px-6 py-3.5 text-right font-semibold uppercase tracking-wide text-brand-red-700">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-gray-light/70">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="transition-colors hover:bg-neutral-bg-light/50">
              <td className="px-6 py-4 font-mono font-semibold text-brand-navy-900">{transaction.id}</td>
              <td className="px-6 py-4 text-neutral-gray-dark">{formatDate(transaction.date)}</td>
              <td className="whitespace-nowrap px-6 py-4 text-right font-bold text-neutral-black">
                {formatUsd(transaction.amount)}
              </td>
              <td className="px-6 py-4">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                    STATUS_TONES[transaction.status],
                  )}
                >
                  {transaction.status}
                </span>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <RowActionMenu
                  label={`Actions for ${transaction.id}`}
                  items={[
                    {
                      label: 'View details',
                      icon: <Eye className="h-3.5 w-3.5" />,
                      onClick: () => onViewDetails(transaction),
                    },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
