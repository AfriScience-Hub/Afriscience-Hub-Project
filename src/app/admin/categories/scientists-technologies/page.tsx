'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Users, MoreHorizontal, LayoutGrid, Settings2, Inbox, Plus,
  Clock, CheckCircle, XCircle,
} from 'lucide-react';
import {
  DonutCard,
  StatSkeleton,
  ChartSkeleton,
  ListSkeleton,
  type Slice,
} from '../afro-innovations/components/OverviewWidgets';
import ScientistRegistrationTrend from './components/ScientistRegistrationTrend';
import ScientistListCard from './components/ScientistListCard';
import { fetchAdminScientistListings } from './api';
import type { AdminScientist } from './data';

const SLICE_COLORS = ['#453DD8', '#3B82F6', '#22C55E', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#94A3B8'];

const STATUS_COLORS: Record<string, string> = {
  Published: '#3B82F6',
  'Pending Review': '#F59E0B',
  Rejected: '#EF4444',
};

const percentOf = (count: number, total: number) =>
  total > 0 ? ((count / total) * 100).toFixed(1) : '0';

function countSlices(counts: Record<string, number>, total: number): Slice[] {
  return Object.entries(counts).map(([name, count], idx) => ({
    name,
    count,
    percent: percentOf(count, total),
    color: SLICE_COLORS[idx % SLICE_COLORS.length],
  }));
}

const countValues = (values: string[]): Record<string, number> =>
  values.filter(Boolean).reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});

const recordDate = (record: AdminScientist): number => {
  const created = record.createdAt ? Date.parse(record.createdAt) : NaN;
  if (Number.isFinite(created)) return created;
  const submitted = record.submittedOn ? Date.parse(record.submittedOn) : NaN;
  return Number.isFinite(submitted) ? submitted : 0;
};

const rowMeta = (s: AdminScientist) => `${s.field || '—'} · ${s.country || '—'}`;

