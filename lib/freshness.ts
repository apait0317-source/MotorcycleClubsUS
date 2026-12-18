import { isListableClub } from './data';
import { canOfferLink } from './link-review';
import { toPublicComparisonRow } from './market-projection';
import type { Club, ClubDiscovery } from './types';

const day = 86_400_000;

// A review reminder, never an automatic date change or a claim that facts expired.
// Catch an upcoming dated notice sooner than the usual fee/calendar or prose check.
function nextReview(value: string, field: string, checkedAt: string) {
  // A historical fundraising total in a summary is not a cost to the rider.
  const sensitive = field === 'calendarUrl' || (/\$\s*\d/.test(value) &&
    (field !== 'description' || /\b(fees?|costs?|dues|deposit|price|rate|pay|paid|membership)\b/i.test(value)));
  const checked = Date.parse(checkedAt);
  let due = checked + (sensitive ? 30 : 90) * day;
  let reason = sensitive ? 'calendar or price' : 'routine review';
  for (const [date] of value.matchAll(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d{2}\b/g)) {
    const event = Date.parse(date + ' UTC');
    if (event >= checked && event + day < due) {
      due = event + day;
      reason = 'dated notice';
    }
  }
  return { reviewOn: new Date(due).toISOString().slice(0, 10), reason };
}

export function freshnessQueue(clubs: Club[], today: Date) {
  const asOf = today.toISOString().slice(0, 10);
  const items = clubs.filter(isListableClub).flatMap(club => {
    const row = toPublicComparisonRow(club);
    const fields = Object.entries(row?.sources ?? {}).flatMap(([field, sources]) =>
      sources.map(({ checkedAt, url }) => ({
        field, checkedAt, url, value: String(row?.facts[field as keyof ClubDiscovery] ?? ''),
      })));
    for (const source of club.editorial!.evidence) {
      if (!canOfferLink(source.url)) continue;
      for (const field of source.fields) {
        if (field !== 'description' && field !== 'location' && field !== 'website' && field !== 'phone') continue;
        const value = club.editorial!.changes[field];
        if (value) fields.push({ field, url: source.url, checkedAt: source.checkedAt, value: String(value) });
      }
    }
    return fields.map(({ field, url, checkedAt, value }) => {
      const { reviewOn, reason } = nextReview(value, field, checkedAt);
      return { slug: club.slug, field, url, checkedAt, reason, reviewOn, due: reviewOn <= asOf };
    });
  });
  return items.sort((a, b) => a.reviewOn.localeCompare(b.reviewOn) || a.slug.localeCompare(b.slug));
}
