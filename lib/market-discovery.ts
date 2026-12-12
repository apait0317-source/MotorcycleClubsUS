import type { ClubDiscovery, ClubKind, RidingActivity } from './types';

export interface PublicComparisonRow {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  profileHref: string;
  facts: ClubDiscovery;
  sources: Partial<Record<keyof ClubDiscovery, { url: string; checkedAt: string }[]>>;
}

export const KIND_LABELS: Record<ClubKind, string> = {
  'traditional-mc': 'Motorcycle club (MC)', 'riding-club': 'Riding club', 'brand-owners': 'Brand / owners group',
  'offroad-racing': 'Off-road / racing club', advocacy: 'Rider advocacy', other: 'Other published kind',
};
export const ACTIVITY_LABELS: Record<RidingActivity, string> = {
  'road-social': 'Road / social riding', touring: 'Touring', 'adventure-dual-sport': 'Adventure / dual-sport',
  'trail-offroad': 'Trail / off-road', racing: 'Racing',
};
export function hasVisitorInformation(facts: ClubDiscovery): boolean {
  return Boolean(facts.contactUrl && (facts.guestParticipation || facts.membershipEligibility || facts.bikeRequirements));
}

// Describe the destination accurately when the path goes through an association or a form.
export function contactLabel(url: string) {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'services.americanmotorcyclist.com') return 'Club contact via AMA';
  if (hostname === 'ecea.org') return 'Club contact via ECEA';
  if (hostname === 'iera22.com') return 'Find the club in the IERA directory';
  if (hostname === 'anyflip.com') return 'Find contacts in the newsletter';
  if (hostname.endsWith('.list-manage.com')) return 'Prospective member mailing list';
  if (hostname === 'www.meetup.com') return 'View group on Meetup';
  if (pathname.toLowerCase().endsWith('.pdf')) return 'Membership form (PDF)';
  return 'Official contact or join page';
}

export const UNKNOWN_FACT = 'Not published in the sources reviewed';

export function filterComparisonRows(rows: PublicComparisonRow[], filters: { kind?: ClubKind; activity?: RidingActivity }): PublicComparisonRow[] {
  return rows.filter(row => (!filters.kind || row.facts.kind === filters.kind)
    && (!filters.activity || row.facts.activities?.includes(filters.activity)));
}

export function comparisonCoverage(rows: PublicComparisonRow[]): { missingKind: number; missingActivities: number } {
  return { missingKind: rows.filter(row => !row.facts.kind).length,
    missingActivities: rows.filter(row => !row.facts.activities?.length).length };
}
