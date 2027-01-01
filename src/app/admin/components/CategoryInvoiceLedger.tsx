'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import LedgerTable from '@/app/admin/categories/scientists-technologies/invoice-ledger/components/LedgerTable';
import SettleLedgerModal from '@/app/admin/categories/scientists-technologies/invoice-ledger/components/SettleLedgerModal';
import type { InvoiceLedgerRow } from '@/app/admin/categories/scientists-technologies/invoice-ledger/api';
import CategoryInvoiceSettingsCard, { type CategoryInvoiceSettings } from './CategoryInvoiceSettingsCard';

export interface LedgerListing {
  id: string;
  name: string;
  image?: string;
  email?: string;
}

export interface LedgerGroup {
  id: string;
  label: string;
  listings: LedgerListing[];
  settings: CategoryInvoiceSettings;
}

interface Props {
  title: string;
  breadcrumbLabel: string;
  backHref: string;
  entityLabel: string;
  groups: LedgerGroup[];
  /** Show Payment / Settlement / Year filters under the Payment attempts heading. */
  showPaymentFilters?: boolean;
  /** Hide the table's Action column. */
  hideActions?: boolean;
  /** Override the net column heading (e.g. "Center Net"). */
  netLabel?: string;
  /** Render a visible "Settlement" heading after Payment. */
  settlementHeading?: boolean;
}

function buildRows(group: LedgerGroup, vary = false): InvoiceLedgerRow[] {
  const now = new Date();
  return group.listings.map((listing, index) => {
    const gross = 150000 + index * 25000;
    const commission = Math.round(gross * 0.1);
    const net = gross - commission;
    const statuses = ['SUCCESSFUL', 'SUCCESSFUL', 'PENDING', 'EXPIRED', 'SUCCESSFUL'];
    const status = vary ? statuses[index % statuses.length] : 'SUCCESSFUL';
    const settled = status === 'SUCCESSFUL' && (vary ? index % 2 === 0 : index % 3 === 0);
    const pastYear = vary && index % 3 !== 0;
    const created = new Date(now);
    if (pastYear) created.setFullYear(now.getFullYear() - 1);
    created.setDate(created.getDate() - (index + 1));
    const paid = status === 'SUCCESSFUL' ? created.toISOString() : null;
    return {
      id: `ledger-${group.id}-${listing.id}`,
      invoiceId: `INV-${String(index + 1).padStart(4, '0')}`,
      scientistId: listing.id,
      clientId: `client-${index + 1}`,
      provider: index % 2 === 0 ? 'Paystack' : 'Flutterwave',
      reference: `INV-${String(index + 1).padStart(4, '0')}-${listing.id.slice(0, 4).toUpperCase()}`,
      grossAmountMinor: gross * 100,
      grossAmount: gross,
      processingFeeMinor: 0,
      processingFee: 0,
      chargedAmountMinor: gross * 100,
      chargedAmount: gross,
      commissionPercent: group.settings.commissionPercent,
      commissionMinor: commission * 100,
      commission,
      scientistNetMinor: net * 100,
      scientistNet: net,
      currency: 'USD',
      status,
      paidAt: paid,
      settlementStatus: settled ? 'SETTLED' : 'UNSETTLED',
      settledAt: settled ? created.toISOString() : null,
      settledBy: settled ? 'Admin' : null,
      settlementReference: settled ? `STL-${listing.id.slice(0, 4).toUpperCase()}` : null,
      settlementNote: null,
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
      invoice: {
        id: `invoice-${group.id}-${listing.id}`,
        invoiceNumber: `INV-${String(index + 1).padStart(4, '0')}`,
        status: 'PAID',
        totalMinor: gross * 100,
        total: gross,
        currency: 'USD',
      },
      scientist: { id: listing.id, name: listing.name, profileImage: listing.image ?? null },
      client: { id: `client-${index + 1}`, fullName: 'Amina Yusuf', email: listing.email || 'client@example.com' },
    };
  });
}

