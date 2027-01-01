'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Microscope, BadgeCheck, CheckCircle, EyeOff, CalendarCheck, Star, Receipt,
} from 'lucide-react';
import { toast } from 'sonner';
import StatCard from '../components/StatCard';
import CentreDetailModal from '../components/CentreDetailModal';
import { ADMIN_CENTRES, type AdminCentre, type ListingStatus } from '../data';
import AllCentresFilters, {
  DEFAULT_CENTRE_FILTERS, type CentreFilterState,
} from './components/AllCentresFilters';
import AllCentresTable from './components/AllCentresTable';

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

export default function AllCentresPage() {
  const router = useRouter();
  const [records, setRecords] = useState<AdminCentre[]>(() => ADMIN_CENTRES.map((row) => ({ ...row })));
  const [view, setView] = useState<ViewTab>('Live');
  const [filters, setFilters] = useState<CentreFilterState>(DEFAULT_CENTRE_FILTERS);
  const [selected, setSelected] = useState<AdminCentre | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 8;

  const options = useMemo(() => ({
    fields: distinctOptions(records.map((c) => c.field)),
    categories: distinctOptions(records.flatMap((c) => c.categories)),
    services: distinctOptions(records.flatMap((c) => c.services)),
    ownerships: distinctOptions(records.map((c) => c.ownership)),
    countries: distinctOptions(records.map((c) => c.country)),
  }), [records]);

  const updatedRows = useMemo(() => records.filter((r) => r.pendingUpdate), [records]);
  const liveRows = useMemo(
    () => records.filter((r) => r.listingStatus === 'Published' && !r.pendingUpdate),
    [records],
  );
  const unpublishedRows = useMemo(
    () => records.filter((r) => r.listingStatus !== 'Published' && !r.pendingUpdate),
    [records],
  );
  const viewRows = view === 'Live' ? liveRows : view === 'Unpublished' ? unpublishedRows : updatedRows;

  const filtered = useMemo(() => viewRows.filter((r) => {
    if (filters.search) {
      const haystack = `${r.name} ${r.description} ${r.submittedBy} ${r.submitterEmail} ${r.country} ${r.city}`.toLowerCase();
      if (!haystack.includes(filters.search.toLowerCase())) return false;
    }
    if (filters.field !== 'All Fields' && r.field !== filters.field) return false;
    if (filters.category !== 'All Categories' && !r.categories.includes(filters.category)) return false;
    if (filters.service !== 'All Services' && !r.services.includes(filters.service)) return false;
    if (filters.ownership !== 'All Ownership' && r.ownership !== filters.ownership) return false;
    if (filters.country !== 'All Countries' && r.country !== filters.country) return false;
    if (!matchesRating(r.rating, filters.rating)) return false;
    if (filters.verification !== 'All Verifications' && r.verification !== filters.verification) return false;
    if (filters.subscription !== 'All Subscriptions' && r.subscription !== filters.subscription) return false;
    if (!matchesBooking(r.bookings, filters.booking)) return false;
    return true;
  }), [viewRows, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const updateFilters = (patch: Partial<CentreFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const setStatus = (c: AdminCentre, status: ListingStatus) => {
    setRecords((prev) => prev.map((r) => (r.id === c.id ? { ...r, listingStatus: status, pendingUpdate: false } : r)));
    setSelected(null);
    toast.success(`Center ${status.toLowerCase()}`);
  };

  const toggleVerify = (centre: AdminCentre) => {
    const verification: AdminCentre['verification'] = centre.verification === 'Verified' ? 'Unverified' : 'Verified';
    setRecords((prev) => prev.map((r) => (r.id === centre.id ? { ...r, verification } : r)));
    setSelected((prev) => (prev && prev.id === centre.id ? { ...prev, verification } : prev));
    toast.success(verification === 'Verified' ? 'Center verified' : 'Center unverified');
  };

  const tabs: { id: ViewTab; count: number }[] = [
    { id: 'Live', count: liveRows.length },
    { id: 'Unpublished', count: unpublishedRows.length },
    { id: 'Updated', count: updatedRows.length },
  ];

  const stats = [
    { label: 'Total Centers', value: records.length, iconBg: 'bg-purple-100 text-purple-600', icon: <Microscope className="h-4 w-4" /> },
    { label: 'Live', value: liveRows.length, iconBg: 'bg-green-100 text-green-600', icon: <CheckCircle className="h-4 w-4" /> },
    { label: 'Unpublished', value: unpublishedRows.length, iconBg: 'bg-red-100 text-red-600', icon: <EyeOff className="h-4 w-4" /> },
    { label: 'Verified', value: records.filter((r) => r.verification === 'Verified').length, iconBg: 'bg-blue-100 text-blue-600', icon: <BadgeCheck className="h-4 w-4" /> },
    { label: 'Updated', value: updatedRows.length, iconBg: 'bg-amber-100 text-amber-600', icon: <CalendarCheck className="h-4 w-4" /> },
    { label: 'Free Plan', value: records.filter((r) => r.subscription === 'Free Plan').length, iconBg: 'bg-slate-100 text-slate-600', icon: <Star className="h-4 w-4" /> },
    { label: 'Pro Plan', value: records.filter((r) => r.subscription === 'Pro Plan').length, iconBg: 'bg-emerald-100 text-emerald-600', icon: <Star className="h-4 w-4" /> },
    { label: 'Total Bookings', value: records.reduce((sum, r) => sum + r.bookings, 0).toLocaleString(), iconBg: 'bg-cyan-100 text-cyan-600', icon: <CalendarCheck className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-gray-medium mb-4">
            <Link href="/admin/dashboard" className="hover:underline">Dashboard</Link><span>›</span>
            <Link href="/admin/categories/special-centres" className="hover:underline">Special Centres</Link><span>›</span>
            <span className="text-neutral-black font-medium">All Centers</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-black flex items-center gap-2">
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 grid place-items-center"><Microscope className="h-5 w-5" /></span>
            All Specialist Centers
          </h1>
          <p className="text-[11px] text-neutral-gray-dark mt-1">Manage, view and update all specialist center listings on AfriScience Hub.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/admin/categories/special-centres/invoice-ledger" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy-900 text-white text-xs font-semibold hover:bg-brand-navy-800 cursor-pointer">
            <Receipt className="h-4 w-4" /> Invoice Ledger
          </Link>
          <Link href="/admin/categories/special-centres" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-gray-light bg-white text-xs font-semibold hover:bg-neutral-bg-light cursor-pointer">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-4">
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

      <AllCentresFilters value={filters} options={options} onChange={updateFilters} />

      <AllCentresTable
        rows={paginated}
        page={page}
        totalPages={totalPages}
        perPage={perPage}
        totalRecords={records.length}
        count={filtered.length}
        onPage={setPage}
        onView={(r) => setSelected(r)}
        onMessages={(r) => router.push(`/admin/categories/special-centres/messages?centreId=${encodeURIComponent(r.id)}&centreName=${encodeURIComponent(r.name)}`)}
        onVerify={toggleVerify}
        onTogglePublish={setStatus}
      />

      <CentreDetailModal
        centre={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onTogglePublish={(c) => setStatus(c, c.listingStatus === 'Published' ? 'Unpublished' : 'Published')}
        onSave={(updated) => {
          setRecords((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
          setSelected(updated);
          toast.success('Center updated');
        }}
      />
    </div>
  );
}
