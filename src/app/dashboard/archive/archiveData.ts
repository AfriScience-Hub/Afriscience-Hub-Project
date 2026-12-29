import {
  AWARD_WINNERS,
  COMPETITIONS,
  CONCLUDED_VOTING_FINALISTS,
  INNOVATIONS,
  INSTITUTES,
  PARTNERS,
  SCIENTISTS,
  SPECIALIST_CENTERS,
} from '@/app/data/mockData';

export type ArchiveCategoryId =
  | 'institutes'
  | 'scientists'
  | 'centers'
  | 'innovations'
  | 'competitions'
  | 'voting'
  | 'awards'
  | 'sponsors';

export const ARCHIVE_CATEGORIES: { id: ArchiveCategoryId; label: string }[] = [
  { id: 'institutes', label: 'Educational Institutes' },
  { id: 'scientists', label: 'Scientists & Technologists' },
  { id: 'centers', label: 'Specialist Centers' },
  { id: 'innovations', label: 'Afro-Innovations' },
  { id: 'competitions', label: 'Competitions' },
  { id: 'voting', label: 'Voting' },
  { id: 'awards', label: 'Awards' },
  { id: 'sponsors', label: 'Sponsors' },
];

export interface ArchiveItem {
  id: string;
  categoryId: ArchiveCategoryId;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  image?: string;
  logo?: string;
  brandColor?: string;
}

function buildSeeds(): Record<ArchiveCategoryId, ArchiveItem[]> {
  return {
    institutes: INSTITUTES.slice(0, 12).map((item) => ({
      id: `archive-institute-${item.id}`,
      categoryId: 'institutes',
      title: item.name,
      subtitle: item.type,
      meta: item.location,
      href: `/institutes/${item.id}`,
      image: item.image,
    })),
    scientists: SCIENTISTS.slice(0, 12).map((item) => ({
      id: `archive-scientist-${item.id}`,
      categoryId: 'scientists',
      title: item.name,
      subtitle: item.title,
      meta: `${item.field} · ${item.country}`,
      href: `/scientists/${item.id}`,
      image: item.image,
    })),
    centers: SPECIALIST_CENTERS.slice(0, 12).map((item) => ({
      id: `archive-center-${item.id}`,
      categoryId: 'centers',
      title: item.name,
      subtitle: item.field,
      meta: item.location,
      href: `/specialist-centers/${item.id}`,
      image: item.image,
    })),
    innovations: INNOVATIONS.slice(0, 12).map((item) => ({
      id: `archive-innovation-${item.id}`,
      categoryId: 'innovations',
      title: item.name,
      subtitle: item.field.join(', ') || 'Afro-Innovation',
      meta: `${item.stage} · ${item.country}`,
      href: `/innovations/${item.id}`,
      image: item.image,
    })),
    competitions: COMPETITIONS.map((item) => ({
      id: `archive-competition-${item.id}`,
      categoryId: 'competitions',
      title: item.title,
      subtitle: `${item.type} · ${item.category}`,
      meta: `${item.country} · Deadline ${item.deadline}`,
      href: `/competitions/${item.id}`,
      image: item.image,
    })),
    voting: CONCLUDED_VOTING_FINALISTS.map((item) => ({
      id: `archive-voting-${item.id}`,
      categoryId: 'voting',
      title: item.name,
      subtitle: `${item.competition} · ${item.category}`,
      meta: `${item.country} · ${item.votes.toLocaleString()} votes · ${item.concludedDate}`,
      href: '/competitions/pastcompetition',
      image: item.image,
    })),
    awards: AWARD_WINNERS.map((item) => ({
      id: `archive-award-${item.id}`,
      categoryId: 'awards',
      title: item.name,
      subtitle: item.type,
      meta: `${item.country} · ${item.year}`,
      href: `/awards/${item.id}`,
      image: item.image,
    })),
    sponsors: PARTNERS.map((item) => ({
      id: `archive-sponsor-${item.id}`,
      categoryId: 'sponsors',
      title: item.name,
      subtitle: 'Sponsor & Partner',
      meta: 'AfriScience Hub partner network',
      href: '/support/sponsor',
      logo: item.logo,
      brandColor: item.brandColor,
    })),
  };
}

const SEEDS = buildSeeds();

export const SEED_ARCHIVE_ITEMS: ArchiveItem[] = ARCHIVE_CATEGORIES.flatMap(
  (category) => SEEDS[category.id],
);

export function getArchiveCategoryLabel(categoryId: ArchiveCategoryId): string {
  return ARCHIVE_CATEGORIES.find((category) => category.id === categoryId)?.label ?? 'Archive';
}
