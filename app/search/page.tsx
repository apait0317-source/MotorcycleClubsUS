import { hasGuestInformation } from '@/lib/market-discovery';
import SearchResults from '@/components/SearchResults';
import { searchClubs, getAllStates, getIndexableClubs, getProfileFragments, isListableClub, isThinClub, isChapterListing } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';
import { RIDING_ACTIVITIES } from '@/lib/types';
import { toPublicComparisonRow } from '@/lib/market-projection';

// The directory is bundled at build time. Reuse the same approved facts and holds as profiles.
const profiles = getIndexableClubs();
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
    const found = new Set(candidates);
    for (const club of profiles) {
      if ((!code || club.State === code) && !found.has(club)
          && reviewedFacts.get(club.slug)?.ridingArea?.toLowerCase().includes(term)) {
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
    a.City.localeCompare(b.City) || a.name.localeCompare(b.name));
  const reviewed = matches.filter(isListableClub);
  const results = basic ? unreviewed : [...reviewed, ...matches.filter(isChapterListing)];
  const limit = basic && state ? Math.max(1, results.length) : pageSize;
  const pages = Math.ceil(results.length / limit);
  const requested = Number(first(params.page));
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= pages ? requested : 1;

  const shown = results.slice((page - 1) * limit, page * limit);
  return <SearchResults
    query={query} states={states} state={state} activity={activity} guest={guest} error={error}
    unreviewedCount={unreviewed.length}
    profiles={basic && state ? getProfileFragments(state.code) : undefined}
    entries={basic ? shown.map(({ slug, name, City, stateName }) => ({ slug, name, City, stateName })) : undefined}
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