/** Local invoice ledger used by categories that do not have a ledger endpoint yet. */
export default function CategoryInvoiceLedger({
  title,
  breadcrumbLabel,
  backHref,
  entityLabel,
  groups,
  showPaymentFilters = false,
  hideActions = false,
  netLabel,
  settlementHeading = false,
}: Props) {
  const [activeId, setActiveId] = useState(groups[0]?.id ?? '');
  const [rowsByGroup, setRowsByGroup] = useState<Record<string, InvoiceLedgerRow[]>>(() =>
    Object.fromEntries(groups.map((group) => [group.id, buildRows(group, showPaymentFilters)])),
  );
  const [paymentFilter, setPaymentFilter] = useState('All Payments');
  const [settlementFilter, setSettlementFilter] = useState('All Settlements');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [settingsByGroup, setSettingsByGroup] = useState<Record<string, CategoryInvoiceSettings>>(() =>
    Object.fromEntries(groups.map((group) => [group.id, group.settings])),
  );
  const [settleRow, setSettleRow] = useState<InvoiceLedgerRow | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const group = groups.find((item) => item.id === activeId) ?? groups[0];
  const allRows = group ? rowsByGroup[group.id] ?? [] : [];
  const currentYear = new Date().getFullYear();
  const rows = showPaymentFilters
    ? allRows.filter((row) => {
        const status = String(row.status || '').toUpperCase();
        const settlement = String(row.settlementStatus || '').toUpperCase();
        if (paymentFilter === 'Successful' && status !== 'SUCCESSFUL') return false;
        if (paymentFilter === 'Pending' && status !== 'PENDING') return false;
        if (paymentFilter === 'Expired' && status !== 'EXPIRED') return false;
        if (settlementFilter === 'Settled' && settlement !== 'SETTLED') return false;
        if (settlementFilter === 'Pending' && settlement !== 'UNSETTLED') return false;
        if (yearFilter !== 'All Years') {
          const stamp = row.paidAt || row.createdAt;
          const year = stamp ? new Date(stamp).getFullYear() : null;
          if (yearFilter === 'Current' && year !== currentYear) return false;
          if (yearFilter === 'Past' && year === currentYear) return false;
        }
        return true;
      })
    : allRows;

  const settle = () => {
    if (!settleRow || !group) return;
    setSaving(true);
    setTimeout(() => {
      setRowsByGroup((prev) => ({
        ...prev,
        [group.id]: (prev[group.id] ?? []).map((row) => (
          row.id === settleRow.id
            ? { ...row, settlementStatus: 'SETTLED', settledAt: new Date().toISOString(), settledBy: 'Admin', settlementNote: note.trim() || null }
            : row
        )),
      }));
      setSaving(false);
      setSettleRow(null);
      setNote('');
      toast.success('Payment settled successfully.');
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-4 flex items-center gap-1.5 text-[11px] text-neutral-gray-medium">
            <Link href="/admin/dashboard" className="hover:underline">Dashboard</Link><span>›</span>
            <Link href={backHref} className="hover:underline">{breadcrumbLabel}</Link><span>›</span>
            <span className="text-neutral-black font-medium">Invoice Ledger</span>
          </div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-neutral-black">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><Receipt className="h-5 w-5" /></span>
            {title}
          </h1>
          <p className="mt-1 max-w-2xl text-[11px] text-neutral-gray-dark">
            Track payment attempts and record manual settlements for {entityLabel.toLowerCase()} listings.
          </p>
        </div>
        <Link href={backHref} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-gray-light bg-white px-3.5 py-2 text-xs font-semibold hover:bg-neutral-bg-light">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2 border-b border-neutral-gray-light pb-3">
          {groups.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                activeId === item.id
                  ? 'border-[#453DD8] bg-[#453DD8]/[0.07] text-[#453DD8]'
                  : 'border-neutral-gray-light bg-white text-neutral-gray-medium hover:text-neutral-black'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {group && (
        <CategoryInvoiceSettingsCard
          title={`${group.label} invoice settings`}
          settings={settingsByGroup[group.id] ?? group.settings}
          onSave={(settings) => setSettingsByGroup((prev) => ({ ...prev, [group.id]: settings }))}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
        <div className="border-b border-neutral-gray-light p-4">
          <h2 className="text-sm font-bold text-neutral-black">Payment attempts</h2>
          <p className="mt-0.5 text-[11px] text-neutral-gray-medium">{rows.length} record{rows.length === 1 ? '' : 's'} found.</p>
          {showPaymentFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                aria-label="Payment status"
                className="px-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs cursor-pointer outline-none"
              >
                <option>All Payments</option>
                <option>Successful</option>
                <option>Pending</option>
                <option>Expired</option>
              </select>
              <select
                value={settlementFilter}
                onChange={(e) => setSettlementFilter(e.target.value)}
                aria-label="Settlement status"
                className="px-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs cursor-pointer outline-none"
              >
                <option>All Settlements</option>
                <option>Settled</option>
                <option>Pending</option>
              </select>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Year"
                className="px-3 py-2 rounded-lg border border-neutral-gray-light bg-white text-xs cursor-pointer outline-none"
              >
                <option>All Years</option>
                <option>Past</option>
                <option>Current</option>
              </select>
            </div>
          )}
        </div>
        <LedgerTable
          rows={rows}
          loading={false}
          onSettle={setSettleRow}
          hideActions={hideActions}
          netLabel={netLabel}
          settlementHeading={settlementHeading}
        />
      </div>

      <SettleLedgerModal
        row={settleRow}
        note={note}
        saving={saving}
        entityLabel={entityLabel}
        onNote={setNote}
        onCancel={() => { if (!saving) setSettleRow(null); }}
        onConfirm={settle}
      />
    </div>
  );
}
