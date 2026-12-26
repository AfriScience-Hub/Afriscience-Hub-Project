'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Users, CheckCircle, BadgeCheck, Star, CalendarCheck, Receipt, EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';
import StatCard from '../../special-centres/components/StatCard';
import ScientistDetailModal from '../components/ScientistDetailModal';
import UnpublishScientistModal from '../components/UnpublishScientistModal';
import ScientistReasonModal from '../components/ScientistReasonModal';
import { useScientistRowActions } from '../components/useScientistRowActions';
import type { AdminScientist } from '../data';
import {
  fetchAdminScientistListing,
  fetchAdminScientistListings,
  fetchPublicScientistListing,
  fetchPublicScientistListings,
} from '../api';
import AllScientistsFilters, {
  DEFAULT_SCIENTIST_FILTERS,
  type ScientistFilterState,
} from './components/AllScientistsFilters';
import AllScientistsTable, { displayStatus } from './components/AllScientistsTable';

type ViewTab = 'Live' | 'Unpublished' | 'Updated';

const distinctOptions = (values: string[]) => [...new Set(values.filter(Boolean))].sort();

const matchesRating = (rating: number, filter: string) => {
  if (filter === '4 - 5') return rating >= 4 && rating <= 5;
  if (filter === '3 - 4') return rating >= 3 && rating < 4;
  if (filter === '1 - 3') return rating >= 1 && rating < 3;
  return true;
};

const matchesBooking = (bookings: number, filter: string) => {
  if (filter === '1000+ Bookings') return bookings >= 1000;
  if (filter === '500 - 1000 Bookings') return bookings >= 500 && bookings < 1000;
  if (filter === '100 - 500 Bookings') return bookings >= 100 && bookings < 500;
  if (filter === '< 100 Bookings') return bookings < 100;
  return true;
};

