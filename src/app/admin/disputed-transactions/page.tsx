'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Scale, Search } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  formatUsd,
  readDisputes,
  updateDisputeStatus,
  type DisputeRecord,
} from '@/lib/payoutDisputes';
import DisputeDetailModal from './components/DisputeDetailModal';

export default function DisputedTransactionsPage() {
  const [disputes, setDisputes] = useState<DisputeRecord[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<DisputeRecord | null>(null);

  useEffect(() => {
    setDisputes(readDisputes());
  }, []);

  const pendingCount = disputes.filter((item) => item.status === 'Pending Review').length;
  const reviewedCount = disputes.filter((item) => item.status === 'Reviewed').length;
  const totalValue = disputes.reduce((sum, item) => sum + item.jobPrice, 0);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return disputes;
    return disputes.filter((item) =>
      `${item.invoiceTitle} ${item.invoiceNo} ${item.serviceProvider} ${item.client}`
        .toLowerCase()
        .includes(query),
    );
  }, [disputes, search]);

  const handleToggleReviewed = (dispute: DisputeRecord) => {
    const nextStatus = dispute.status === 'Reviewed' ? 'Pending Review' : 'Reviewed';
    setDisputes(updateDisputeStatus(dispute.id, nextStatus));
    setSelected((prev) => (prev && prev.id === dispute.id ? { ...prev, status: nextStatus } : prev));
    toast.success(
      nextStatus === 'Reviewed'
        ? 'Dispute marked as reviewed.'
        : 'Dispute returned to pending review.',
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-black">Disputed Transactions</h1>
          <p className="mt-1 text-sm text-neutral-gray-dark">
            Review payout disputes submitted by service providers.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-gray-medium">Pending Review</p>
          <p className="mt-1 text-2xl font-bold text-orange-600">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-gray-medium">Reviewed</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{reviewedCount}</p>
        </div>
        <div className="rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-gray-medium">Total Disputed Value</p>
          <p className="mt-1 text-2xl font-bold text-neutral-black">{formatUsd(totalValue)}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-gray-medium" />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search disputes..."
          className="w-full rounded-lg border border-neutral-gray-light py-2 pl-10 pr-4 text-sm outline-none focus:border-brand-red-600 focus:ring-1 focus:ring-brand-red-600"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-neutral-gray-light bg-neutral-bg-light">
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Invoice</th>
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Service Provider</th>
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Client</th>
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Job Price</th>
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Submitted</th>
                <th className="px-4 py-3 text-left font-medium text-neutral-gray-dark">Status</th>
                <th className="px-4 py-3 text-right font-medium text-neutral-gray-dark">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <Scale className="mx-auto mb-2 h-8 w-8 text-neutral-gray-light" />
                    <p className="text-sm font-semibold text-neutral-black">No disputes submitted</p>
                    <p className="mt-1 text-xs text-neutral-gray-medium">
                      Dispute forms submitted by service providers will appear here for review.
                    </p>
                  </td>
                </tr>
              ) : (
                visible.map((dispute) => (
                  <tr
                    key={dispute.id}
                    className="border-b border-neutral-gray-light last:border-0 hover:bg-neutral-bg-light/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-black">{dispute.invoiceTitle}</p>
                      <p className="font-mono text-[11px] text-brand-navy-900">{dispute.invoiceNo}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-gray-dark">{dispute.serviceProvider}</td>
                    <td className="px-4 py-3 text-neutral-gray-dark">{dispute.client}</td>
                    <td className="px-4 py-3 font-medium text-neutral-black">{formatUsd(dispute.jobPrice)}</td>
                    <td className="px-4 py-3 text-neutral-gray-dark">
                      {new Date(dispute.submittedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
                          dispute.status === 'Reviewed'
                            ? 'bg-green-50 text-green-600'
                            : 'bg-orange-50 text-orange-600',
                        )}
                      >
                        {dispute.status === 'Reviewed' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {dispute.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(dispute)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-gray-light px-2.5 py-1.5 text-xs font-medium text-neutral-gray-dark hover:bg-neutral-bg-light"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DisputeDetailModal
        dispute={selected}
        onClose={() => setSelected(null)}
        onToggleReviewed={handleToggleReviewed}
      />
    </div>
  );
}
