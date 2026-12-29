'use client';

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  HandCoins,
  HeartHandshake,
  Megaphone,
  type LucideIcon,
} from 'lucide-react';
import { formatUsd, type FinancialStats as Stats } from '../data';

interface FinancialStatsProps {
  stats: Stats;
}

export default function FinancialStats({ stats }: FinancialStatsProps) {
  const cards: {
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    iconCls: string;
    valueCls?: string;
  }[] = [
    {
      label: 'Total Inflow',
      value: formatUsd(stats.totalInflow),
      hint: `${stats.inflowCount} completed inflows`,
      icon: ArrowDownToLine,
      iconCls: 'bg-green-100 text-green-600',
      valueCls: 'text-green-700',
    },
    {
      label: 'Service Payments',
      value: formatUsd(stats.servicePayments),
      hint: `${stats.serviceCount} escrow payments`,
      icon: HandCoins,
      iconCls: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Donations',
      value: formatUsd(stats.donations),
      hint: `${stats.donationCount} donations`,
      icon: HeartHandshake,
      iconCls: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Listings & Adverts',
      value: formatUsd(stats.listingAndAdRevenue),
      hint: `${stats.listingAndAdCount} listing, ad & sponsor payments`,
      icon: Megaphone,
      iconCls: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Payouts',
      value: formatUsd(stats.payouts),
      hint: `${stats.payoutCount} provider disbursements`,
      icon: ArrowUpFromLine,
      iconCls: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending / Failed',
      value: formatUsd(stats.pendingAmount),
      hint: `${stats.pendingCount} transactions awaiting resolution`,
      icon: Clock,
      iconCls: 'bg-orange-100 text-orange-600',
      valueCls: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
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
