import SearchResults from '@/components/SearchResults';
import { searchClubs, getAllStates, isListableClub } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';

type Params = Record<string, string | string[] | undefined>;
const first = (value: Params[string]) => (Array.isArray(value) ? value[0] : value)?.trim() || '';
const pageSize = 24;

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const query = first(params.q);
  const code = first(params.state).toLowerCase();
  const states = getAllStates();
  const state = states.find(entry => entry.code === code);
  const matches = query || state ? searchClubs(query, code) : [];
  const reviewed = matches.filter(isListableClub);
  const promoted = new Set(reviewed);
  const results = [...reviewed, ...matches.filter(club => !promoted.has(club))];
  const pages = Math.ceil(results.length / pageSize);
  const requested = Number(first(params.page));
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= pages ? requested : 1;

  return <SearchResults
    query={query} states={states} state={state} invalidState={!!code && !state}
    clubs={results.slice((page - 1) * pageSize, page * pageSize).map(toPublicClub)}
    total={results.length} reviewed={reviewed.length} page={page} pages={pages}
  />;
}
