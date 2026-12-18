import { basicEntry, lookupCity } from '@/lib/directory-lookups';
import { hasGuestInformation } from '@/lib/market-discovery';
import SearchResults from '@/components/SearchResults';
import { searchDirectoryLookups, searchClubs, getAllStates, getIndexableClubs, getLegacyEntryTargets, clubs, clubAliases, isListableClub, isThinClub, isChapterListing } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';
import { RIDING_ACTIVITIES } from '@/lib/types';
import { toPublicComparisonRow } from '@/lib/market-projection';

// The directory is bundled at build time. Reuse the same approved facts and holds as profiles.
const profiles = getIndexableClubs();
// Keep full former names searchable after a reviewed consolidation. Render
// only the canonical profile, with the same state and activity filters.
const formerNames = new Map<string, Set<string>>();
for (const { aliasSlug, canonicalSlug } of clubAliases) {
  const name = clubs.find(club => club.slug === aliasSlug)?.name.toLowerCase();
  if (name) formerNames.set(name, (formerNames.get(name) ?? new Set<string>()).add(canonicalSlug));
}
const reviewedFacts = new Map(profiles.map(club =>
  [club.slug, toPublicComparisonRow(club)?.facts] as const));

type Params = Record<string, string | string[] | undefined>;
const first = (value: Params[string]) => (Array.isArray(value) ? value[0] : value)?.trim() || '';
const pageSize = 24;

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const query = first(params.q);
  const code = first(params.state).toLowerCase();
  const states = getAllStates();
  const state = states.find(entry => entry.code === code);
  const requestedActivity = first(params.activity);
  const activity = RIDING_ACTIVITIES.find(value => value === requestedActivity);
  const guest = first(params.guest) === '1';
  const error = code && !state ? 'Choose a valid state or territory above.'
    : requestedActivity && !activity ? 'Choose a riding activity from the list above.' : '';
  const candidates = !error && (query || state || activity || guest) ? searchClubs(query, code) : [];
  // A contact city can be far from the trail. Only search area notes approved
  // for the public comparison, respecting directory and market holds.
  if (query && !error) {
    const term = query.toLowerCase();
    const formerMatches = formerNames.get(term);
    const found = new Set(candidates);
    for (const club of profiles) {
      if ((!code || club.State === code) && !found.has(club)
          && (formerMatches?.has(club.slug) || reviewedFacts.get(club.slug)?.ridingArea?.toLowerCase().includes(term))) {
        candidates.push(club);
      }
    }
  }
  const matches = candidates.filter(club => {
    const facts = reviewedFacts.get(club.slug);
    return (!activity || facts?.activities?.includes(activity))
      && (!guest || hasGuestInformation(facts));
  });
  const basic = first(params.basic) === '1' && !activity && !guest;
  const unreviewed = matches.filter(isThinClub).sort((a, b) =>
    Number(!lookupCity(a)) - Number(!lookupCity(b)) || lookupCity(a).localeCompare(lookupCity(b)) || a.name.localeCompare(b.name));
  const reviewed = matches.filter(isListableClub);
  const results = basic ? unreviewed : [...reviewed, ...matches.filter(isChapterListing)];
  const limit = basic && state ? Math.max(1, results.length) : pageSize;
  const pages = Math.ceil(results.length / limit);
  const requested = Number(first(params.page));
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= pages ? requested : 1;

  const shown = results.slice((page - 1) * limit, page * limit);
  return <SearchResults
    query={query} states={states} state={state} activity={activity} guest={guest} error={error}
    directories={!activity && !guest && !error ? searchDirectoryLookups(query, code) : []}
    unreviewedCount={unreviewed.length}
    legacyTargets={basic && state ? getLegacyEntryTargets(state.code, 'lookup') : undefined}
    entries={basic ? shown.map(basicEntry) : undefined}
    clubs={basic ? [] : shown.map(club => {
      const facts = reviewedFacts.get(club.slug);
      const area = facts?.ridingArea;
      return {
        ...toPublicClub(club),
        comparable: Boolean(facts),
        guestInformation: guest ? facts?.guestParticipation : undefined,
        matchedArea: query && area?.toLowerCase().includes(query.toLowerCase()) ? area : undefined,
      };
    })}
    total={results.length} reviewed={reviewed.length} page={page} pages={pages}
  />;
}
