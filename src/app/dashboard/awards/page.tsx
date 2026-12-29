'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Award, MapPin, Calendar, Eye, Trophy, Medal } from 'lucide-react';
import { AWARD_WINNERS, AWARD_YEARS, AWARD_TYPES } from '@/app/data/mockData';
import { cn } from '@/lib/utils';
import { getTypeColor, getTypeIcon, getPositionStyle, getPositionLabel, usesMedal } from '@/app/awards/data';
import { useAuth } from '@/app/context/AuthContext';
import AwardDetailModal from './components/AwardDetailModal';

type AwardWinner = (typeof AWARD_WINNERS)[number];

const USER_AWARD_TEMPLATES: { id: string; year: number }[] = [
  { id: 'award-1', year: 2026 },
  { id: 'award-5', year: 2026 },
  { id: 'award-3', year: 2025 },
  { id: 'award-10', year: 2024 },
];

/**
 * Awards belonging to the signed-in user over time.
 * BACKEND: replace with GET /users/me/awards.
 */
function getUserAwards(userName: string): AwardWinner[] {
  const normalized = userName.trim().toLowerCase();
  const matched = AWARD_WINNERS.filter((award) => award.name.trim().toLowerCase() === normalized);
  if (matched.length > 0) return matched;

  const displayName = userName.trim() || 'Your Account';
  return USER_AWARD_TEMPLATES.flatMap(({ id, year }) => {
    const base = AWARD_WINNERS.find((award) => award.id === id);
    return base ? [{ ...base, id: `${base.id}-user-${year}`, name: displayName, year }] : [];
  });
}

export default function DashboardAwards() {
  const { user } = useAuth();
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedAward, setSelectedAward] = useState<AwardWinner | null>(null);

  const allUserAwards = useMemo(() => getUserAwards(user?.name || ''), [user?.name]);

  const userAwards = useMemo(() => {
    return allUserAwards.filter(a =>
      (!selectedYear || a.year.toString() === selectedYear) &&
      (!selectedType || a.type === selectedType)
    );
  }, [allUserAwards, selectedYear, selectedType]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Award className="h-6 w-6 text-amber-500" />
          <div>
            <h1 className="text-2xl font-bold text-neutral-black">Awards</h1>
            <p className="text-sm text-neutral-gray-medium">All awards received over the years</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="rounded-lg border border-neutral-gray-light text-sm p-2 bg-white focus:ring-1 focus:ring-brand-red-600"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="">All Types</option>
            {AWARD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            className="rounded-lg border border-neutral-gray-light text-sm p-2 bg-white focus:ring-1 focus:ring-brand-red-600"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {AWARD_YEARS.map(y => <option key={y} value={y.toString()}>{y}</option>)}
          </select>
        </div>
      </div>

      {userAwards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Award className="h-16 w-16 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-neutral-black">No awards found</h3>
          <p className="text-slate-500 max-w-sm mt-1">No awards match the selected filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {userAwards.map(award => {
          const TypeIcon = getTypeIcon(award.type);
          const isCompetition = award.type === 'Competitions Award';
          const isMedal = usesMedal(award.type);

          return (
            <div key={award.id} className="p-4 rounded-xl border border-neutral-gray-light bg-white hover:shadow-md hover:border-amber-200 transition-all">
              <div className="flex items-center gap-4">
                <button onClick={() => setSelectedAward(award)} className="relative h-16 w-16 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer">
                  <Image src={award.image} alt={award.name} fill sizes="33vw" className="object-cover" />
                </button>
                <button onClick={() => setSelectedAward(award)} className="flex-1 min-w-0 text-left cursor-pointer">
                  <p className="font-bold text-neutral-black hover:text-brand-red-600 transition-colors">{award.name}</p>
                  <div className="flex items-center gap-2 text-xs text-neutral-gray-medium mt-0.5">
                    <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold", getTypeColor(award.type))}>
                      <TypeIcon className="h-2.5 w-2.5" />{award.type}
                    </span>
                    {isCompetition && award.position && (
                      <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold", getPositionStyle(award.position))}>
                        {getPositionLabel(award.position)}
                      </span>
                    )}
                    <span className="flex items-center gap-0.5"><Calendar className="h-3 w-3" />{award.year}</span>
                    <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" />{award.country}</span>
                  </div>
                </button>
                <button
                  onClick={() => setSelectedAward(award)}
                  className="flex items-center gap-1 text-amber-600 hover:text-amber-700 transition-colors flex-shrink-0 cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span className="text-[11px] font-bold">View Details</span>
                </button>
                <div className="text-amber-500 flex-shrink-0">
                  {isMedal ? <Medal className="h-5 w-5" /> : <Trophy className="h-5 w-5" />}
                </div>
              </div>
            </div>
          );
          })}
        </div>
      )}

      <AwardDetailModal
        award={selectedAward}
        onClose={() => setSelectedAward(null)}
      />
    </div>
  );
}
