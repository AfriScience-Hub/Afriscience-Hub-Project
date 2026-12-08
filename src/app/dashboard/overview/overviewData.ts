import { Briefcase, GraduationCap, Award, FileText, Globe, Eye, MessageCircle, CalendarCheck, Heart, Star, Share2, HandHeart, Trophy, DollarSign, ShieldCheck, Users, ListChecks } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ProfileState, PersonalInfo, CompletionSection } from '@/store/profileSlice';
import type { WalletInfo } from '@/store/walletSlice';

export interface CompletionCheck {
  label: string;
  done: boolean;
}

export interface ActivityStatCard {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
}

export interface RecentActivityItem {
  id: number;
  icon: LucideIcon;
  text: string;
  time: string;
}

const has = (v: string | null | undefined) => !!v && v.trim().length > 0;

function asPersonal(profile: ProfileState): PersonalInfo | null {
  return profile.personal && typeof profile.personal === 'object' && !Array.isArray(profile.personal) ? profile.personal : null;
}

/** The five summary groups shown under Profile Completion. */
const COMPLETION_GROUPS: Array<{ label: string; keys: string[]; optional?: string[] }> = [
  { label: 'Personal Information', keys: ['profile'] },
  { label: 'Education & Certifications', keys: ['education', 'certificates'], optional: ['certificates'] },
  { label: 'Experience & Skills', keys: ['experiences', 'skills', 'languages', 'portfolio'], optional: ['portfolio'] },
  { label: 'Wallet', keys: ['wallet'] },
  { label: 'System & Security', keys: ['security'] },
];

/**
 * Evaluates one completion group from the API sections. Returns null when the
 * API has no data for any of the group's sections, so the caller can fall back.
 */
function groupFromApi(
  keys: string[],
  optional: string[],
  sections: Record<string, CompletionSection>,
  allDone: boolean,
): boolean | null {
  const optionalSet = new Set(optional);
  let found = false;
  for (const key of keys) {
    const section = sections[key];
    if (!section) continue;
    found = true;
    const done = optionalSet.has(key)
      ? (section.records ?? 0) > 0 || !!section.completed
      : allDone || !!section.completed;
    if (!done) return false;
  }
  return found ? true : null;
}

export function buildSectionChecks(profile: ProfileState, wallet: WalletInfo | null = null): CompletionCheck[] {
  const allDone = profile.completionCompleted || profile.completion >= 100;
  const p = asPersonal(profile);
  const nameSet = has(p?.fullName) || (has(p?.firstname) && has(p?.surname));
  const sections = profile.completionSections && Object.keys(profile.completionSections).length > 0
    ? profile.completionSections
    : null;

  const fallbacks: Record<string, boolean> = {
    'Personal Information': !!p && nameSet,
    'Education & Certifications': profile.education.length > 0 || profile.certs.length > 0,
    'Experience & Skills': profile.experience.length > 0 || profile.skills.length > 0,
    'Wallet': !!wallet,
    'System & Security': !!p,
  };

  return COMPLETION_GROUPS.map((group) => {
    const fromApi = sections ? groupFromApi(group.keys, group.optional ?? [], sections, allDone) : null;
    const done = fromApi === null ? fallbacks[group.label] : fromApi;
    return { label: group.label, done: allDone ? true : done };
  });
}

export const STATS_CARDS: ActivityStatCard[] = [
  { label: 'Total Listings', value: '0', change: '0', icon: ListChecks, color: 'bg-blue-50 border-blue-100' },
  { label: 'Verified Listings', value: '0', change: '0', icon: ShieldCheck, color: 'bg-emerald-50 border-emerald-100' },
  { label: 'Suspended Listings', value: '0', change: '0', icon: Eye, color: 'bg-red-50 border-red-100' },
  { label: 'Completed Bookings', value: '0', change: '0', icon: CalendarCheck, color: 'bg-teal-50 border-teal-100' },
  { label: 'Payout (USD)', value: '$0.00', change: '0', icon: DollarSign, color: 'bg-green-50 border-green-100' },
  { label: 'Average Rating', value: '0.0', change: '0', icon: Star, color: 'bg-amber-50 border-amber-100' },
  { label: 'Reviews', value: '0', change: '0', icon: MessageCircle, color: 'bg-purple-50 border-purple-100' },
  { label: 'Views', value: '0', change: '0', icon: Eye, color: 'bg-sky-50 border-sky-100' },
  { label: 'Likes', value: '0', change: '0', icon: Heart, color: 'bg-pink-50 border-pink-100' },
  { label: 'Shares', value: '0', change: '0', icon: Share2, color: 'bg-indigo-50 border-indigo-100' },
  { label: 'Sponsorship (Years)', value: '0', change: '0', icon: Briefcase, color: 'bg-cyan-50 border-cyan-100' },
  { label: 'Awards Received', value: '0', change: '0', icon: Trophy, color: 'bg-yellow-50 border-yellow-100' },
  { label: 'Donations (USD)', value: '$0.00', change: '0', icon: HandHeart, color: 'bg-rose-50 border-rose-100' },
  { label: 'Volunteer Roles', value: '0', change: '0', icon: Users, color: 'bg-lime-50 border-lime-100' },
];

function toEpoch(input?: string | number | null): number {
  if (input === null || input === undefined || input === '') return 0;
  const n = Number(input);
  const date = Number.isFinite(n) && String(input).trim().length <= 4 ? new Date(n, 0, 1) : new Date(String(input));
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function formatTime(epoch: number): string {
  if (!epoch) return 'Recently';
  return new Date(epoch).toLocaleDateString('en', { month: 'short', year: 'numeric' });
}

export function buildRecentActivities(profile: ProfileState): RecentActivityItem[] {
  const staged: Array<{ icon: LucideIcon; text: string; time: string; sortKey: number }> = [];

  const push = (icon: LucideIcon, text: string, date?: string | number | null) => {
    const epoch = toEpoch(date);
    staged.push({ icon, text, time: formatTime(epoch), sortKey: epoch });
  };

  for (const job of profile.experience) {
    if (!job.role && !job.organization) continue;
    push(Briefcase, `${job.isCurrent ? 'Working' : 'Worked'} at ${job.organization || 'a company'} as ${job.role || 'a role'}`, job.startDate);
  }
  for (const edu of profile.education) {
    if (!edu.institution && !edu.courseOfStudy) continue;
    push(GraduationCap, `Studied ${edu.courseOfStudy || 'a course'} at ${edu.institution || 'an institution'}`, edu.yearOfGraduation);
  }
  for (const cert of profile.certs) {
    if (!cert.title && !cert.issuer) continue;
    push(FileText, `Earned a certificate${cert.title ? ` in ${cert.title}` : ''}${cert.issuer ? ` from ${cert.issuer}` : ''}`, cert.year);
  }
  for (const skill of profile.skills) {
    if (!skill.name) continue;
    push(Award, `Added a new skill: ${skill.name}`);
  }
  for (const lang of profile.languages) {
    if (!lang.language) continue;
    push(Globe, `Added a new language: ${lang.language}`);
  }

  return staged
    .sort((a, b) => b.sortKey - a.sortKey)
    .map((item, index) => ({ ...item, id: index + 1 }));
}