import { getGuide } from '@/lib/guides';
import ClubComparison from '@/components/ClubComparison';
import { getMarketClubs, markets } from '@/lib/markets';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { toPublicClub } from '@/lib/club-projection';
import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ClubCard from '@/components/ClubCard';
import SchemaMarkup from '@/components/SchemaMarkup';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import { cityRoute, getAllCities, getIndexableCities, getCityClubCount, getCityBySlug, getStateByCode, isIndexableCity, getStateSummary, getListableClubsByCity, getThinClubsByCity } from '@/lib/data';
import { IN_FEED_EVERY, shouldInsertInFeedAd } from '@/lib/ads';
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
  const count = getListableClubsByCity(state, citySlug).length + getThinClubsByCity(state, citySlug).length;
  const indexable = isIndexableCity(city);

  return {
    title: cityTitle(cityName, city.stateName, city.state),
    description: `${count} motorcycle ${count === 1 ? 'club' : 'clubs'} in ${cityName}, ${city.stateName}, with categories, websites, and phone numbers. Browse nearby cities and the full ${city.stateName} list.`,
    alternates: { canonical: `/city/${city.state}/${city.slug}` },
    // Cities with a single club duplicate that club's page; keep them out of the index.
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: `Motorcycle Clubs in ${cityName}, ${city.stateName}`,
      description: `Find ${count} motorcycle clubs in ${cityName}, ${city.stateName}.`,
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
  const thinClubs = getThinClubsByCity(stateCode, citySlug);
  const market = markets.find(entry => entry.state === stateCode);
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const comparisonRows = market ? getMarketClubs(market.id).filter(club => club.citySlug === citySlug)
    .map(toPublicComparisonRow).filter(row => row !== undefined) : [];
  const cityName = capitalizeCity(city.name);
  const summary = getStateSummary(stateCode);
  const nearbyCities = getIndexableCities().filter((c) => c.state === stateCode && c.slug !== citySlug)
    .map((c) => ({ ...c, clubCount: getCityClubCount(c) })).slice(0, 4);
  // Single-club cities are noindex duplicates of the club page; no ads there.
  const indexable = isIndexableCity(city);
  // Short lists never reach the in-feed spacing, so give phones one unit after the grid.
  const needsGridAd = clubs.length > 0 && clubs.length <= IN_FEED_EVERY;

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
        <p className="text-lg text-gray-600">
          {clubs.length + thinClubs.length} motorcycle {clubs.length + thinClubs.length === 1 ? 'club is' : 'clubs are'} listed in {cityName}.
          {' '}{state.name} has {summary.clubCount} clubs in {summary.cityCount} cities, so widen the search to the{' '}
          <Link href={`/state/${state.code}`} className="text-amber-700 hover:underline">full {state.name} list</Link>
          {' '}if none of these fit.
        </p>
        {clubs.length > 0 && (
          <p className="text-gray-600 mt-4">
            Compare the {clubs.length} source-reviewed {clubs.length === 1 ? 'profile' : 'profiles'} below by the
            activities and membership information in each summary. Source review covers the fields named on the
            profile; confirm current guest access, location and requirements with the club before visiting.
          </p>
        )}
      </div>

      {indexable && regionalGuide && comparisonRows.length > 0 && <p className="mt-8"><Link href={`/guides/${regionalGuide.slug}`} className="font-semibold text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}
      {indexable && market && comparisonRows.length > 0 && <ClubComparison rows={comparisonRows} marketId={market.id} heading={`Compare reviewed clubs in ${cityName}`} />}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {clubs.map((club, index) => (
              <React.Fragment key={club.slug}>
                <ClubCard club={toPublicClub(club)} />
                {indexable && shouldInsertInFeedAd(index, clubs.length) && (
                  <AdSlot placement="inline" className="col-span-full" />
                )}
              </React.Fragment>
            ))}
          </div>

          {indexable && needsGridAd && <AdSlot placement="inline" className="mt-8" />}

          {clubs.length === 0 && thinClubs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No motorcycle clubs are listed in {cityName} yet.</p>
              <Link href="/submit" className="inline-block mt-4 text-amber-700 hover:underline">Submit one</Link>
            </div>
          )}

          {thinClubs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Other clubs in {cityName}</h2>
              <p className="text-sm text-gray-500 mb-3">Clubs with limited public details on file. Names link to the club&apos;s own website where one is published.</p>
              <ul className="text-sm text-gray-700 space-y-1">
                {thinClubs.map((club) => (
                  <li key={club.slug}>
                    {club.website ? (
                      <a href={club.website} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-amber-700">{club.name}</a>
                    ) : (
                      <span>{club.name}</span>
                    )}
                    {club.main_category && <span className="text-gray-400"> · {club.main_category}</span>}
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
          {/* Last in the column so it sticks without covering the blocks above. */}
          {indexable && <AdSlot placement="sidebar" className="lg:sticky lg:top-20" />}
        </aside>
      </div>
    </div>
  );
}
