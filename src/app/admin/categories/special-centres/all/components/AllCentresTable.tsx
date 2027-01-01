'use client';

import Image from 'next/image';
import {
  MoreVertical, Eye, EyeOff, CheckCircle, BadgeCheck, Clock, XCircle, MessageSquare,
} from 'lucide-react';
import TableActionMenu from '@/app/admin/components/TableActionMenu';
import PagePagination from '../../components/PagePagination';
import SubscriptionBadge from '../../../afro-innovations/components/SubscriptionBadge';
import type { AdminCentre, ListingStatus } from '../../data';

export type CentreDisplayStatus = 'Live' | 'Unpublished' | 'Updated';

export function displayStatus(r: AdminCentre): CentreDisplayStatus {
  if (r.pendingUpdate) return 'Updated';
  return r.listingStatus === 'Published' ? 'Live' : 'Unpublished';
}

const STATUS_TONE: Record<CentreDisplayStatus, string> = {
  Live: 'bg-emerald-50 text-emerald-700',
  Unpublished: 'bg-red-50 text-red-700',
  Updated: 'bg-amber-50 text-amber-700',
};

const VERIFY_TONE: Record<string, string> = {
  Verified: 'bg-blue-50 text-blue-700',
  Pending: 'bg-amber-50 text-amber-700',
  Unverified: 'bg-neutral-100 text-neutral-gray-medium',
};

interface Props {
  rows: AdminCentre[];
  loading?: boolean;
  page: number;
  totalPages: number;
  perPage: number;
  totalRecords: number;
  count: number;
  onPage: (page: number) => void;
  onView: (record: AdminCentre) => void;
  onMessages: (record: AdminCentre) => void;
  onVerify: (record: AdminCentre) => void;
  onTogglePublish: (record: AdminCentre, status: ListingStatus) => void;
}

const thCls = 'text-left px-3 py-2.5 text-xs font-semibold text-neutral-gray-medium whitespace-nowrap';

/** Main All Centers table with status, plan, metrics and row actions. */
export default function AllCentresTable({
  rows, page, totalPages, perPage, totalRecords, count, onPage,
  onView, onMessages, onVerify, onTogglePublish,
}: Props) {
  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[1700px]">
          <thead>
            <tr className="border-b border-neutral-gray-light bg-neutral-bg-light/60">
              <th className={thCls}>Center Name</th>
              <th className={thCls}>Submitted By</th>
              <th className={thCls}>Field</th>
              <th className={thCls}>Category</th>
              <th className={thCls}>Services</th>
              <th className={thCls}>Ownership</th>
              <th className={thCls}>Location</th>
              <th className={thCls}>Subscription</th>
              <th className={thCls}>Rating</th>
              <th className={thCls}>Bookings</th>
              <th className={thCls}>Submitted On</th>
              <th className={thCls}>Published By</th>
              <th className={thCls}>Status</th>
              <th className="text-right px-3 py-2.5 text-xs font-semibold text-neutral-gray-medium whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const status = displayStatus(r);
              return (
                <tr key={r.id} className="border-b border-neutral-gray-light/60 last:border-0 hover:bg-neutral-bg-light/40">
                  <td className="px-3 py-3">
                    <div className="flex gap-3 items-start max-w-[240px]">
                      <div className="relative h-10 w-10 rounded-lg overflow-hidden shrink-0 bg-brand-navy-900">
                        <Image src={r.image} alt={r.name} fill sizes="40px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-neutral-black truncate">{r.name}</p>
                        <p className="text-[11px] text-neutral-gray-medium line-clamp-2">{r.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-xs font-medium text-neutral-black truncate max-w-[160px]">{r.submittedBy || '—'}</p>
                    <p className="text-[11px] text-neutral-gray-medium truncate max-w-[160px]">{r.submitterEmail}</p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 text-purple-700 whitespace-nowrap">{r.field || '—'}</span>
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark max-w-[180px]">
                    <p className="truncate">{r.categories.slice(0, 2).join(', ') || '—'}</p>
                    {r.categories.length > 2 && <p className="text-[11px] text-neutral-gray-medium">+{r.categories.length - 2} more</p>}
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark max-w-[180px]">
                    <p className="truncate">{r.services.slice(0, 2).join(', ') || '—'}</p>
                    {r.services.length > 2 && <p className="text-[11px] text-neutral-gray-medium">+{r.services.length - 2} more</p>}
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark whitespace-nowrap">{r.ownership || '—'}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <p className="text-xs text-neutral-gray-dark">{r.country}</p>
                    <p className="text-[11px] text-neutral-gray-medium">{r.city}</p>
                  </td>
                  <td className="px-3 py-3"><SubscriptionBadge payingUser={r.subscription === 'Pro Plan'} /></td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-black">
                      <span className="text-amber-500">★</span> {r.rating.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-neutral-black whitespace-nowrap">{r.bookings.toLocaleString()}</td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark whitespace-nowrap">
                    {r.submittedOn}<br /><span className="text-[11px] text-neutral-gray-medium">{r.submittedTime}</span>
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark whitespace-nowrap">{r.publishedBy || '—'}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${STATUS_TONE[status]}`}>
                        {status}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${VERIFY_TONE[r.verification] ?? ''}`}>
                        {r.verification === 'Verified' ? <BadgeCheck className="h-3 w-3" /> : r.verification === 'Pending' ? <Clock className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {r.verification}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <TableActionMenu
                      triggerIcon={<MoreVertical className="h-4 w-4 text-neutral-gray-dark" />}
                      items={[
                        { label: 'View Details', icon: <Eye className="h-3.5 w-3.5" />, onClick: () => onView(r) },
                        { label: 'View Messages', icon: <MessageSquare className="h-3.5 w-3.5" />, onClick: () => onMessages(r) },
                        { label: r.verification === 'Verified' ? 'Unverify' : 'Verify', icon: <BadgeCheck className="h-3.5 w-3.5" />, onClick: () => onVerify(r) },
                        ...(r.pendingUpdate
                          ? []
                          : r.listingStatus === 'Published'
                            ? [{ label: 'Unpublish', icon: <EyeOff className="h-3.5 w-3.5" />, onClick: () => onTogglePublish(r, 'Unpublished'), danger: true }]
                            : [{ label: 'Publish', icon: <CheckCircle className="h-3.5 w-3.5" />, onClick: () => onTogglePublish(r, 'Published') }]),
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={14} className="px-3 py-10 text-center text-xs text-neutral-gray-medium">No centers match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <PagePagination page={page} totalPages={totalPages} perPage={perPage} total={totalRecords} count={count} noun="centers" onPage={onPage} />
    </div>
  );
}
