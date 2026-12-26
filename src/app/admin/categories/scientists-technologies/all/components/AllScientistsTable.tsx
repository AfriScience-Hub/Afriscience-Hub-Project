'use client';

import Image from 'next/image';
import { Star, Loader2 } from 'lucide-react';
import PagePagination from '../../../special-centres/components/PagePagination';
import SubscriptionBadge from '../../../afro-innovations/components/SubscriptionBadge';
import type { AdminScientist } from '../../data';
import ScientistRowActions, { type ScientistTableView } from '../../components/ScientistRowActions';

export type DisplayStatus = 'Live' | 'Unpublished' | 'Adjusted';

export function displayStatus(r: AdminScientist): DisplayStatus {
  if (String(r.rawStatus || '').toUpperCase() === 'ADJUSTED') return 'Adjusted';
  return r.listingStatus === 'Published' ? 'Live' : 'Unpublished';
}

interface Props {
  rows: AdminScientist[];
  loading: boolean;
  view: ScientistTableView;
  page: number;
  totalPages: number;
  perPage: number;
  totalRecords: number;
  count: number;
  onPage: (page: number) => void;
  actions: {
    verifyingId: string | null;
    approvingId: string | null;
    unpublishingId: string | null;
    republishingId: string | null;
  };
  onView: (record: AdminScientist) => void;
  onMessages: (record: AdminScientist) => void;
  onVerify: (record: AdminScientist) => void;
  onPublish: (record: AdminScientist) => void;
  onUnpublish: (record: AdminScientist) => void;
  onReason: (record: AdminScientist) => void;
  onRepublish: (record: AdminScientist) => void;
}

const thCls = 'text-left px-3 py-2.5 text-xs font-semibold text-neutral-gray-medium whitespace-nowrap';

/** Main scientist listings table with status, plan and row actions. */
export default function AllScientistsTable({
  rows, loading, view, page, totalPages, perPage, totalRecords, count, onPage, actions,
  onView, onMessages, onVerify, onPublish, onUnpublish, onReason, onRepublish,
}: Props) {
  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[1500px]">
          <thead>
            <tr className="border-b border-neutral-gray-light bg-neutral-bg-light/60">
              <th className={thCls}>Scientist</th>
              <th className={thCls}>Field</th>
              <th className={thCls}>Profession</th>
              <th className={thCls}>Degree</th>
              <th className={thCls}>Subscription</th>
              <th className={thCls}>Rating</th>
              <th className={thCls}>Location</th>
              <th className={thCls}>Bookings</th>
              <th className={thCls}>Submitted On</th>
              <th className={thCls}>Status</th>
              <th className="text-right px-3 py-2.5 text-xs font-semibold text-neutral-gray-medium whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={11} className="px-3 py-12 text-center">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#453DD8]" />
                  <p className="mt-2 text-xs text-neutral-gray-medium">Loading scientists...</p>
                </td>
              </tr>
            )}
            {!loading && rows.map((r) => {
              const status = displayStatus(r);
              return (
                <tr key={r.id} className="border-b border-neutral-gray-light/60 last:border-0 hover:bg-neutral-bg-light/40">
                  <td className="px-3 py-3">
                    <div className="flex gap-3 items-start max-w-[230px]">
                      <div className="relative h-10 w-10 rounded-lg overflow-hidden shrink-0 bg-brand-navy-900">
                        <Image src={r.image} alt={r.name} fill sizes="40px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-neutral-black truncate">
                          {r.honorific ? `${r.honorific} ` : ''}{r.name}
                        </p>
                        <p className="text-[11px] text-neutral-gray-medium line-clamp-2">{r.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 text-purple-700 whitespace-nowrap">
                      {r.field || '—'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark max-w-[160px]">
                    <p className="truncate">{r.professions[0] || '—'}</p>
                    {r.professions.length > 1 && <p className="text-[11px] text-neutral-gray-medium">+{r.professions.length - 1} more</p>}
                  </td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark whitespace-nowrap">{r.degrees.join(', ') || '—'}</td>
                  <td className="px-3 py-3"><SubscriptionBadge payingUser={r.subscription === 'Pro Plan'} /></td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-black">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-current" /> {r.rating.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <p className="text-xs text-neutral-gray-dark">{r.country || '—'}</p>
                    <p className="text-[11px] text-neutral-gray-medium">{r.city}</p>
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-neutral-black whitespace-nowrap">{r.bookings.toLocaleString()}</td>
                  <td className="px-3 py-3 text-xs text-neutral-gray-dark whitespace-nowrap">
                    {r.submittedOn || '—'}<br />
                    <span className="text-[11px] text-neutral-gray-medium">{r.submittedTime}</span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                          status === 'Live' ? 'bg-emerald-50 text-emerald-700'
                            : status === 'Adjusted' ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}>{status}</span>
                        {r.verification === 'Verified' && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap bg-blue-50 text-blue-700">Verified</span>
                        )}
                      </div>
                      {status === 'Unpublished' && r.reason && (
                        <span className="max-w-[180px] truncate text-[10px] text-neutral-gray-medium" title={r.reason}>
                          {r.reason}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <ScientistRowActions
                      record={r}
                      view={view}
                      verifyingId={actions.verifyingId}
                      approvingId={actions.approvingId}
                      unpublishingId={actions.unpublishingId}
                      republishingId={actions.republishingId}
                      onView={() => onView(r)}
                      onMessages={() => onMessages(r)}
                      onVerify={() => onVerify(r)}
                      onPublish={() => onPublish(r)}
                      onUnpublish={() => onUnpublish(r)}
                      onReason={() => onReason(r)}
                      onRepublish={() => onRepublish(r)}
                    />
                  </td>
                </tr>
              );
            })}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={11} className="px-3 py-10 text-center text-xs text-neutral-gray-medium">
                  No scientists match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <PagePagination
        page={page}
        totalPages={totalPages}
        perPage={perPage}
        total={totalRecords}
        count={count}
        noun="scientists"
        onPage={onPage}
      />
    </div>
  );
}
