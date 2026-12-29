import { hasGuestInformation, hasVisitOption, matchesVisit, type PublicComparisonRow } from './market-discovery';
import { RIDING_ACTIVITIES, type RidingActivity } from './types';

export const visitQuestions: Record<RidingActivity, string> = {
  'road-social': 'If I come for the meetup, can I also join the ride? Who sets the pace and where does the group regroup?',
  touring: 'Can I join for one leg? Where can I leave the route, and which overnight bookings would I need to make myself?',
  'adventure-dual-sport': 'How much of the route is unpaved? Is there a bypass for the hardest section, and does the route use public roads?',
  'trail-offroad': 'Is this a trail work day or a ride? Which trailhead, access pass and bike equipment should I plan for?',
  racing: 'Does gate admission include riding? What else do I need for my class, and when do registration and inspection close?',
};

export function activityCoverage(rows: PublicComparisonRow[]) {
  return RIDING_ACTIVITIES.flatMap(activity => {
    const group = rows.filter(row => row.facts.activities?.includes(activity));
    return group.length ? [{ activity, total: group.length,
      guests: group.filter(row => hasGuestInformation(row.facts)).length }] : [];
  });
}

// Prefer a local match, then the most shared activities. A directory city
// is not necessarily the meeting point, so don't infer distance.
export function rideMatch(current: PublicComparisonRow, candidates: PublicComparisonRow[]) {
  // Break equal matches by walking forward from this profile, wrapping
  // at the end. Always choosing the first name repeats one club statewide.
  const after = (row: PublicComparisonRow) => Number(row.slug.localeCompare(current.slug) > 0);
  return candidates.flatMap(row => {
    if (row.slug === current.slug || row.state !== current.state || !hasVisitOption(row.facts)) return [];
    const shared = current.facts.activities?.filter(activity => row.facts.activities?.includes(activity)
      && matchesVisit(row.facts, row.facts.guestScope!, activity));
    return shared?.length ? [{ row, shared, sameCity: row.city.toLowerCase() === current.city.toLowerCase() }] : [];
  }).sort((a, b) => Number(b.sameCity) - Number(a.sameCity)
    || b.shared.length - a.shared.length
    || after(b.row) - after(a.row) || a.row.slug.localeCompare(b.row.slug))[0];
}
