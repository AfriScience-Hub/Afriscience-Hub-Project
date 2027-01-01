'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
  Microscope, MoreHorizontal, LayoutGrid, Settings2, Inbox, Plus,
  Clock, CheckCircle, XCircle, Eye, Share2,
} from 'lucide-react';
import { DonutCard, type Slice } from '../afro-innovations/components/OverviewWidgets';
import CentreRegistrationTrend from './components/CentreRegistrationTrend';
import CentreListCard, { type CentreListRow } from './components/CentreListCard';
import {
  ADMIN_CENTRES, CENTRE_STATS, CENTRE_TRENDS, CENTRE_REGISTRATION_TREND,
  type AdminCentre,
} from './data';

const SLICE_COLORS = ['#453DD8', '#3B82F6', '#22C55E', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#94A3B8'];

const STATUS_COLORS: Record<string, string> = {
  Published: '#3B82F6',
  'Pending Review': '#F59E0B',
  Rejected: '#EF4444',
};

const percentOf = (count: number, total: number) =>
  total > 0 ? ((count / total) * 100).toFixed(1) : '0';

function countSlices(counts: Record<string, number>): { slices: Slice[]; total: number } {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return {
    total,
    slices: Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count], idx) => ({
        name,
        count,
        percent: percentOf(count, total),
        color: SLICE_COLORS[idx % SLICE_COLORS.length],
      })),
  };
}

const countValues = (values: string[]): Record<string, number> =>
  values.filter(Boolean).reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});

const metaOf = (c: AdminCentre) => `${c.field} · ${c.country}`;

const STATUS_SLICES: Slice[] = (['Published', 'Pending Review', 'Rejected'] as const).map((name) => {
  const count = CENTRE_STATS[name === 'Published' ? 'published' : name === 'Pending Review' ? 'pending' : 'rejected'];
  return { name, count, percent: percentOf(count, CENTRE_STATS.total), color: STATUS_COLORS[name] };
});

