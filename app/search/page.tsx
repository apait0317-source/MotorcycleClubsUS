import { placeQuery } from '@/lib/place-query';
import { basicEntry, isOrganizationQuery, lookupCity } from '@/lib/directory-lookups';
import { matchesVisit } from '@/lib/market-discovery';
import SearchResults from '@/components/SearchResults';
import { chapterProfile, searchDirectoryLookups, searchClubs, getAllStates, getIndexableClubs, getLegacyEntryTargets, clubs, clubAliases, isListableClub, isThinClub, isChapterListing } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';
import { GUEST_SCOPES, RIDING_ACTIVITIES } from '@/lib/types';
import { toPublicComparisonRow } from '@/lib/market-projection';

// The directory is bundled at build time. Reuse the same approved facts and holds as profiles.
const profiles = getIndexableClubs();
// Keep full former names searchable after a reviewed consolidation. Render
// only the canonical profile, with the same state and activity filters.
const formerNames = new Map<string, Set<string>>();
const formerLocations = new Map<string, Set<string>>();
for (const { aliasSlug, canonicalSlug } of clubAliases) {
  const old = clubs.find(club => club.slug === aliasSlug);
  if (!old) continue;
  const name = old.name.toLowerCase();
  const local = old.State + '/' + name;
  formerNames.set(name, (formerNames.get(name) ?? new Set<string>()).add(canonicalSlug));
  formerLocations.set(local, (formerLocations.get(local) ?? new Set<string>()).add(canonicalSlug));
}
// Reviewed name variants only. The import also contains inaccurate place
// names and unverified businesses, so never search all original labels.
const knownVariants: Record<string, string[]> = {
  'baca-michigan-detroit-mi': ['BACA Michigan'],
  'central-arkansas-chapter-harley-owners-group-little-rock-ar': ['Central Arkansas Chapter Harley Owners Group'],
  'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga': ['Combat Veterans Motorcycle Association Georgia Chapter 25-8', 'Combat Veterans Motorcycle Association GA 25-8, Inc.', 'CVMA 25-8'],
  'michigan-ontario-trials-association-oxford-mi': ['Michigan Ontario Trials Association'],
  'southern-cruisers-riding-club-456-west-palm-beach-fl': ['Southern Cruisers Riding Club - 456', 'SCRC 456'],
  'valley-springs-motorcycle-club-inc-bay-city-wi': ['Valley Springs Motorcycle Club, Inc.'],
  'wisconsin-bmw-motorcycle-club-inc-milwaukee-wi': ['Wisconsin BMW Motorcycle Club Inc.'],
  'kettle-moraine-sport-riders-inc-west-bend-wi': ['Kettle Moraine Sport Riders Inc'],
  'combat-veterans-motorcycle-association-port-orange-fl': ['CVMA 20-13'],
};
for (const [slug, names] of Object.entries(knownVariants)) {
  for (const name of names) {
    const key = name.toLowerCase();
    formerNames.set(key, (formerNames.get(key) ?? new Set<string>()).add(slug));
  }
}
const reviewedFacts = new Map(profiles.map(club =>
  [club.slug, toPublicComparisonRow(club)?.facts] as const));

const nyc = new Set(['bronx', 'the bronx', 'brooklyn', 'manhattan', 'queens', 'staten island', 'new york city', 'new york']);
function areaMentions(club: (typeof clubs)[number], place: string) {
  return reviewedFacts.get(club.slug)?.ridingArea?.toLowerCase().includes(place);
}

