'use client';

import {
  Activity,
  Briefcase,
  Calendar,
  CalendarCheck,
  Clock,
  Star,
  StickyNote,
  Timer,
} from 'lucide-react';
import { cn, formatCount, formatJoinedDate } from '@/lib/utils';
import { Button } from '@/app/components/ui/Button';

interface SidebarProps {
  scientist: any;
  /** Opens the same booking modal as the primary "Book a Service" button. */
  onBookNow?: () => void;
}

const SHORT_DAYS: Record<string, string> = {
  monday: 'Mon',
  tuesday: 'Tues',
  wednesday: 'Wed',
  thursday: 'Thurs',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
};

function shortDay(day: string): string {
  const key = day.trim().toLowerCase();
  return SHORT_DAYS[key] || day.trim();
}

/** "Monday, Tuesday, Wednesday" → "Mon, Tues, Wed"; "Monday - Friday" → "Mon – Fri". */
function formatWorkDays(value?: string): string {
  const raw = (value || '').trim();
  if (!raw) return '';
  const range = raw.split(/\s+[-–—]\s+/).filter(Boolean);
  if (range.length === 2) return `${shortDay(range[0])} – ${shortDay(range[1])}`;
  return raw.split(/\s*,\s*/).filter(Boolean).map(shortDay).join(', ');
}

/** An em dash is shown when the listing genuinely has no value. */
const valueOrDash = (value: unknown): string => {
  if (value === null || value === undefined) return '—';
  const text = String(value).trim();
  return text || '—';
};

export default function Sidebar({ scientist, onBookNow }: SidebarProps) {
  const workDays = formatWorkDays(scientist.availability?.workDays);
  const workHours = (scientist.availability?.time || '').trim();
  const responseTime = (scientist.responseTime || '').trim();
  const notes = (scientist.notes || '').trim();
  const bookings =
    typeof scientist.bookingsCount === 'number' ? formatCount(scientist.bookingsCount) : '';
  const rating = Number(scientist.rating) > 0 ? scientist.rating : '';

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-gray-light self-start lg:sticky lg:top-24">
      <h3 className="text-sm font-bold text-neutral-gray-dark uppercase tracking-wider mb-4">Professional Highlights</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-neutral-gray-medium" /> Status
          </span>
          <span className={cn(
            "px-2 py-0.5 rounded text-xs font-bold tracking-wide border",
            scientist.status === 'Online'
              ? "bg-green-100 text-green-700 border-green-200"
              : "bg-neutral-bg-light text-neutral-gray-dark border-neutral-gray-light"
          )}>
            {valueOrDash(scientist.status)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-neutral-gray-medium" /> Field
          </span>
          <span className="text-sm text-brand-navy-900 font-medium">{valueOrDash(scientist.field)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5 text-neutral-gray-medium" /> Response Time
          </span>
          <span className="text-sm text-brand-navy-900 font-medium">{valueOrDash(responseTime)}</span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <span className="text-sm text-neutral-black flex items-center gap-1.5 shrink-0">
            <Calendar className="h-3.5 w-3.5 text-neutral-gray-medium" /> Work Days
          </span>
          <span className="w-1/2 text-right text-sm text-neutral-gray-dark font-medium leading-snug">
            {valueOrDash(workDays)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-neutral-gray-medium" /> Work Hours
          </span>
          <span className="text-sm text-neutral-gray-dark font-medium">
            {valueOrDash(workHours)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <CalendarCheck className="h-3.5 w-3.5 text-neutral-gray-medium" /> Bookings
          </span>
          <span className="text-sm text-neutral-gray-dark font-medium">{valueOrDash(bookings)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-neutral-gray-medium" /> Joined
          </span>
          <span className="text-sm text-neutral-gray-dark font-medium">
            {formatJoinedDate(scientist.createdAt) || '—'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-black flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 text-neutral-gray-medium" /> Rating
          </span>
          <div className="flex items-center gap-1">
            <Star className={cn("h-3 w-3", rating ? "text-amber-500 fill-current" : "text-neutral-gray-light")} />
            <span className="text-sm font-bold text-neutral-black">{valueOrDash(rating)}</span>
          </div>
        </div>

        {notes && (
          <div className="pt-4 border-t border-neutral-gray-light">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-gray-dark mb-1 flex items-center gap-1.5">
              <StickyNote className="h-3.5 w-3.5 text-neutral-gray-medium" /> Notes
            </p>
            <p className="text-sm leading-relaxed text-neutral-gray-dark whitespace-pre-line">{notes}</p>
          </div>
        )}

        <div className="pt-4 border-t border-neutral-gray-light">
          <Button className="w-full mb-3 bg-brand-navy-900 hover:bg-brand-navy-800" onClick={onBookNow}>
            Book Now
          </Button>
          <p className="text-xs text-neutral-gray-medium text-center">
            Secure payment & verified experts
          </p>
        </div>
      </div>
    </div>
  );
}