export default function SpecialCentresPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const fieldChart = useMemo(() => countSlices(countValues(ADMIN_CENTRES.map((c) => c.field))), []);
  const ownershipChart = useMemo(() => countSlices(countValues(ADMIN_CENTRES.map((c) => c.ownership))), []);
  const countryChart = useMemo(() => countSlices(countValues(ADMIN_CENTRES.map((c) => c.country))), []);

  const totalViews = ADMIN_CENTRES.reduce((sum, c) => sum + c.views, 0);
  const totalShares = ADMIN_CENTRES.reduce((sum, c) => sum + c.shares, 0);

  const recent: CentreListRow[] = [...ADMIN_CENTRES]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 5)
    .map((c) => ({ name: c.name, meta: metaOf(c), value: c.submittedOn }));

  const rank = (key: 'rating' | 'bookings' | 'shares', format: (c: AdminCentre) => string): CentreListRow[] =>
    [...ADMIN_CENTRES]
      .sort((a, b) => b[key] - a[key])
      .slice(0, 5)
      .map((c) => ({ name: c.name, meta: metaOf(c), value: format(c) }));

  const listCards = [
    { title: 'Recently Added Centers', viewHref: '/admin/categories/special-centres/all', rows: recent, valueLabel: 'Submitted' },
    { title: 'Top Rated Centers', viewHref: '/admin/categories/special-centres/all', rows: rank('rating', (c) => `${c.rating.toFixed(1)} ★`), valueLabel: 'Rating' },
    { title: 'Top Booked Centers', viewHref: '/admin/categories/special-centres/all', rows: rank('bookings', (c) => c.bookings.toLocaleString()), valueLabel: 'Bookings' },
    { title: 'Top Shared Centers', viewHref: '/admin/categories/special-centres/all', rows: rank('shares', (c) => c.shares.toLocaleString()), valueLabel: 'Shares' },
    {
      title: 'Verified Centers',
      viewHref: '/admin/categories/special-centres/all',
      rows: ADMIN_CENTRES.filter((c) => c.verification === 'Verified').slice(0, 5)
        .map((c) => ({ name: c.name, meta: metaOf(c), value: 'Verified' })),
      valueLabel: 'Verification',
    },
    {
      title: 'New Submissions',
      viewHref: '/admin/categories/special-centres/submissions',
      rows: [...ADMIN_CENTRES].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5)
        .map((c) => ({ name: c.name, meta: metaOf(c), value: c.submittedOn })),
      valueLabel: 'Submitted',
    },
    {
      title: 'Pending Approvals',
      viewHref: '/admin/categories/special-centres/submissions',
      rows: ADMIN_CENTRES.filter((c) => c.status === 'Pending Review')
        .map((c) => ({ name: c.name, meta: metaOf(c), value: c.submittedOn })),
      valueLabel: 'Submitted',
    },
    {
      title: 'Rejected Submissions',
      viewHref: '/admin/categories/special-centres/submissions',
      rows: ADMIN_CENTRES.filter((c) => c.status === 'Rejected')
        .map((c) => ({ name: c.name, meta: metaOf(c), value: c.submittedOn })),
      valueLabel: 'Submitted',
    },
  ];

  const stats = [
    { label: 'Total Centers', value: CENTRE_STATS.total, ...CENTRE_TRENDS.total, iconBg: 'bg-purple-100 text-purple-600', icon: <Microscope className="h-4 w-4" /> },
    { label: 'Published', value: CENTRE_STATS.published, ...CENTRE_TRENDS.published, iconBg: 'bg-green-100 text-green-600', icon: <CheckCircle className="h-4 w-4" /> },
    { label: 'Pending Review', value: CENTRE_STATS.pending, ...CENTRE_TRENDS.pending, iconBg: 'bg-amber-100 text-amber-600', icon: <Clock className="h-4 w-4" /> },
    { label: 'Rejected', value: CENTRE_STATS.rejected, ...CENTRE_TRENDS.rejected, iconBg: 'bg-red-100 text-red-600', icon: <XCircle className="h-4 w-4" /> },
    { label: 'Total Views', value: totalViews.toLocaleString(), ...CENTRE_TRENDS.views, iconBg: 'bg-blue-100 text-blue-600', icon: <Eye className="h-4 w-4" /> },
    { label: 'Total Shares', value: totalShares.toLocaleString(), ...CENTRE_TRENDS.shares, iconBg: 'bg-cyan-100 text-cyan-600', icon: <Share2 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-gray-medium mb-4">
            <span>Dashboard</span><span>/</span><span>Categories</span><span>/</span>
            <span className="text-neutral-black font-medium">Special Centres</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-black flex items-center gap-2">
            <span className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 grid place-items-center">
              <Microscope className="h-5 w-5" />
            </span>
            Specialist Centers
          </h1>
          <p className="text-[11px] text-neutral-gray-dark mt-1">
            Overview of specialist centres across the Afri-Science ecosystem.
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
              <Link href="/admin/categories/special-centres/all" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-[#453DD8]/10 flex items-center justify-center shrink-0"><LayoutGrid className="h-4 w-4 text-[#453DD8]" /></span>
                <span className="text-xs font-semibold text-neutral-black">All Centers</span>
              </Link>
              <Link href="/admin/categories/special-centres/manage-options" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-[#453DD8]/10 flex items-center justify-center shrink-0"><Settings2 className="h-4 w-4 text-[#453DD8]" /></span>
                <span className="text-xs font-semibold text-neutral-black">Manage Options</span>
              </Link>
              <Link href="/admin/categories/special-centres/submissions" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0"><Inbox className="h-4 w-4 text-emerald-600" /></span>
                <span className="text-xs font-semibold text-neutral-black">View Submissions</span>
              </Link>
              <Link href="/admin/categories/special-centres/create" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral-bg-light cursor-pointer">
                <span className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0"><Plus className="h-4 w-4 text-purple-600" /></span>
                <span className="text-xs font-semibold text-neutral-black">Add New Centre</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-neutral-gray-light p-5">
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${stat.iconBg}`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-neutral-black mt-3">{stat.value}</p>
            <p className="text-[11px] text-neutral-gray-medium mt-1">{stat.label}</p>
            <p className={`text-[11px] font-medium mt-1 ${stat.positive ? 'text-green-600' : 'text-red-500'}`}>
              {stat.change} <span className="text-neutral-gray-medium font-normal">vs previous period</span>
            </p>
          </div>
        ))}
      </div>

      <CentreRegistrationTrend data={CENTRE_REGISTRATION_TREND} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <DonutCard
          title="Listings by Field"
          total={fieldChart.total}
          slices={fieldChart.slices}
        />
        <DonutCard
          title="Listing by Ownership"
          total={ownershipChart.total}
          slices={ownershipChart.slices}
        />
        <DonutCard
          title="Listing by Country"
          total={countryChart.total}
          slices={countryChart.slices}
        />
        <DonutCard
          title="Listings by Status"
          total={CENTRE_STATS.total}
          slices={STATUS_SLICES}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {listCards.map((card) => (
          <CentreListCard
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
