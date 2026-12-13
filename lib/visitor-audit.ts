import { isListableClub } from './data';
import { toPublicComparisonRow } from './market-projection';
import { hasGuestInformation, hasVisitorInformation } from './market-discovery';
import type { Club } from './types';

// A work queue, never a publication decision. A missing fact needs research,
// and may stay unknown indefinitely. Ignore dates unrelated to visitor access.
export function visitorAudit(clubs: Club[], today: Date) {
  const cutoff = new Date(today.getTime() - 90 * 86400000).toISOString().slice(0, 10);
  return clubs.filter(isListableClub).map(club => {
    const row = toPublicComparisonRow(club);
    const facts = row?.facts ?? {};
    // Keep the stricter contact + visitor detail measure independent from
    // editorial follow-up. Neither an event partner nor advice counts as a club contact.
    const nextCheck = !row ? 'resolve-hold' : hasVisitorInformation(facts) ? 'monitor'
      : facts.contactUrl ? 'verify-participation' : facts.eventContactUrl ? 'verify-club-beyond-event'
        : 'verify-contact';
    const missing = (['contactUrl', 'guestParticipation', 'activities'] as const).filter(field => !facts[field]);
    const sources = Object.entries(row?.sources ?? {}).flatMap(([field, evidence]) =>
      evidence.map(({ url, checkedAt }) => ({ field, url, checkedAt })));
    const due = sources.filter(source => source.checkedAt <= cutoff);
    return {
      slug: club.slug, city: club.City, state: club.State, held: !row,
      hasVisitorInformation: hasVisitorInformation(facts),
      guestSearchEligible: hasGuestInformation(facts),
      nextCheck,
      missing, due, sources,
      reviewUrls: [...new Set(club.editorial!.evidence.map(source => source.url))],
    };
  }).sort((a, b) => Number(b.due.length > 0) - Number(a.due.length > 0)
    || Number(a.hasVisitorInformation) - Number(b.hasVisitorInformation)
    || a.slug.localeCompare(b.slug));
}

// Shared domains warrant human review. Separate chapters can share a parent site.
export function sharedProfileDomains(clubs: Club[]) {
  const byHost = new Map<string, string[]>();
  for (const club of clubs.filter(isListableClub)) {
    if (!club.website) continue;
    let host: string;
    try {
      host = new URL(club.website).hostname.toLowerCase().replace(/^www\./, '');
    } catch {
      continue;
    }
    if (host) byHost.set(host, [...(byHost.get(host) ?? []), club.slug]);
  }
  return [...byHost].filter(([, slugs]) => slugs.length > 1)
    .map(([host, slugs]) => ({ host, slugs: slugs.sort() })).sort((a, b) => a.host.localeCompare(b.host));
}