type Params = Record<string, string | string[] | undefined>;
const first = (value: Params[string]) => (Array.isArray(value) ? value[0] : value)?.trim() || '';
const pageSize = 24;

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const { query, code, conflict, nearby, browse } = placeQuery(first(params.q), first(params.state).toLowerCase(),
    (place, filter) => profiles.some(club => {
      if (!areaMentions(club, place)) return false;
      // Also recognize a published ride venue across a state border.
      const name = getAllStates().find(state => state.code === filter)?.name;
      return club.State === filter || Boolean(name && areaMentions(club, place + ', ' + name.toLowerCase()));
    }));
  const states = getAllStates();
  const state = states.find(entry => entry.code === code);
  const requestedActivity = first(params.activity);
  const activity = RIDING_ACTIVITIES.find(value => value === requestedActivity);
  const requestedVisit = first(params.guest);
  const guest = requestedVisit === '1' ? '1' : GUEST_SCOPES.find(scope => scope === requestedVisit);
  const error = code && !state ? 'Choose a valid state or territory above.'
    : requestedVisit && !guest ? 'Choose a guest or event filter from the list above.'
    : conflict ? conflict : requestedActivity && !activity ? 'Choose a riding activity from the list above.' : '';
  const candidates = !error && (query || state || activity || guest) ? searchClubs(query, code) : [];
  if (!error && query === 'New York City' && code === 'ny') {
    const existing = new Set(candidates);
    candidates.push(...searchClubs('', code).filter(club => !existing.has(club) && nyc.has(lookupCity(club).toLowerCase())));
  }
  // A contact city can be far from the trail. Only search area notes approved
  // for the public comparison, respecting directory and market holds.
  if (query && !error) {
    const term = query.toLowerCase();
    const formerMatches = formerNames.get(term);
    const cvma = /^(cvma|combat veterans motorcycle association)( chapters?)?$/.test(term);
    const found = new Set(candidates);
    for (const club of profiles) {
      if ((!code || club.State === code) && !found.has(club)
          && (formerMatches?.has(club.slug) || areaMentions(club, term)
            || (cvma && /^(CVMA |Combat Veterans Motorcycle Association )/i.test(club.name)))) {
        candidates.push(club);
      }
    }
  }
  // A roster number or former chapter name may be the only matching text.
  // Resolve its reviewed profile before applying filters that need local facts.
  const candidateSet = new Set(candidates);
  for (const chapter of candidates.filter(isChapterListing)) {
    const profile = chapterProfile(chapter);
    if (profile && !candidateSet.has(profile)) {
      candidateSet.add(profile);
      candidates.push(profile);
    }
  }
  const acceptsFilters = (club: (typeof clubs)[number]) => {
    const facts = reviewedFacts.get(club.slug);
    return (!activity || facts?.activities?.includes(activity))
      && (!guest || matchesVisit(facts, guest, activity));
  };
  const matches = candidates.filter(acceptsFilters);
  const basic = first(params.basic) === '1' && !activity && !guest;
  const unreviewed = matches.filter(isThinClub).sort((a, b) =>
    Number(!lookupCity(a)) - Number(!lookupCity(b)) || lookupCity(a).localeCompare(lookupCity(b)) || a.name.localeCompare(b.name));
  const reviewed = matches.filter(isListableClub);
  const chapters = matches.filter(isChapterListing).filter(chapter => {
    const profile = chapterProfile(chapter);
    return !profile || !reviewed.includes(profile);
  });
  const results = basic ? unreviewed : [...reviewed, ...chapters];
  const directories = !activity && !guest && !error ? searchDirectoryLookups(query, code) : [];
  // Never silently drop a state or visit filter. Offer explicit, independently
  // labelled recovery links only for results that actually exist.
  const alternatives: { label: string; href: string }[] = [];
  if (!error && !results.length && (query || state || activity || guest)) {
    if ((activity || guest) && (query || state) && candidates.some(isListableClub)) {
      alternatives.push({ label: 'See matching profiles without the activity or guest filters',
        href: '/search?' + new URLSearchParams({ q: query, state: code }) });
    }
    if (basic && matches.some(isListableClub)) {
      alternatives.push({ label: 'This search has source-reviewed profiles',
        href: '/search?' + new URLSearchParams({ q: query, state: code }) });
    }
    if (state && !guest && !activity && !basic && !directories.length && isOrganizationQuery(query)) {
      const national = searchDirectoryLookups(query, '').find(item => /^\/chapters\/[^#]+$/.test(item.href));
      if (national) alternatives.push({
        label: national.label + ' · National information only. No confirmed listing for ' + state.name + '.',
        href: national.href,
      });
    }
    if (state && query.length >= 3 && !basic && !directories.length) {
      const formerMatches = formerLocations.get(state.code + '/' + query.toLowerCase());
      const area = query.toLowerCase() + ', ' + state.name.toLowerCase();
      const otherStates = new Set([
        ...profiles.filter(club => areaMentions(club, area) || formerMatches?.has(club.slug)),
        ...searchClubs(query),
      ]);
      for (const club of [...otherStates].filter(club =>
        club.State !== code && isListableClub(club) && acceptsFilters(club)).slice(0, 3)) {
        const venue = areaMentions(club, area) ? ' · mentions ' + query + ' in its riding area' : '';
        alternatives.push({ label: club.name + ' · ' + club.stateName + ' (outside ' + state.name + ')' + venue,
          href: '/clubs/' + club.slug });
      }
    }
  }
  const limit = basic && state ? Math.max(1, results.length) : pageSize;
  const pages = Math.ceil(results.length / limit);
  const requested = Number(first(params.page));
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= pages ? requested : 1;

  const shown = results.slice((page - 1) * limit, page * limit);
  return <SearchResults
    query={query} states={states} state={state} activity={activity} guest={guest} error={error}
    conflict={Boolean(conflict)} locationInQuery={Boolean(query && placeQuery(query, '').code)}
    directories={directories} alternatives={alternatives} nearby={nearby} browse={browse}
    unreviewedCount={unreviewed.length}
    legacyTargets={basic && state ? getLegacyEntryTargets(state.code, 'lookup') : undefined}
    entries={basic ? shown.map(basicEntry) : undefined}
    clubs={basic ? [] : shown.map(club => {
      const facts = reviewedFacts.get(club.slug);
      const area = facts?.ridingArea;
      return {
        ...toPublicClub(club),
        comparable: Boolean(facts),
        guestScope: guest ? facts?.guestScope : undefined,
        guestInformation: guest ? facts?.guestParticipation : undefined,
        matchedArea: query && area?.toLowerCase().includes(query.toLowerCase()) ? area : undefined,
      };
    })}
    total={results.length} reviewed={reviewed.length} page={page} pages={pages}
  />;
}
