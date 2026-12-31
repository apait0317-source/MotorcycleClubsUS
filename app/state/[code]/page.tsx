import VisitLinks from '@/components/VisitLinks';
import LegacyEntryLink from '@/components/LegacyEntryLink';
import { chapterCoverageLabel, regionalResources } from '@/lib/directory-lookups';
import { basicLookup } from '@/lib/public-clubs';
import { ACTIVITY_LABELS, hasGuestInformation, hasVisitOption } from '@/lib/market-discovery';
import { RIDING_ACTIVITIES } from '@/lib/types';
import FirstVisits from '@/components/FirstVisits';
import { getGuide } from '@/lib/guides';
import RegionalShortlist from '@/components/RegionalShortlist';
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
import { getClubsByState, isMotorcycleClub, isChapterListing, getAllStates, getStateByCode, getCitiesByState, getCityClubCount, getListableClubsByState, getThinClubsByState, getLegacyEntryTargets, isIndexableCity, isIndexableState } from '@/lib/data';
import { getStateIntro, stateIntroProfiles } from '@/lib/state-intros';
import { sortForDisplay } from '@/lib/images';
import { capitalizeCity, SITE_URL } from '@/lib/utils';
import { stateTitle } from '@/lib/seo';
import { getVerifiedChapterOrgsForState } from '@/lib/verified-chapters';

interface PageProps {
  params: Promise<{ code: string }>;
}