export default function ScientistsAdminPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [records, setRecords] = useState<AdminScientist[]>([]);
  const [loading, setLoading] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await fetchAdminScientistListings();
        if (!cancelled) setRecords(rows);
      } catch {
        /* keep the overview empty; list pages surface the error */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const total = records.length;

  const statusCounts = useMemo(() => ({
    published: records.filter((r) => r.status === 'Published' || r.status === 'Approved').length,
    pending: records.filter((r) => r.status === 'Pending Review').length,
    rejected: records.filter((r) => r.status === 'Rejected').length,
    adjusted: records.filter((r) => r.status === 'Adjusted').length,
  }), [records]);

  const statusSlices: Slice[] = [
    { name: 'Published', count: statusCounts.published, percent: percentOf(statusCounts.published, total), color: STATUS_COLORS.Published },
    { name: 'Pending Review', count: statusCounts.pending, percent: percentOf(statusCounts.pending, total), color: STATUS_COLORS['Pending Review'] },
    { name: 'Rejected', count: statusCounts.rejected, percent: percentOf(statusCounts.rejected, total), color: STATUS_COLORS.Rejected },
    ...(statusCounts.adjusted > 0
      ? [{ name: 'Adjusted', count: statusCounts.adjusted, percent: percentOf(statusCounts.adjusted, total), color: '#8B5CF6' }]
      : []),
  ];

  const fieldSlices = countSlices(countValues(records.map((r) => r.field)), total);
  const degreeSlices = countSlices(countValues(records.flatMap((r) => r.degrees)), total);
  const countrySlices = countSlices(countValues(records.map((r) => r.country)), total);

  const recentRecords = useMemo(
    () => [...records].sort((a, b) => recordDate(b) - recordDate(a)),
    [records],
  );
  const recent = recentRecords.slice(0, 5).map((s) => ({
    name: s.name,
    meta: rowMeta(s),
    value: s.submittedOn || '—',
  }));
  const topRated = [...records]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5)
    .map((s) => ({ name: s.name, meta: rowMeta(s), value: `${s.rating.toFixed(1)} ★` }));
  const topBooked = [...records]
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5)
    .map((s) => ({ name: s.name, meta: rowMeta(s), value: s.bookings.toLocaleString() }));

  const newSubmissions = recentRecords.slice(0, 5).map((s) => ({
    name: s.name,
    meta: rowMeta(s),
    value: s.submittedOn || '—',
  }));
  const pending = records.filter((s) => s.status === 'Pending Review').map((s) => ({
    name: s.name,
    meta: rowMeta(s),
    value: s.submittedOn || '—',
  }));
  const rejected = records.filter((s) => s.status === 'Rejected').map((s) => ({
    name: s.name,
    meta: rowMeta(s),
    value: s.submittedOn || '—',
  }));

  const registrationTrend = useMemo(() => {
    const dates = records
      .map((r) => (r.createdAt ? new Date(r.createdAt) : null))
      .filter((d): d is Date => !!d && !Number.isNaN(d.getTime()));
    if (dates.length === 0) return [];

    const now = new Date();
    return Array.from({ length: 8 }, (_, index) => {
      const start = new Date(now);
      start.setDate(now.getDate() - (7 - index) * 7);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      return {
        label: start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: dates.filter((date) => date >= start && date < end).length,
      };
    });
  }, [records]);

  const stats = [
    { label: 'Total Scientists', value: total, iconBg: 'bg-purple-100 text-purple-600', icon: <Users className="h-4 w-4" /> },
    { label: 'Published', value: statusCounts.published, iconBg: 'bg-green-100 text-green-600', icon: <CheckCircle className="h-4 w-4" /> },
    { label: 'Pending Review', value: statusCounts.pending, iconBg: 'bg-amber-100 text-amber-600', icon: <Clock className="h-4 w-4" /> },
    { label: 'Rejected', value: statusCounts.rejected, iconBg: 'bg-red-100 text-red-600', icon: <XCircle className="h-4 w-4" /> },
  ];

  const listCards = [
    { title: 'Recently Added Scientists', viewHref: '/admin/categories/scientists-technologies/all', rows: recent, valueLabel: 'Submitted' },
    { title: 'Top Rated Scientists', viewHref: '/admin/categories/scientists-technologies/all', rows: topRated, valueLabel: 'Rating' },
    { title: 'Top Booked Scientists', viewHref: '/admin/categories/scientists-technologies/all', rows: topBooked, valueLabel: 'Bookings' },
    { title: 'New Submissions', viewHref: '/admin/categories/scientists-technologies/submissions', rows: newSubmissions, valueLabel: 'Submitted' },
    { title: 'Pending Approvals', viewHref: '/admin/categories/scientists-technologies/submissions', rows: pending, valueLabel: 'Submitted' },
    { title: 'Rejected Submissions', viewHref: '/admin/categories/scientists-technologies/submissions', rows: rejected, valueLabel: 'Submitted' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-gray-medium mb-4">
            <span>Dashboard</span><span>/</span><span>Categories</span><span>/</span>
            <span className="text-neutral-black font-medium">Scientists &amp; Technologists</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-black flex items-center gap-2">
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 grid place-items-center">
              <Users className="h-5 w-5" />
            </span>
            Scientists &amp; Technologists
          </h1>
          <p className="text-[11px] text-neutral-gray-dark mt-1">
            Overview of scientists and technologists across the AfriScience ecosystem.
          </p>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white border border-neutral-gray-light shadow-sm hover:bg-neutral-bg-light cursor-pointer"
            aria-label="More actions"
          >
            <MoreHorizontal className="h-5 w-5 text-neutral-gray-dark" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-neutral-gray-light rounded-xl shadow-xl py-1.5 z-50 overflow-hidden">
              <Link href="/admin/categories/scientists-technologies/all" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-[#453DD8]/10 flex items-center justify-center shrink-0"><LayoutGrid className="h-4 w-4 text-[#453DD8]" /></span>
                <span className="text-xs font-semibold text-neutral-black">All Scientists</span>
              </Link>
              <Link href="/admin/categories/scientists-technologies/manage-options" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-[#453DD8]/10 flex items-center justify-center shrink-0"><Settings2 className="h-4 w-4 text-[#453DD8]" /></span>
                <span className="text-xs font-semibold text-neutral-black">Manage Options</span>
              </Link>
              <Link href="/admin/categories/scientists-technologies/submissions" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0"><Inbox className="h-4 w-4 text-emerald-600" /></span>
                <span className="text-xs font-semibold text-neutral-black">View Submissions</span>
              </Link>
              <Link href="/admin/categories/scientists-technologies/create" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0"><Plus className="h-4 w-4 text-purple-600" /></span>
                <span className="text-xs font-semibold text-neutral-black">Create Scientist</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-neutral-gray-light p-5">
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${stat.iconBg}`}>{stat.icon}</div>
              <p className="text-2xl font-bold text-neutral-black mt-3">{stat.value}</p>
              <p className="text-[11px] text-neutral-gray-medium mt-1">{stat.label}</p>
            </div>
          ))
        )}
      </div>

      {loading ? (
        <ChartSkeleton />
      ) : (
        <ScientistRegistrationTrend data={registrationTrend} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {loading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <DonutCard title="Listings by Status" total={total} slices={statusSlices} />
            <DonutCard title="Scientists by Field" total={total} slices={fieldSlices} />
            <DonutCard title="Scientists by Degree" total={total} slices={degreeSlices} />
            <DonutCard title="Scientists by Country" total={total} slices={countrySlices} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {loading
          ? listCards.map((card) => (
              <ListSkeleton key={card.title} />
            ))
          : listCards.map((card) => (
              <ScientistListCard
                key={card.title}
                title={card.title}
                viewHref={card.viewHref}
                rows={card.rows}
                valueLabel={card.valueLabel}
              />
            ))}
      </div>
    </div>
  );
}
