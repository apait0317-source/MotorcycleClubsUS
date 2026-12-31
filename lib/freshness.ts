import { isListableClub } from './data';
import { canOfferLink } from './link-review';
import { toPublicComparisonRow } from './market-projection';
import type { Club, ClubDiscovery } from './types';

const day = 86_400_000;

// Two dates joined by "and" can be separate rides. A range is one event.
// For a month-only notice, flag the month change without assuming a ride date.
const noticeDate = /\b(January|February|March|April|May|June|July|August|September|October|November|December) (?:(\d{1,2})(?:( and |[–—-])(\d{1,2}))?, )?(20\d{2})\b/g;

function* noticeEnds(value: string) {
  for (const [, month, start, separator, end, year] of value.matchAll(noticeDate)) {
    const first = Date.parse(month + ' 1, ' + year + ' UTC');
    const last = Date.UTC(Number(year), new Date(first).getUTCMonth() + 1, 0);
    if (!start) {
      yield last;
      continue;
    }
    if (+start < 1 || (end && +end < +start)) continue;
    const finish = first + (Number(end || start) - 1) * day;
    if (finish > last) continue;
    if (separator === ' and ') yield first + (+start - 1) * day;
    yield finish;
  }
}

// A review reminder, never an automatic date change or a claim that facts expired.
// Catch an upcoming dated notice sooner than the usual fee/calendar or prose check.
function nextReview(value: string, field: string, checkedAt: string) {
  // A historical fundraising total in a summary is not a cost to the rider.
  const sensitive = field === 'calendarUrl' || (/\$\s*\d/.test(value) &&
    (field !== 'description' || /\b(fees?|costs?|dues|deposit|price|rate|pay|paid|membership)\b/i.test(value)));
  const checked = Date.parse(checkedAt);
  let due = checked + (sensitive ? 30 : 90) * day;
  let reason = sensitive ? 'calendar or price' : 'routine review';
  for (const event of noticeEnds(value)) {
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
        if (field !== 'description' && field !== 'location' && field !== 'website' && field !== 'phone' && field !== 'category') continue;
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