export async function generateStaticParams() {
  return getAllStates().map((state) => ({ code: state.code }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const state = getStateByCode(code);
  if (!state) return { title: 'State Not Found' };
  if (code !== state.code) return { robots: { index: false, follow: true } };

  const count = getListableClubsByState(state.code).length;
  const indexable = isIndexableState(state);
  return {
    title: stateTitle(state.name, count),
    description: indexable
      ? `Compare ${count} reviewed motorcycle club profiles in ${state.name}. Check riding areas, guest policies and membership details with links to club sources.`
      : `Browse motorcycle club listings in ${state.name} and check local coverage before you visit.`,
    alternates: { canonical: `/state/${state.code}` },
    // Sparse reviewed coverage remains usable without index or ad eligibility.
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: `Motorcycle Clubs in ${state.name}`,
      description: `Check directory coverage in ${state.name}. ${count} source-reviewed ${count === 1 ? "profile" : "profiles"}.`,
      url: `${SITE_URL}/state/${state.code}`,
    },
  };
}

export default async function StatePage({ params }: PageProps) {
  const { code } = await params;
  const state = getStateByCode(code);
  if (!state) notFound();
  if (code !== state.code) permanentRedirect(`/state/${state.code}`);

  const clubs = sortForDisplay(getListableClubsByState(code));
  const chapters = getClubsByState(code).filter(club => isMotorcycleClub(club) && isChapterListing(club))
    .sort((a, b) => a.City.localeCompare(b.City) || a.name.localeCompare(b.name)).map(toPublicClub);
  const facts = clubs.map(club => toPublicComparisonRow(club)?.facts);
  const guestCount = facts.filter(hasGuestInformation).length;
  const activities = RIDING_ACTIVITIES.map(activity => ({
    activity, count: facts.filter(row => row?.activities?.includes(activity)).length,
  })).filter(item => item.count);
  const market = markets.find(entry => entry.state === state.code);
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const comparisonRows = market ? getMarketClubs(market.id)
    .map(toPublicComparisonRow).filter(row => row !== undefined) : [];
  const thinClubs = getThinClubsByState(code);
  // Only cities with their own indexable page are linked from the grid.
  const cities = getCitiesByState(code)
    .filter(isIndexableCity)
    .map((city) => ({ ...city, clubCount: getCityClubCount(city) }))
    .sort((a, b) => b.clubCount - a.clubCount || a.name.localeCompare(b.name));
  const profiles = stateIntroProfiles[state.code];
  const intro = getStateIntro(code).map((paragraph, i) => ({
    paragraph, profile: clubs.find(club => club.slug === profiles?.[i]),
  })).filter(({ profile }) => !profiles || profile);
  const resources = regionalResources(state.code);
  const chapterOrgs = getVerifiedChapterOrgsForState(code);
  // Sparse reviewed coverage carries no ads.
  const indexable = isIndexableState(state);
  // Only monetize a local comparison with editorial context and two visitor options.
  const showAds = indexable && intro.some(item => item.profile) && facts.filter(hasVisitOption).length >= 2;

  return (
    <div data-local-ads={showAds ? "eligible" : "off"} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {showAds && <AdSenseLoader />}
      <Breadcrumbs items={[{ label: 'States', href: '/states' }, { label: state.name }]} />

      <SchemaMarkup
        type="breadcrumb"
        items={[
          { name: 'Home', url: '/' },
          { name: 'States', url: '/states' },
          { name: state.name, url: `/state/${state.code}` },
        ]}
      />


      <div className="mb-8 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Motorcycle Clubs in {state.name}
        </h1>
        <div className="flex flex-wrap gap-x-5 mb-3 text-amber-800 underline">
          {clubs.length > 0 && <a className="py-3" href="#directory">{clubs.length} reviewed {clubs.length === 1 ? 'profile' : 'profiles'}</a>}
          {chapters.length > 0 && <a className="py-3" href="#chapters">{chapters.length} chapter {chapters.length === 1 ? 'listing' : 'listings'}</a>}
          {guestCount > 0 && <Link className="py-3" href={`/search?state=${state.code}&guest=1`}>All guest and event notes ({guestCount})</Link>}
          <Link className="py-3" href="/states#map">Club map</Link>
          {(clubs.length > 0 || chapters.length > 0) && <Link className="py-3" href={`/search?state=${state.code}`}>Search {state.name}</Link>}
          {clubs.length > 0 && <Link className="py-3" href={`/compare?state=${state.code}`}>Compare costs and time</Link>}
          {resources.length > 0 && <a className="py-3" href="#regional">{state.code === 'ct' ? 'Club history' : 'Regional options'}</a>}
          {thinClubs.length > 0 && <a className="py-3" href="#basic">Missing a club?</a>}
        </div>
        {clubs.length > 0 && intro.map(({ paragraph, profile }, i) => (
          <p key={i} className={i === 0 ? 'text-lg text-gray-700 mb-4 leading-relaxed' : 'text-gray-700 mb-4 leading-relaxed'}>
            {paragraph}{' '}
            {profile && profile.slug !== intro[i + 1]?.profile?.slug && (
              <Link className="font-medium underline text-amber-800" href={`/clubs/${profile.slug}`}>{profile.name} details and sources</Link>
            )}
          </p>
        ))}
      </div>
      <VisitLinks state={state.code} facts={facts} />
      {activities.length > 0 && (
        <section className="mb-8 rounded-xl bg-paper p-5" aria-label="Riding activities">
          <h2 className="text-xl font-bold">Riding activities in {state.name}</h2>
          <p className="mt-1 text-sm text-gray-700">Each link counts profiles with a source for that activity. A club can appear in several groups.</p>
          <div className="flex flex-wrap gap-x-5">
            {activities.map(({ activity, count }) => (
              <Link key={activity} className="py-3 text-amber-800 font-semibold underline" href={`/search?state=${state.code}&activity=${activity}`}>
                {ACTIVITY_LABELS[activity]} ({count})
              </Link>
            ))}
          </div>
        </section>
      )}
      <FirstVisits clubs={clubs} />

      {resources.length > 0 && (
        <section id="regional" aria-labelledby="regional-title" className="mb-10 scroll-mt-24">
          <h2 id="regional-title" className="text-2xl font-bold mb-2">{state.code === 'ct' ? 'Connecticut club history' : 'Regional options in ' + state.name}</h2>
          {state.code !== 'ct' && <p className="text-gray-700 mb-3 max-w-3xl">Some groups rotate meeting places or cover several cities. Use these sources to check eligibility and where to start. Past events illustrate what to ask about before you travel.</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {resources.map(item => (
              <section key={item.id} id={`resource-${item.id}`} className="rounded-lg border p-4 scroll-mt-24 target:ring-2 target:ring-amber-700">
                <h3 className="font-bold text-lg">{item.name}</h3>
                <p className="text-gray-700 mt-2">{item.body}</p>
                <ul className="flex flex-wrap gap-x-4 mt-2 text-sm">
                  {item.sources.map(source => (
                    <li key={source.url}><a className="inline-block py-2 underline text-amber-800" rel="noopener noreferrer" href={source.url}>{source.label}</a></li>
                  ))}
                </ul>
                {item.sources.length > 0 && <p className="text-sm text-gray-600">
                  Sources checked <time dateTime={item.sources[0].checkedAt}>{item.sources[0].checkedAt}</time>
                </p>}
              </section>
            ))}
          </div>
        </section>
      )}

      {chapterOrgs.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Chapter directories for {state.name}</h2>
          <p className="text-gray-600 mb-3">Some organizations list a city and others name only {state.name}. Check the coverage notes and source dates. A chapter listing alone gives no permission to visit.</p>
          <ul className="space-y-2">
            {chapterOrgs.map((org) => (
              <li key={org.slug}><Link href={`/chapters/${org.slug}#state-${state.code}`} className="text-amber-700 hover:underline">{org.name} chapters in {state.name}</Link>{chapterCoverageLabel(org, state.code) && <span className="text-sm text-gray-700"> · {chapterCoverageLabel(org, state.code)}</span>}</li>
            ))}
          </ul>
        </section>
      )}

      {chapters.length > 0 && (
        <details className="mb-8 scroll-mt-24" id="chapters">
          <summary className="cursor-pointer font-semibold py-3">Chapter listings by city in {state.name}</summary>
          <ul className="sm:columns-2 lg:columns-3 gap-6">
            {chapters.map(chapter => (
              <li key={chapter.slug} className="break-inside-avoid">
                <Link className="inline-block py-3 underline text-amber-800" href={chapter.directoryHref!}>
                  {capitalizeCity(chapter.City)} · {chapter.name}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}

      {cities.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Compare motorcycle clubs by city in {state.name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {cities.map((city) => (
              <Link
                key={`${city.state}-${city.slug}`}
                href={`/city/${city.state}/${city.slug}`}
                className="bg-white rounded-lg p-3 border border-gray-200 hover:border-gray-300 hover:shadow-md transition text-center"
              >
                <span className="font-medium text-gray-900 text-sm">{capitalizeCity(city.name)} clubs</span>
                <span className="block text-xs text-gray-500 mt-1">{city.clubCount} reviewed profiles</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {regionalGuide && comparisonRows.length > 0 && <p className="mt-8"><Link href={`/guides/${regionalGuide.slug}`} className="font-semibold text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}
      {market && regionalGuide && comparisonRows.length > 0 && <RegionalShortlist rows={comparisonRows} marketId={market.id} title={market.title} guide={`/guides/${regionalGuide.slug}`} />}

      <section id="directory" className="scroll-mt-24">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Source-reviewed profiles in {state.name}</h2>
        {clubs.length === 0 ? (
          <p>No reviewed profiles here yet. <Link className="underline" href="/states">Browse other states</Link> or <Link className="underline" href="/submit">suggest a club</Link>.</p>
        ) : <p className="text-gray-600 mb-6">
          {clubs.length} {clubs.length === 1 ? 'profile has' : 'profiles have'} a summary checked against named sources.
          Compare activities and published membership information below. Check each profile for the fields reviewed;
          confirm current location and guest access directly before visiting.
        </p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {clubs.map(club => (
            <ClubCard key={club.slug} club={toPublicClub(club)} />
          ))}
        </div>
      </section>

      <LegacyEntryLink targets={getLegacyEntryTargets(state.code, 'state')} />
      {thinClubs.length > 0 && (
        <section id="basic" className="mt-10 border-t border-gray-200 pt-6">
          <h2 className="text-xl font-bold">Looking for another name?</h2>
          <p className="mt-2 text-gray-700">Older records can help identify a missing club or report a correction. Names and cities may be outdated.</p>
          <Link className="inline-block py-3 underline text-amber-800" href={basicLookup(state.code)}>
            Look up {thinClubs.length} basic {thinClubs.length === 1 ? 'entry' : 'entries'} in {state.name}
          </Link>
        </section>
      )}
      {showAds && <AdSlot placement="inline" className="mt-16 mb-10" />}
    </div>
  );
}
