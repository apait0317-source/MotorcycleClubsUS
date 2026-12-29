import type { Club, ClubDiscovery } from './types';
import type { PublicComparisonRow } from './market-discovery';
import { approvedDiscoveryFacts } from './enrichment';
import { getClubBySlug, isListableClub } from './data';
import { canOfferLink } from './link-review';
import { markets } from './markets';

// Only this selected provenance crosses into client comparison props.
export function toPublicComparisonRow(club: Club): PublicComparisonRow | undefined {
  if (!isListableClub(club) || markets.some(market => market.heldSlugs.some(slug => getClubBySlug(slug)?.slug === club.slug))) return undefined;
  const facts = approvedDiscoveryFacts(club);
  const sources: PublicComparisonRow['sources'] = {};
  for (const key of Object.keys(facts) as (keyof ClubDiscovery)[]) {
    const value = facts[key];
    if ((key === 'contactUrl' || key === 'eventContactUrl' || key === 'calendarUrl') && typeof value === 'string' && !canOfferLink(value)) {
      delete facts[key];
      continue;
    }
    sources[key] = [...new Map(club.editorial!.evidence.filter(source =>
      canOfferLink(source.url) && source.fields.includes(`discovery.${key}`))
      .map(source => [`${source.url}|${source.checkedAt}`, { url: source.url, checkedAt: source.checkedAt }])).values()];
    // Avoid repeating visitor guidance that can no longer be checked.
    if (!sources[key]?.length) delete facts[key];
  }
  // A removed guest note must also withdraw its classification.
  if (!facts.guestParticipation || !sources.guestScope?.some(s =>
    sources.guestParticipation?.some(g => g.url === s.url && g.checkedAt === s.checkedAt))) {
    delete facts.guestScope;
    delete sources.guestScope;
  }
  return { id: club.place_id, slug: club.slug, name: club.name, city: club.City, state: club.State,
    profileHref: `/clubs/${club.slug}`, facts, sources };
}
