import roster from '@/data/cvma-roster.json';
import { applyReviewedLocation, isReviewedCity } from './club-geography';
import { getStateName } from './utils';
import type { Club } from './types';

export const cvmaCheckedAt = roster.checkedAt;
export const cvmaSources = roster.sources;
const byNumber = new Map(roster.chapters.map(row => [row.number, row]));
if (byNumber.size !== roster.chapters.length) throw new Error('Repeated CVMA chapter number');

export function cvmaListing(club: Club) {
  const number = club.place_id.startsWith('cvma_') && club.name.match(/\b\d+-\d+\b/)?.[0];
  return number ? byNumber.get(number) : undefined;
}

// Keep original chapter IDs, including the city in old deep links. The
// roster supplies the current city for search and display. It does not
// establish an address, guest policy or a venue for a particular meeting.
export function withCvmaRoster(records: Club[]): Club[] {
  const seen = new Set<string>();
  const result = records.map(club => {
    if (!club.place_id.startsWith('cvma_')) return club;
    const row = cvmaListing(club);
    if (!row || club.State !== row.state || seen.has(row.number)) {
      throw new Error('Reconcile CVMA chapter before replacing its listing: ' + club.slug);
    }
    seen.add(row.number);
    const entry = row.website ? { ...club, website: row.website } : club;
    if (row.city.toLowerCase() === club.City.toLowerCase()) return entry;
    return applyReviewedLocation(entry, row);
  });
  for (const row of roster.chapters) {
    if (!cvmaSources[row.page - 1] || !isReviewedCity(row.city, row.state) || !/^\d+-\d+$/.test(row.number)) {
      throw new Error('Invalid national CVMA roster row ' + row.number);
    }
    if (seen.has(row.number)) continue;
    // Rows without a prior import are anchors on the national directory.
    // Never manufacture a local club description or copy a contact.
    const name = 'CVMA Chapter ' + row.number;
    result.push(applyReviewedLocation({
      name, place_id: 'cvma_roster_' + row.number, slug: 'cvma-' + row.number,
      City: row.city, State: row.state, stateName: getStateName(row.state), citySlug: '',
      main_category: 'Veterans Motorcycle club', categories: '', reviews: 0, rating: 0,
      website: row.website ?? '', description: '', address: '', phone: '', featured_image: '',
      link: '', closed_on: '', query: '', 'query-02': '',
    }, row));
  }
  return result;
}
