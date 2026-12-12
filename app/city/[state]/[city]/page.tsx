import OregonVisits from '@/components/OregonVisits';
import { getGuide } from '@/lib/guides';
import ClubComparison from '@/components/ClubComparison';
import { getMarketClubs, markets } from '@/lib/markets';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { toPublicClub } from '@/lib/club-projection';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ClubCard from '@/components/ClubCard';
import SchemaMarkup from '@/components/SchemaMarkup';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import { cityRoute, getClubsByCity, isMotorcycleClub, isChapterListing, getAllCities, getIndexableCities, getCityClubCount, getCityBySlug, getStateByCode, isIndexableCity, getListableClubsByCity, getThinClubsByCity } from '@/lib/data';
import { attachImages, sortForDisplay } from '@/lib/images';
import { capitalizeCity, SITE_URL } from '@/lib/utils';
import { cityTitle } from '@/lib/seo';

interface PageProps {
  params: Promise<{ state: string; city: string }>;
}

export async function generateStaticParams() {
  return getAllCities().map((city) => ({ state: city.state, city: city.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { state, city: citySlug } = await params;
  const city = getCityBySlug(state, citySlug);
  if (!city) return { title: 'City Not Found' };

  const cityName = capitalizeCity(city.name);
  const count = getCityClubCount(city);
  const indexable = isIndexableCity(city);

  const description = count
    ? `Browse ${count} source-reviewed motorcycle club ${count === 1 ? 'profile' : 'profiles'} in ${cityName}, ${city.stateName}. Check club sources before visiting.`
    : `Check directory coverage in ${cityName} and explore other motorcycle clubs in ${city.stateName}.`;
  return {
    title: cityTitle(cityName, city.stateName, city.state),
    description,
    alternates: { canonical: `/city/${city.state}/${city.slug}` },
    // Cities with a single club duplicate that club's page; keep them out of the index.
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: `Motorcycle Clubs in ${cityName}, ${city.stateName}`,
      description,
      url: `${SITE_URL}/city/${city.state}/${city.slug}`,
    },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { state: stateCode, city: citySlug } = await params;
  const city = getCityBySlug(stateCode, citySlug);
  const state = getStateByCode(stateCode);
  if (!city || !state) notFound();
  // A city without enough reviewed profiles repeats part of its state page.
  const route = cityRoute(city);
  if (route.kind === 'redirect') permanentRedirect(route.href);

  const clubs = attachImages(sortForDisplay(getListableClubsByCity(stateCode, citySlug)));
  const chapters = getClubsByCity(stateCode, citySlug)
    .filter(club => isMotorcycleClub(club) && isChapterListing(club)).map(toPublicClub);
  const thinClubs = getThinClubsByCity(stateCode, citySlug);
  const market = markets.find(entry => entry.state === stateCode);
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const comparisonRows = market ? getMarketClubs(market.id).filter(club => club.citySlug === citySlug)
    .map(toPublicComparisonRow).filter(row => row !== undefined) : [];
  const cityName = capitalizeCity(city.name);
  const nearbyCities = getIndexableCities().filter((c) => c.state === stateCode && c.slug !== citySlug)
    .map((c) => ({ ...c, clubCount: getCityClubCount(c) })).slice(0, 4);
  // Single-club cities are noindex duplicates of the club page; no ads there.
  const indexable = isIndexableCity(city);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {indexable && <AdSenseLoader />}
      <Breadcrumbs
        items={[
          { label: 'States', href: '/states' },
          { label: state.name, href: `/state/${state.code}` },
          { label: cityName },
        ]}
      />

      <SchemaMarkup
        type="breadcrumb"
        items={[
          { name: 'Home', url: '/' },
          { name: 'States', url: '/states' },
          { name: state.name, url: `/state/${state.code}` },
          { name: cityName, url: `/city/${city.state}/${city.slug}` },
        ]}
      />

      <div className="mb-8 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Motorcycle Clubs in {cityName}, {city.stateName}
        </h1>
        <p className="text-lg text-gray-700">
          {clubs.length ? <>{clubs.length} source-reviewed {clubs.length === 1 ? 'profile' : 'profiles'}</> : <>No reviewed profiles in {cityName} yet</>}
          {thinClubs.length > 0 && <> · {thinClubs.length} basic {thinClubs.length === 1 ? 'entry' : 'entries'}</>}
        </p>
        <div className="flex flex-wrap gap-x-6 text-amber-800 underline">
          <Link className="py-3" href={`/state/${state.code}`}>Browse all of {state.name}</Link>
          <Link className="py-3" href={`/search?state=${state.code}`}>Search {state.name} by name</Link>
        </div>
      </div>

      {state.code === 'or' && <OregonVisits clubs={clubs} />}
      {indexable && regionalGuide && comparisonRows.length > 0 && <p className="mt-8"><Link href={`/guides/${regionalGuide.slug}`} className="font-semibold text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}
      {indexable && market && comparisonRows.length > 0 && <ClubComparison rows={comparisonRows} marketId={market.id} heading={`Compare reviewed clubs in ${cityName}`} />}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {clubs.map(club => (
              <ClubCard key={club.slug} club={toPublicClub(club)} />
            ))}
          </div>

          {chapters.length > 0 && (
            <section className="my-6">
              <h2 className="text-xl font-bold">Chapter listings for {cityName}</h2>
              <p className="my-2 text-gray-700">Check the national directory for local chapter details and contacts.</p>
              <ul>
                {chapters.map(chapter => (
                  <li key={chapter.slug}>
                    <Link href={chapter.directoryHref!} className="inline-block py-3 text-amber-800 underline">{chapter.name} in the chapter directory</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {clubs.length === 0 && thinClubs.length === 0 && (
            <Link href="/submit" className="inline-block py-3 text-amber-800 underline">Suggest a club in {cityName}</Link>
          )}

          {thinClubs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Basic entries in {cityName}</h2>
              <p className="text-sm text-gray-500 mb-3">Names, locations and links may be out of date. Check the organization’s identity before sharing information.</p>
              <ul className="text-sm text-gray-700 space-y-1">
                {thinClubs.map((club) => (
                  <li key={club.slug}>
                    {club.website ? (
                      <a href={club.website} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-amber-700">{club.name}</a>
                    ) : (
                      <span>{club.name}</span>
                    )}
                    {club.main_category && <span className="text-gray-600"> · {club.main_category}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {nearbyCities.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Other {state.name} cities with clubs</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {nearbyCities.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/city/${c.state}/${c.slug}`}
                    className="bg-white rounded-lg p-3 border border-gray-200 hover:border-gray-300 hover:shadow-md transition text-center"
                  >
                    <span className="font-medium text-gray-900 text-sm">{capitalizeCity(c.name)}</span>
                    <span className="block text-xs text-gray-500 mt-1">{c.clubCount} clubs</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">New to clubs?</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guides/how-to-join-a-motorcycle-club" className="text-amber-700 hover:underline">How to join a motorcycle club</Link></li>
              <li><Link href="/guides/types-of-motorcycle-clubs" className="text-amber-700 hover:underline">Types of motorcycle clubs</Link></li>
              <li><Link href="/guides/motorcycle-club-etiquette-and-patches" className="text-amber-700 hover:underline">Club etiquette and patches</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      {indexable && <AdSlot placement="inline" className="mt-16 mb-10" />}
    </div>
  );
}
