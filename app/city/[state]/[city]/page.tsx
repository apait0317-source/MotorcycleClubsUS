import { lookupCity } from '@/lib/directory-lookups';
import { hasVisitOption } from '@/lib/market-discovery';
import { cityChoice } from '@/lib/city-choices';
import { getGuide } from '@/lib/guides';
import ClubComparison from '@/components/ClubComparison';
import { getMarketClubs, markets } from '@/lib/markets';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { toPublicClub } from '@/lib/club-projection';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import SchemaMarkup from '@/components/SchemaMarkup';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import { cityRoute, getClubsByCity, isMotorcycleClub, isChapterListing, getAllCities, getIndexableCities, getCityClubCount, getCityBySlug, getStateByCode, isIndexableCity, getListableClubsByCity, getThinClubsByCity } from '@/lib/data';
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
  const city = getCityBySlug(state, citySlug.toLowerCase());
  if (!city) return { title: 'City Not Found' };

  // A 308 has no standalone city document. Only its destination declares a canonical.
  if (cityRoute(city).kind === 'redirect' || state !== city.state || citySlug !== city.slug) {
    return { robots: { index: false, follow: true } };
  }

  const cityName = capitalizeCity(city.name);
  const count = getCityClubCount(city);
  const description = `Browse ${count} source-reviewed motorcycle club profiles in ${cityName}, ${city.stateName}. Check club sources before visiting.`;
  return {
    title: cityTitle(cityName, city.stateName, city.state),
    description,
    alternates: { canonical: `/city/${city.state}/${city.slug}` },
    openGraph: {
      title: `Motorcycle Clubs in ${cityName}, ${city.stateName}`,
      description,
      url: `${SITE_URL}/city/${city.state}/${city.slug}`,
    },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { state: stateCode, city: citySlug } = await params;
  const city = getCityBySlug(stateCode, citySlug.toLowerCase());
  const state = getStateByCode(stateCode);
  if (!city || !state) notFound();
  // A city without enough reviewed profiles repeats part of its state page.
  const route = cityRoute(city);
  if (route.kind === 'redirect') permanentRedirect(route.href);
  if (stateCode !== city.state || citySlug !== city.slug) permanentRedirect(`/city/${city.state}/${city.slug}`);

  const clubs = getListableClubsByCity(state.code, citySlug);
  const chapters = getClubsByCity(stateCode, citySlug)
    .filter(club => isMotorcycleClub(club) && isChapterListing(club)).map(toPublicClub);
  const thinClubs = getThinClubsByCity(stateCode, citySlug);
  const comparisonRows = clubs.map(toPublicComparisonRow).filter(row => row !== undefined);
  const choice = cityChoice(state.code, city.slug, comparisonRows);
  const market = markets.find(entry => entry.state === state.code &&
    getMarketClubs(entry.id).some(club => club.citySlug === citySlug));
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const cityName = capitalizeCity(city.name);
  const nearbyCities = getIndexableCities().filter((c) => c.state === state.code && c.slug !== citySlug)
    .map((c) => ({ ...c, clubCount: getCityClubCount(c) })).slice(0, 4);
  // Keep ad eligibility tied to the same reviewed coverage gate as routing.
  const indexable = isIndexableCity(city);
  // Only monetize a local comparison with editorial context and two visitor options.
  const showAds = indexable && Boolean(choice) && comparisonRows.filter(row => hasVisitOption(row.facts)).length >= 2;

  return (
    <div data-local-ads={showAds ? "eligible" : "off"} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {showAds && <AdSenseLoader />}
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
        </p>
        <div className="flex flex-wrap gap-x-6 text-amber-800 underline">
          <Link className="py-3" href={`/state/${state.code}`}>Browse motorcycle clubs in {state.name}</Link>
          <Link className="py-3" href={`/search?state=${state.code}`}>Search {state.name} by name</Link>
        </div>
      </div>

      {choice && (
        <section className="max-w-3xl border-l-4 border-brand pl-5" aria-label="Local riding choices">
          <h2 className="font-display text-3xl font-bold">{choice.heading}</h2>
          <p className="mt-2 leading-relaxed">{choice.advice}</p>
        </section>
      )}
      {comparisonRows.length > 1 && (
        <Link className="home-link mt-3" href={{ pathname: '/compare', query: { club: comparisonRows.slice(0, 3).map(row => row.slug) } }}>
          Plan time and costs for these clubs →
        </Link>
      )}
      {regionalGuide && <p className="mt-8"><Link href={`/guides/${regionalGuide.slug}`} className="font-semibold text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}
      {comparisonRows.length > 0 && <ClubComparison rows={comparisonRows} marketId={market?.id} heading={`Compare reviewed clubs in ${cityName}`} />}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          {clubs.filter(club => !comparisonRows.some(row => row.slug === club.slug)).map(club => (
            <Link className="block py-3 underline" key={club.slug} href={`/clubs/${club.slug}`}>{club.name} profile</Link>
          ))}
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
          {thinClubs.some(club => lookupCity(club)) && (
            <Link className="home-link mt-6" href={{ pathname: '/search', query: { state: state.code, q: cityName, basic: '1' } }}>
              Look up basic entries matching {cityName}
            </Link>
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
                    <span className="font-medium text-gray-900 text-sm">{capitalizeCity(c.name)} clubs</span>
                    <span className="block text-xs text-gray-500 mt-1">{c.clubCount} reviewed profiles</span>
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
      {showAds && <AdSlot placement="inline" className="mt-16 mb-10" />}
    </div>
  );
}
