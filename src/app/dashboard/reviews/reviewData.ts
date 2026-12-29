/**
 * UI-only review data model for the dashboard Reviews page.
 *
 * BACKEND INTEGRATION:
 * - Replace `REVIEW_LISTINGS` with the signed-in user's listings.
 * - Replace `MOCK_REVIEW_ENTRIES` with `GET /reviews?listingId=...`.
 * - POST a response once per thread; the server must reject a second reply.
 * - Generate the personalised Educational Institute link on the backend.
 */

export type ReviewListingCategoryId = 'institute' | 'innovation' | 'scientist' | 'center';

export interface ReviewListing {
  id: string;
  name: string;
  categoryId: ReviewListingCategoryId;
  categoryLabel: string;
  image: string;
  location: string;
}

export interface ReviewResponse {
  text: string;
  date: string;
}

export interface ReviewEntry {
  id: string;
  listingId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  isRegistered: boolean;
  rating: number;
  date: string;
  comment: string;
  response?: ReviewResponse | null;
}

export const REVIEW_LISTINGS: ReviewListing[] = [
  {
    id: 'institute-1',
    name: 'Lagos Science Academy',
    categoryId: 'institute',
    categoryLabel: 'Educational Institute',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=200',
    location: 'Lagos, Nigeria',
  },
  {
    id: 'scientist-1',
    name: 'Dr. Chidi Nnamdi — Soil Scientist',
    categoryId: 'scientist',
    categoryLabel: 'Scientists & Technologists',
    image: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&q=80&w=200',
    location: 'Enugu, Nigeria',
  },
  {
    id: 'center-1',
    name: 'Pan-African Molecular Diagnostics Centre',
    categoryId: 'center',
    categoryLabel: 'Specialist Centers',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=200',
    location: 'Nairobi, Kenya',
  },
  {
    id: 'innovation-1',
    name: 'Solar-Powered Irrigation System',
    categoryId: 'innovation',
    categoryLabel: 'Afro-Innovation',
    image: 'https://images.unsplash.com/photo-1621976360623-e6d4ea676f27?auto=format&fit=crop&q=80&w=200',
    location: 'Accra, Ghana',
  },
];

export const MOCK_REVIEW_ENTRIES: ReviewEntry[] = [
  {
    id: 'rev-1',
    listingId: 'institute-1',
    reviewerName: 'Dr. Wanjiku Muthoni',
    reviewerAvatar: 'https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&q=80&w=100',
    isRegistered: true,
    rating: 5,
    date: '2 days ago',
    comment: 'The STEM outreach programme was well organised and the laboratory facilities are outstanding. Our students came back truly inspired.',
    response: {
      text: 'Thank you so much, Dr. Muthoni. We are delighted the students enjoyed the visit and look forward to hosting your school again.',
      date: '1 day ago',
    },
  },
  {
    id: 'rev-2',
    listingId: 'institute-1',
    reviewerName: 'Kwame Asante',
    reviewerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100',
    isRegistered: true,
    rating: 4,
    date: '1 week ago',
    comment: 'Excellent science labs and very supportive teachers. The admissions process could be a little faster, but the experience has been great overall.',
  },
  {
    id: 'rev-3',
    listingId: 'institute-1',
    reviewerName: 'Ngozi Eze',
    isRegistered: false,
    rating: 5,
    date: '2 weeks ago',
    comment: 'My daughter joined the holiday coding camp and loved every session. The instructors were patient and encouraging.',
  },
  {
    id: 'rev-4',
    listingId: 'scientist-1',
    reviewerName: 'Amina Bello',
    reviewerAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=100',
    isRegistered: true,
    rating: 5,
    date: '4 days ago',
    comment: 'Dr. Chidi delivered the soil analysis ahead of schedule and explained every recommendation clearly. Highly recommended.',
  },
  {
    id: 'rev-5',
    listingId: 'center-1',
    reviewerName: 'BioHealth Research Lab',
    isRegistered: false,
    rating: 4,
    date: '6 days ago',
    comment: 'The genomic sequencing report was detailed and the team was responsive throughout the project. A reliable diagnostics partner.',
  },
  {
    id: 'rev-6',
    listingId: 'innovation-1',
    reviewerName: 'Amara Okafor',
    reviewerAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=100',
    isRegistered: true,
    rating: 5,
    date: '3 weeks ago',
    comment: 'The solar irrigation system has cut our water pumping costs significantly. Installation was smooth and the support team is excellent.',
  },
];

export function findReviewListing(listingId: string): ReviewListing | null {
  return REVIEW_LISTINGS.find((listing) => listing.id === listingId) ?? null;
}

/** Deterministic, URL-safe token stand-in until the backend issues signed links. */
function linkFingerprint(value: string): string {
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36);
}

export function personalizeReviewToken(listingId: string, ownerKey: string): string {
  return `${linkFingerprint(`${listingId}:${ownerKey}`)}${linkFingerprint(`${ownerKey}:${listingId}`)}`.slice(0, 16);
}

/**
 * Builds the personalised review link for an Educational Institute listing.
 * BACKEND: replace with the signed link returned when a listing is approved.
 */
export function buildInstituteReviewLink(
  listingId: string,
  ownerKey: string,
  origin?: string,
): string {
  const base = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const token = personalizeReviewToken(listingId, ownerKey);
  return `${base}/review/institute/${encodeURIComponent(listingId)}?ref=${token}`;
}

// --- One response per review thread (local UI persistence) -----------------

const RESPONSES_STORAGE_KEY = 'afrisciencehub_review_responses_v1';

export function readReviewResponses(): Record<string, ReviewResponse> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(RESPONSES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, ReviewResponse>) : {};
  } catch {
    return {};
  }
}

export function saveReviewResponse(reviewId: string, text: string): ReviewResponse {
  const response: ReviewResponse = { text: text.trim(), date: 'Just now' };
  if (typeof window !== 'undefined') {
    const next = { ...readReviewResponses(), [reviewId]: response };
    try {
      window.localStorage.setItem(RESPONSES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures; the page state still records the response.
    }
  }
  return response;
}