export default function AllScientistsPage() {
  const router = useRouter();
  const [records, setRecords] = useState<AdminScientist[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewTab>('Live');
  const [filters, setFilters] = useState<ScientistFilterState>(DEFAULT_SCIENTIST_FILTERS);
  const [selected, setSelected] = useState<AdminScientist | null>(null);
  const [page, setPage] = useState(1);
  const detailRequest = useRef(0);
  const perPage = 8;
  const rowActions = useScientistRowActions(setRecords, () => setSelected(null));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [publicRows, adminRows] = await Promise.all([
          fetchPublicScientistListings(),
          fetchAdminScientistListings(),
        ]);
        if (cancelled) return;
        // Admin rows include pending, rejected and unpublished listings; public
        // rows fill in any live listing missing from the admin response.
        const merged = new Map<string, AdminScientist>();
        adminRows.forEach((row) => merged.set(row.id, row));
        publicRows.forEach((row) => { if (!merged.has(row.id)) merged.set(row.id, row); });
        setRecords([...merged.values()]);
      } catch (e: any) {
        toast.error(e?.message || 'Failed to load scientist listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const countries = useMemo(() => distinctOptions(records.map((r) => r.country)), [records]);
  const fields = useMemo(() => distinctOptions(records.map((r) => r.field)), [records]);
  const allProfessions = useMemo(() => distinctOptions(records.flatMap((r) => r.professions)), [records]);
  const degrees = useMemo(() => distinctOptions(records.flatMap((r) => r.degrees)), [records]);
  const services = useMemo(() => distinctOptions(records.flatMap((r) => r.services)), [records]);

  const professions = filters.field === 'All Fields'
    ? allProfessions
    : distinctOptions(records.filter((r) => r.field === filters.field).flatMap((r) => r.professions));

  const updatedRows = useMemo(
    () => records.filter((r) => String(r.rawStatus || '').toUpperCase() === 'ADJUSTED' || r.pendingUpdate),
    [records],
  );
  const liveRows = useMemo(
    () => records.filter(
      (r) => r.listingStatus === 'Published'
        && !r.pendingUpdate
        && String(r.rawStatus || '').toUpperCase() !== 'ADJUSTED',
    ),
    [records],
  );
  const unpublishedRows = useMemo(
    () => records.filter(
      (r) => r.listingStatus !== 'Published'
        && String(r.rawStatus || '').toUpperCase() !== 'ADJUSTED'
        && !r.pendingUpdate,
    ),
    [records],
  );
  const viewRows = view === 'Live' ? liveRows : view === 'Unpublished' ? unpublishedRows : updatedRows;

  const filtered = useMemo(() => viewRows.filter((r) => {
    const status = displayStatus(r);
    if (filters.status === 'Live' && status !== 'Live') return false;
    if (filters.status === 'Unpublished' && status !== 'Unpublished') return false;
    if (filters.search) {
      const haystack = `${r.honorific ?? ''} ${r.name} ${r.title} ${r.field} ${r.professions.join(' ')} ${r.location}`.toLowerCase();
      if (!haystack.includes(filters.search.toLowerCase())) return false;
    }
    if (filters.field !== 'All Fields' && r.field !== filters.field) return false;
    if (filters.profession !== 'All Professions' && !r.professions.includes(filters.profession)) return false;
    if (filters.degree !== 'All Degrees' && !r.degrees.includes(filters.degree)) return false;
    if (filters.service !== 'All Services' && !r.services.includes(filters.service)) return false;
    if (filters.country !== 'All Countries' && r.country !== filters.country) return false;
    if (!matchesRating(r.rating, filters.rating)) return false;
    if (filters.verification === 'Verified' && r.verification !== 'Verified') return false;
    if (filters.verification === 'Unverified' && r.verification === 'Verified') return false;
    if (filters.subscription !== 'All Subscriptions' && r.subscription !== filters.subscription) return false;
    if (!matchesBooking(r.bookings, filters.booking)) return false;
    return true;
  }), [viewRows, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const updateFilters = (patch: Partial<ScientistFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const openRecord = async (record: AdminScientist) => {
    const request = ++detailRequest.current;
    setSelected(record);
    try {
      const useAdmin = record.listingStatus !== 'Published'
        || String(record.rawStatus || '').toUpperCase() === 'ADJUSTED';
      const detail = useAdmin
        ? await fetchAdminScientistListing(record.id)
        : await fetchPublicScientistListing(record.id);
      if (request !== detailRequest.current) return;
      setSelected(detail);
      setRecords((prev) => prev.map((r) => (r.id === detail.id ? { ...r, ...detail, reason: detail.reason ?? r.reason } : r)));
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load the full listing');
    }
  };

  const tabs: { id: ViewTab; count: number }[] = [
    { id: 'Live', count: liveRows.length },
    { id: 'Unpublished', count: unpublishedRows.length },
    { id: 'Updated', count: updatedRows.length },
  ];

  const stats = [
    { label: 'Total Scientists', value: records.length, iconBg: 'bg-purple-100 text-purple-600', icon: <Users className="h-4 w-4" /> },
    { label: 'Live', value: liveRows.length, iconBg: 'bg-green-100 text-green-600', icon: <CheckCircle className="h-4 w-4" /> },
    { label: 'Unpublished', value: unpublishedRows.length, iconBg: 'bg-red-100 text-red-600', icon: <EyeOff className="h-4 w-4" /> },
    { label: 'Verified', value: records.filter((r) => r.verification === 'Verified').length, iconBg: 'bg-blue-100 text-blue-600', icon: <BadgeCheck className="h-4 w-4" /> },
    { label: 'Updated', value: updatedRows.length, iconBg: 'bg-amber-100 text-amber-600', icon: <CalendarCheck className="h-4 w-4" /> },
    { label: 'Free Plan', value: records.filter((r) => r.subscription === 'Free Plan').length, iconBg: 'bg-slate-100 text-slate-600', icon: <Star className="h-4 w-4" /> },
    { label: 'Pro Plan', value: records.filter((r) => r.subscription === 'Pro Plan').length, iconBg: 'bg-emerald-100 text-emerald-600', icon: <Star className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-gray-medium mb-4">
            <Link href="/admin/dashboard" className="hover:underline">Dashboard</Link><span>›</span>
            <Link href="/admin/categories/scientists-technologies" className="hover:underline">Scientists &amp; Technologists</Link><span>›</span>
            <span className="text-neutral-black font-medium">All Scientists</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-black flex items-center gap-2">
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 grid place-items-center"><Users className="h-5 w-5" /></span>
            All Scientists &amp; Technologists
          </h1>
          <p className="text-[11px] text-neutral-gray-dark mt-1">Manage, view and update all scientist and technologist listings on AfriScience Hub.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/admin/categories/scientists-technologies/invoice-ledger" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy-900 text-white text-xs font-semibold hover:bg-brand-navy-800 cursor-pointer">
            <Receipt className="h-4 w-4" /> Invoice Ledger
          </Link>
          <Link href="/admin/categories/scientists-technologies" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-gray-light bg-white text-xs font-semibold hover:bg-neutral-bg-light cursor-pointer">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} iconBg={s.iconBg} />
        ))}
      </div>

      <div className="flex items-center gap-2 border-b border-neutral-gray-light overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setView(tab.id); setPage(1); }}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              view === tab.id ? 'border-[#453DD8] text-[#453DD8]' : 'border-transparent text-neutral-gray-medium hover:text-neutral-black'
            }`}
          >
            {tab.id} ({tab.count})
          </button>
        ))}
      </div>

      <AllScientistsFilters
        value={filters}
        options={{ fields, professions, degrees, services, countries }}
        onChange={updateFilters}
      />

      <AllScientistsTable
        rows={paginated}
        loading={loading}
        view={view}
        page={page}
        totalPages={totalPages}
        perPage={perPage}
        totalRecords={records.length}
        count={filtered.length}
        onPage={setPage}
        actions={{
          verifyingId: rowActions.verifyingId,
          approvingId: rowActions.approvingId,
          unpublishingId: rowActions.unpublishingId,
          republishingId: rowActions.republishingId,
        }}
        onView={(r) => void openRecord(r)}
        onMessages={(r) => router.push(`/admin/categories/scientists-technologies/messages?scientistId=${encodeURIComponent(r.id)}&scientistName=${encodeURIComponent(r.name)}`)}
        onVerify={(r) => { if (rowActions.verifyingId !== r.id) void rowActions.toggleVerify(r); }}
        onPublish={(r) => { if (!rowActions.approvingId) void rowActions.publishUpdated(r); }}
        onUnpublish={(r) => { if (!rowActions.unpublishingId) rowActions.openUnpublishModal(r); }}
        onReason={(r) => rowActions.openReasonModal(r)}
        onRepublish={(r) => { if (!rowActions.republishingId) void rowActions.republish(r); }}
      />

      {rowActions.unpublishTarget && (
        <UnpublishScientistModal
          name={rowActions.unpublishTarget.name}
          reason={rowActions.unpublishReason}
          busy={rowActions.unpublishingId === rowActions.unpublishTarget.id}
          onReasonChange={rowActions.setUnpublishReason}
          onClose={rowActions.closeUnpublishModal}
          onConfirm={rowActions.unpublish}
        />
      )}

      {rowActions.reasonTarget && (
        <ScientistReasonModal
          name={rowActions.reasonTarget.name}
          reason={rowActions.reasonTarget.reason}
          onClose={rowActions.closeReasonModal}
        />
      )}

      <ScientistDetailModal
        scientist={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onApprove={() => setSelected(null)}
        onReject={() => setSelected(null)}
        onSave={(updated) => {
          setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
          setSelected(updated);
        }}
      />
    </div>
  );
}
