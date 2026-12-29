'use client';

import {
  CheckCircle2,
  Clock,
  DollarSign,
  Receipt,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { CheckoutLedgerEntry } from '@/lib/checkoutLedger';
import { formatUsd } from '../format';

interface CheckoutSummaryCardsProps {
  entries: CheckoutLedgerEntry[];
}

export default function CheckoutSummaryCards({ entries }: CheckoutSummaryCardsProps) {
  const sum = (list: CheckoutLedgerEntry[]) => list.reduce((total, entry) => total + entry.amount, 0);
  const pending = entries.filter((entry) => entry.status === 'Pending' || entry.status === 'Processing');
  const paid = entries.filter((entry) => entry.status === 'Paid');
  const failed = entries.filter((entry) => entry.status === 'Failed');

  const cards: {
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    iconCls: string;
    valueCls?: string;
  }[] = [
    {
      label: 'Requests in Batch',
      value: String(entries.length),
      hint: 'Checkout requests submitted',
      icon: Receipt,
      iconCls: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Total Payout Value',
      value: formatUsd(sum(entries)),
      hint: 'Across all requests in this batch',
      icon: DollarSign,
      iconCls: 'bg-green-100 text-green-600',
      valueCls: 'text-green-700',
    },
    {
      label: 'Pending / Processing',
      value: String(pending.length),
      hint: formatUsd(sum(pending)),
      icon: Clock,
      iconCls: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Paid Payouts',
      value: String(paid.length),
      hint: formatUsd(sum(paid)),
      icon: CheckCircle2,
      iconCls: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Failed Payouts',
      value: String(failed.length),
      hint: formatUsd(sum(failed)),
      icon: XCircle,
      iconCls: 'bg-red-100 text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex flex-col items-start rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm"
          >
            <span className={`grid h-10 w-10 place-items-center rounded-lg ${card.iconCls}`}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[11px] font-medium text-neutral-gray-medium">{card.label}</p>
            <p className={`mt-1 w-full break-words text-xl font-bold leading-tight ${card.valueCls || 'text-neutral-black'}`}>
              {card.value}
            </p>
            <p className="mt-1.5 text-[10px] leading-snug text-neutral-gray-medium">{card.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
