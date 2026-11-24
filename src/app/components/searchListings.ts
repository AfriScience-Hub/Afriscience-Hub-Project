import {
  COMPETITIONS,
  INSTITUTES,
  INNOVATIONS,
  SCIENTISTS,
  SPECIALIST_CENTERS,
} from '@/app/data/mockData';

export interface SearchListing {
  id: string;
  name: string;
  category: string;
  meta: string;
  image: string;
  path: string;
  searchText: string;
}

function buildListing(
  id: string,
  name: string,
  category: string,
  meta: string,
  image: string,
  path: string,
  extra: Array<string | undefined> = [],
): SearchListing {
  return {
    id,
    name,
    category,
    meta,
    image,
    path,
    searchText: [name, category, meta, ...extra].filter(Boolean).join(' ').toLowerCase(),
  };
}

/** Real feature content used by the global search results. */
export const SEARCH_LISTINGS: SearchListing[] = [
  ...INSTITUTES.map((item) => buildListing(
    `institute-${item.id}`,
    item.name,
    'Educational Institutes',
    `${item.type} · ${item.location}`,
    item.image,
    `/institutes/${item.id}`,
    [item.description, item.ownership, item.class],
  )),
  ...SCIENTISTS.map((item) => buildListing(
    `scientist-${item.id}`,
    item.name,
    'Scientists & Technologists',
    `${item.title} · ${item.location}`,
    item.image,
    `/scientists/${item.id}`,
    [item.bio, item.field, ...(item.professions ?? [])],
  )),
  ...SPECIALIST_CENTERS.map((item) => buildListing(
    `center-${item.id}`,
    item.name,
    'Specialist Centers',
    `${item.field} · ${item.location}`,
    item.image,
    `/specialist-centers/${item.id}`,
    [item.description, ...(item.services ?? [])],
  )),
  ...INNOVATIONS.map((item) => buildListing(
    `innovation-${item.id}`,
    item.name,
    'Afro-Innovations',
    `by ${item.creator}`,
    item.image,
    `/innovations/${item.id}`,
    [item.description, ...(item.field ?? []), item.stage],
  )),
  ...COMPETITIONS.map((item) => buildListing(
    `competition-${item.id}`,
    item.title,
    'Competitions',
    `${item.type} · ${item.country}`,
    item.image,
    `/competitions/${item.id}`,
    [item.description, item.introNote],
  )),
];

/** Matches a free-text query against real feature content. */
export function searchListings(query: string, limit = 30): SearchListing[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return SEARCH_LISTINGS
    .filter((item) => terms.every((term) => item.searchText.includes(term)))
    .slice(0, limit);
}
