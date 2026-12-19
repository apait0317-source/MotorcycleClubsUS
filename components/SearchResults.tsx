import { SearchMeasurement } from './DirectoryAnalytics';
import Link from 'next/link';
import { capitalizeCity } from '@/lib/utils';
import { correctionHref } from '@/lib/contact';
import Breadcrumbs from './Breadcrumbs';
import CompareSelection from './CompareSelection';
import LegacyEntryLink from './LegacyEntryLink';
import ClubCard from './ClubCard';
import type { PublicClub } from '@/lib/public-clubs';
import { ACTIVITY_LABELS } from '@/lib/market-discovery';
import { RIDING_ACTIVITIES, type RidingActivity, type State } from '@/lib/types';

interface Props {
  directories: { label: string; href: string }[];
  legacyTargets?: [string, string][];
  clubs: (PublicClub & { comparable: boolean; guestInformation?: string; matchedArea?: string })[];
  entries?: (Pick<PublicClub, 'slug' | 'name' | 'City' | 'stateName'> & {
    detail?: string;
    sources?: { url: string; label: string; checkedAt: string }[];
  })[];
  unreviewedCount: number;
  states: State[];
  state?: State;
  error: string;
  activity?: RidingActivity;
  guest: boolean;
  query: string;
  total: number;
  reviewed: number;
  page: number;
  pages: number;
}

