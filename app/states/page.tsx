import CoverageMap from '@/components/CoverageMap';
import { coverageByState } from '@/lib/state-coverage';
import { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SchemaMarkup from '@/components/SchemaMarkup';
import { getAllStates, getStateSummary, getIndexableStates, getListableClubsByState } from '@/lib/data';
import { capitalizeCity, SITE_URL } from '@/lib/utils';

// Counted from the data, so the copy stays true when coverage changes.
const directories = getIndexableStates();
const stateCount = directories.filter(state => !['dc', 'pr'].includes(state.code)).length;
const coverage = new Intl.ListFormat('en-US').format([
  `${stateCount} states`,
  ...directories.filter(state => ['dc', 'pr'].includes(state.code)).map(state => state.name),
]);

export const metadata: Metadata = {
  alternates: { canonical: '/states' },
  title: 'Motorcycle Clubs by State and Map',
  description: `Find motorcycle clubs in ${coverage}. Use the map to compare guest rides, meetings and riding activities by state.`,
  openGraph: {
    title: 'Motorcycle Clubs by State and Visitor Map',
    description: `Find motorcycle clubs in ${coverage}.`,
    url: `${SITE_URL}/states`,
  },
};

export default async function StatesPage() {
  const states = getIndexableStates();
  const promoted = new Set(states.map((state) => state.code));
  const basicStates = getAllStates().filter((state) => !promoted.has(state.code)
    && getStateSummary(state.code).clubCount > 0);

  // Don't require a trip through a noindex state page to find a reviewed club.
  const limited = basicStates.map(state => ({ state, clubs: getListableClubsByState(state.code) }));

  // Listable club counts per state, matching the cards on each state page.
  const statesWithCounts = states.map(state => {
    const stateClubs = getListableClubsByState(state.code);
    return {
      ...state,
      actualClubCount: stateClubs.length,
      actualCityCount: new Set(stateClubs.map((club) => club.citySlug)).size,
    };
  });

  const breadcrumbSchema = states.map((state, index) => ({
    name: state.name,
    url: `/state/${state.code}`,
    position: index + 1,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'All States' }]} />

      <SchemaMarkup
        type="itemList"
        name="US States with Motorcycle Clubs"
        items={breadcrumbSchema}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Motorcycle Clubs by State
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl">
          Compare source-reviewed profiles using summaries of club activities and published membership information.
          Use the map for a first visit or browse by name. State pages also link to any basic entries that still need review.
        </p>
      </div>

      <CoverageMap regions={coverageByState()} />
      <h2 id="state-list" className="mb-5 scroll-mt-5 text-2xl font-bold">State directories</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {statesWithCounts.map((state) => (
          <Link
            key={state.code}
            href={`/state/${state.code}`}
            className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition group"
          >
            <h3 className="font-semibold text-lg text-gray-900 group-hover:text-gray-700">
              {state.name}
            </h3>
            <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
              <span>{state.actualClubCount} reviewed profiles</span>
              <span>{state.actualCityCount} {state.actualCityCount === 1 ? 'city' : 'cities'}</span>
            </div>
            <div className="mt-3 text-sm text-gray-400 group-hover:text-gray-600 transition">
              View clubs →
            </div>
          </Link>
        ))}
      </div>
      {basicStates.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">More states with basic listings</h2>
          <p className="text-gray-600 mb-5">
            Where we’ve reviewed one club, you can open its profile below. Choose the state name to look up
            other listings or suggest a correction. Limited coverage doesn’t tell you how many clubs are active.
          </p>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {limited.map(({ state, clubs }) => (
              <li key={state.code} id={'coverage-' + state.code} className="scroll-mt-6 border-t border-gray-200">
                <Link href={`/state/${state.code}`} className="inline-flex min-h-11 items-center font-semibold text-amber-800 underline">
                  {state.name}
                </Link>
                {clubs.map(club => (
                  <Link key={club.slug} href={`/clubs/${club.slug}`} className="block min-h-11 pb-3 text-gray-800 underline">
                    {club.name} · {capitalizeCity(club.City)}
                  </Link>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
