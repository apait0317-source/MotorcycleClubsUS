import type { Club } from './types';

// Explicit allowlist: editorial review metadata must never cross into client props.
export type PublicClub = Pick<Club,
  'place_id' | 'name' | 'reviews' | 'rating' | 'featured_image' | 'main_category' |
  'address' | 'City' | 'State' | 'stateName' | 'slug' | 'images'> & { summary?: string; directoryHref?: string };

// Keep literal matches and also accept "Coast Riders" for "Coast-Riders" or
// "HOG" for "H.O.G.". Punctuation alone must not match every record.
export function matchesName(name: string, query: string): boolean {
  const normalize = (value: string) => value.toLowerCase().replaceAll('.', '').replace(/[-\s]+/g, ' ').trim();
  const term = normalize(query);
  return name.toLowerCase().includes(query.toLowerCase()) || (term.length > 0 && normalize(name).includes(term));
}

// Receives eligible, projected records from the server; imports no private data.
export function filterPublicClubs(clubs: PublicClub[], query: string, stateCode?: string): PublicClub[] {
  const q = query.toLowerCase();
  const state = (stateCode || '').toLowerCase();
  return clubs.filter((club) => (!state || club.State === state) &&
    (matchesName(club.name, q) || [club.City, club.stateName, club.address].some((value) => value.toLowerCase().includes(q))));
}

// A state-scoped lookup always shows every matching name so a saved fragment
// reaches the same entry even after other records are added or reviewed.
export function basicLookup(state: string, slug?: string) {
  return `/search?state=${state}&basic=1${slug ? '#' + slug : ''}`;
}