export default function SearchResults({ clubs, entries, directories, legacyTargets, unreviewedCount, states, state, error, activity, guest, query, total, reviewed, page, pages }: Props) {
  const filters = { q: query, ...(entries ? { basic: '1' } : {}), ...(activity ? { activity } : {}), ...(guest ? { guest: '1' } : {}) };
  const pageLink = (n: number) => ({
    pathname: '/search', query: { ...filters, state: state?.code ?? '', page: n },
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {!error && page === 1 && (query || state || guest || activity || entries) &&
        <SearchMeasurement total={total} basic={Boolean(entries)} />}
      <Breadcrumbs items={[{ label: 'Search results' }]} />
      {legacyTargets && <LegacyEntryLink targets={legacyTargets} />}
      <h1 className="text-3xl md:text-4xl font-bold mb-4">{entries ? 'Basic directory entries' : 'Search results'}</h1>
      {entries && <p className="mb-4 max-w-3xl text-gray-700">
        These older records can be wrong or refer to the same group. A charter city can differ from a meeting place.
        We withhold unverified contacts and directions. To correct an entry, include a public club source and explain what changed.
      </p>}
      <form action="/search" method="get" role="search" aria-label="Find a motorcycle club"
        className={`grid gap-3 mb-6 sm:grid-cols-2 lg:items-end ${entries ? 'lg:grid-cols-[2fr_1fr_auto]' : 'lg:grid-cols-[2fr_1fr_1fr_auto]'}`}>
        <label className="flex-1 min-w-0 font-semibold">{entries ? 'Name, city or state' : 'Club, riding area, city or state'}
          <input key={query} name="q" type="search" defaultValue={query}
            className="block mt-2 min-h-12 w-full rounded border border-gray-500 px-3 font-normal" />
        </label>
        <label className="font-semibold">State or territory
          <select key={state?.code} name="state" defaultValue={state?.code || ''}
            className="block mt-2 min-h-12 w-full rounded border border-gray-500 bg-white px-3 font-normal">
            <option value="">All states</option>
            {states.map(entry => <option key={entry.code} value={entry.code}>{entry.name}</option>)}
          </select>
        </label>
        {entries ? <input type="hidden" name="basic" value="1" /> : <>
          <label className="font-semibold">Riding activity
            <select key={activity} name="activity" defaultValue={activity || ''}
              className="block mt-2 min-h-12 w-full rounded border border-gray-500 bg-white px-3 font-normal">
              <option value="">All activities</option>
              {RIDING_ACTIVITIES.map(value => <option key={value} value={value}>{ACTIVITY_LABELS[value]}</option>)}
            </select>
          </label>
          <label className="flex gap-3 items-center min-h-12 sm:col-span-2 lg:col-span-4">
            <input key={String(guest)} name="guest" type="checkbox" value="1" defaultChecked={guest}
              className="w-5 h-5 shrink-0 accent-amber-800" />
            <span>Only clubs with guest or event details and a way to ask questions.
              <span className="block text-sm text-gray-600">Includes past events, entry restrictions and public discussions. Confirm a new invitation before traveling.</span>
            </span>
          </label>
        </>}
        <button type="submit" className={`brand-button min-h-12 ${entries ? '' : 'lg:col-start-4 lg:row-start-1'}`}>{entries ? 'Find entries' : 'Find clubs'}</button>
      </form>
      {state && query && <p className="mb-2 text-sm text-gray-700">The state filter uses the club’s listed location. Search all states to include organizers based across a state line.</p>}
      <p className="mb-3 break-words">
        {error ? error : !total && directories.length ? (
          <>See the regional matches below for “{query}”.</>
        ) : query || state || guest || activity ? (
          <>{total} {total === 1 ? 'result' : 'results'}{query && <> for “{query}”</>}{state && <> in {state.name}</>}.
            {!entries && total > 0 && <> {reviewed} with source-reviewed summaries. {total > reviewed && <>{total - reviewed} chapter {total - reviewed === 1 ? 'listing' : 'listings'}.</>}</>}
          </>
        ) : 'Enter a name or place, or choose a filter to find clubs.'}
      </p>
      <div className="flex flex-wrap gap-x-6 mb-6 text-amber-800 underline">
        {state && (query || activity || guest) && <Link className="py-3" href={{ pathname: '/search', query: filters }}>Search all states</Link>}
        {(activity || guest || error) && <Link className="py-3" href={{ pathname: '/search', query: { q: query, state: state?.code } }}>Clear filters</Link>}
        {entries ? <Link className="py-3" href={{ pathname: '/search', query: { q: query, state: state?.code } }}>Search reviewed profiles and chapters</Link>
          : unreviewedCount > 0 && <Link className="py-3" href={{ pathname: '/search', query: { q: query, state: state?.code, basic: '1' } }}>
            Look up {unreviewedCount} basic {unreviewedCount === 1 ? 'entry' : 'entries'} separately
          </Link>}
        {state && <Link className="py-3" href={`/state/${state.code}`}>Browse {state.name}</Link>}
        <Link className="py-3" href="/states">Browse by state</Link>
      </div>
      {directories.length > 0 && (
        <section aria-label="Related directories and regional information" className="mb-6 max-w-3xl">
          <h2 className="font-bold">Related California resources</h2>
          <p>An older name can lead to a regional organization or chapter directory even when the city is unconfirmed.</p>
          {directories.map(({ label, href }) => (
            <Link key={href} href={href} className="block py-2 text-amber-800 underline">{label}</Link>
          ))}
        </section>
      )}
      {entries && <ul className="divide-y divide-gray-200 max-w-4xl">
        {entries.map(entry => (
          <li key={entry.slug} id={entry.slug} className="scroll-mt-16 p-3 target:bg-amber-50 target:ring-2 target:ring-amber-700 sm:flex sm:justify-between sm:items-center gap-4">
            <div className="break-words"><strong>{entry.name}</strong>
              <p className="text-sm text-gray-600">{entry.City ? capitalizeCity(entry.City) + ', ' : ''}{entry.stateName}
                {entry.City ? ' · Awaiting full review' : ' · City unconfirmed'}</p>
              {entry.detail && <p className="text-sm mt-1 max-w-2xl">{entry.detail}</p>}
              {entry.sources?.map(source => (
                <p key={source.url} className="text-sm mt-2 text-gray-600">
                  <a className="text-amber-800 underline" rel="noopener noreferrer" href={source.url}>{source.label}</a>
                  {' · Checked '}<time dateTime={source.checkedAt}>{source.checkedAt}</time>
                </p>
              ))}
            </div>
            <Link prefetch={false} className="inline-block shrink-0 py-3 text-amber-800 underline" href={correctionHref(entry.name, entry.slug)}>
              Send a correction<span className="sr-only"> for {entry.name}</span>
            </Link>
          </li>
        ))}
      </ul>}
      {clubs.length > 0 && (
        <CompareSelection key={clubs.map(club => club.slug).join(',')} results={clubs.map(club => ({
          slug: club.slug, name: club.name, comparable: club.comparable,
          card: <ClubCard key={club.slug} club={club} guestInformation={club.guestInformation} matchedArea={club.matchedArea} />,
        }))} />
      )}
      {pages > 1 && (
        <nav aria-label="Search pages" className="mt-8 flex justify-center items-center gap-5">
          {page > 1 && <Link className="py-3 underline" href={pageLink(page - 1)}>Previous</Link>}
          Page {page} of {pages}
          {page < pages && <Link className="py-3 underline" href={pageLink(page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
