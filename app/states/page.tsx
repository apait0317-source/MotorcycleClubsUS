import { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SchemaMarkup from '@/components/SchemaMarkup';
import { getAllStates, getStateSummary, getIndexableStates, getListableClubsByState } from '@/lib/data';
import { capitalizeCity, SITE_URL } from '@/lib/utils';

// Counted from the data, so the copy stays true when coverage changes.
const stateCount = getIndexableStates().length;

export const metadata: Metadata = {
  alternates: { canonical: '/states' },
  title: 'Browse Motorcycle Clubs by State',
  description: `Find motorcycle clubs in ${stateCount} states and territories. Pick a state to see its clubs by city, with sources for guest rules and activity filters.`,
  openGraph: {
    title: 'Browse Motorcycle Clubs by State',
    description: `Find motorcycle clubs in ${stateCount} states and territories.`,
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
          Look for the separate list of basic entries on each state page if you need to report a correction.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {statesWithCounts.map((state) => (
          <Link
            key={state.code}
            href={`/state/${state.code}`}
            className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition group"
          >
            <h2 className="font-semibold text-lg text-gray-900 group-hover:text-gray-700">
              {state.name}
            </h2>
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
              <li key={state.code} className="border-t border-gray-200">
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
