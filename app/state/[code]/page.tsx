import FirstVisits from '@/components/FirstVisits';
import { getGuide } from '@/lib/guides';
import ClubComparison from '@/components/ClubComparison';
import { getMarketClubs, markets } from '@/lib/markets';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { toPublicClub } from '@/lib/club-projection';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ClubCard from '@/components/ClubCard';
import SchemaMarkup from '@/components/SchemaMarkup';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import { getClubsByState, isMotorcycleClub, isChapterListing, getAllStates, getStateByCode, getCitiesByState, getStateSummary, getCityClubCount, getListableClubsByState, getThinClubsByState, isIndexableCity, isIndexableState } from '@/lib/data';
import { getStateIntro, stateIntroProfiles } from '@/lib/state-intros';
import { attachImages, sortForDisplay } from '@/lib/images';
import { capitalizeCity, joinNames, lowerFirst, SITE_URL } from '@/lib/utils';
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

  const summary = getStateSummary(code);
  return {
    title: stateTitle(state.name, summary.clubCount),
    description: `Browse motorcycle club listings in ${state.name}. Check coverage, club sources and guest arrangements before you visit.`,
    alternates: { canonical: `/state/${state.code}` },
    // Sparse reviewed coverage remains usable without index or ad eligibility.
    ...(isIndexableState(state) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: `Motorcycle Clubs in ${state.name}`,
      description: `Find ${summary.clubCount} motorcycle clubs in ${state.name}.`,
      url: `${SITE_URL}/state/${state.code}`,
    },
  };
}

export default async function StatePage({ params }: PageProps) {
  const { code } = await params;
  const state = getStateByCode(code);
  if (!state) notFound();

  const clubs = attachImages(sortForDisplay(getListableClubsByState(code)));
  const chapters = getClubsByState(code).filter(club => isMotorcycleClub(club) && isChapterListing(club))
    .sort((a, b) => a.City.localeCompare(b.City) || a.name.localeCompare(b.name)).map(toPublicClub);
  const hasGuestDetails = clubs.some(club => {
    const facts = toPublicComparisonRow(club)?.facts;
    return facts?.guestParticipation && facts.contactUrl;
  });
  const market = markets.find(entry => entry.state === code);
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const comparisonRows = market ? getMarketClubs(market.id)
    .map(toPublicComparisonRow).filter(row => row !== undefined) : [];
  const thinClubs = getThinClubsByState(code).sort((a, b) => a.City.localeCompare(b.City) || a.name.localeCompare(b.name));
  // Only cities with their own indexable page are linked from the grid.
  const cities = getCitiesByState(code)
    .filter(isIndexableCity)
    .map((city) => ({ ...city, clubCount: getCityClubCount(city) }))
    .sort((a, b) => b.clubCount - a.clubCount || a.name.localeCompare(b.name));
  const summary = getStateSummary(code);
  const profiles = stateIntroProfiles[state.code];
  const intro = getStateIntro(code).map((paragraph, i) => ({
    paragraph, profile: clubs.find(club => club.slug === profiles?.[i]),
  })).filter(({ profile }) => !profiles || profile);
  const chapterOrgs = getVerifiedChapterOrgsForState(code);
  // Sparse reviewed coverage carries no ads.
  const indexable = isIndexableState(state);

  const topGroups = summary.groups.slice(0, 3);
  const faq = [
    {
      question: `How many motorcycle clubs are in ${state.name}?`,
      answer: `This directory lists ${summary.clubCount} motorcycle clubs in ${state.name} across ${summary.cityCount} cities. ${summary.withWebsite} have a website on file and ${summary.withPhone} list a phone number.`,
    },
    {
      question: `What kinds of motorcycle clubs are in ${state.name}?`,
      answer: topGroups.length
        ? `The largest groups are ${joinNames(topGroups.map((g) => `${lowerFirst(g.group)} (${g.count})`))}. These estimates use imported names and categories. Confirm how each club describes itself.`
        : `There are no categorized entries here yet.`,
    },
    {
      question: `How do I join a motorcycle club in ${state.name}?`,
      answer: `Pick clubs whose riding style and time commitment match yours, look for an advertised public ride or event, and ask a member how the club brings in new people. Check whether you need a member invitation or advance registration before attending. See our guide on how to join a motorcycle club.`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {indexable && <AdSenseLoader />}
      <Breadcrumbs items={[{ label: 'States', href: '/states' }, { label: state.name }]} />

      <SchemaMarkup
        type="breadcrumb"
        items={[
          { name: 'Home', url: '/' },
          { name: 'States', url: '/states' },
          { name: state.name, url: `/state/${state.code}` },
        ]}
      />
      {summary.clubCount > 0 && <SchemaMarkup type="faq" items={faq} />}

      <div className="mb-8 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Motorcycle Clubs in {state.name}
        </h1>
        <div className="flex flex-wrap gap-x-5 mb-3 text-amber-800 underline">
          {clubs.length > 0 && <a className="py-3" href="#directory">{clubs.length} reviewed {clubs.length === 1 ? 'profile' : 'profiles'}</a>}
          {thinClubs.length > 0 && <a className="py-3" href="#basic">{thinClubs.length} basic entries</a>}
          {chapters.length > 0 && <a className="py-3" href="#chapters">{chapters.length} chapter {chapters.length === 1 ? 'listing' : 'listings'}</a>}
          {hasGuestDetails && <Link className="py-3" href={`/search?state=${state.code}&guest=1`}>Clubs with guest information</Link>}
          <Link className="py-3" href={`/search?state=${state.code}`}>Search {state.name}</Link>
        </div>
        {summary.clubCount > 0 && intro.map(({ paragraph, profile }, i) => (
          <p key={i} className={i === 0 ? 'text-lg text-gray-700 mb-4 leading-relaxed' : 'text-gray-700 mb-4 leading-relaxed'}>
            {paragraph}{' '}
            {profile && profile.slug !== intro[i + 1]?.profile?.slug && (
              <Link className="font-medium underline text-amber-800" href={`/clubs/${profile.slug}`}>{profile.name} details and sources</Link>
            )}
          </p>
        ))}
      </div>
      <FirstVisits clubs={clubs} />

      {chapterOrgs.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Chapter directories for {state.name}</h2>
          <p className="text-gray-600 mb-3">These organization directories include public sources for chapters in {state.name}. Some sources name only the state; others identify a city. Review sources and coverage notes on each page.</p>
          <ul className="space-y-2">
            {chapterOrgs.map((org) => (
              <li key={org.slug}><Link href={`/chapters/${org.slug}#state-${state.code}`} className="text-amber-700 hover:underline">{org.name} chapters in {state.name}</Link></li>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Cities in {state.name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {cities.map((city) => (
              <Link
                key={`${city.state}-${city.slug}`}
                href={`/city/${city.state}/${city.slug}`}
                className="bg-white rounded-lg p-3 border border-gray-200 hover:border-gray-300 hover:shadow-md transition text-center"
              >
                <span className="font-medium text-gray-900 text-sm">{capitalizeCity(city.name)}</span>
                <span className="block text-xs text-gray-500 mt-1">{city.clubCount} reviewed profiles</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {regionalGuide && comparisonRows.length > 0 && <p className="mt-8"><Link href={`/guides/${regionalGuide.slug}`} className="font-semibold text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}
      {market && comparisonRows.length > 0 && <ClubComparison rows={comparisonRows} marketId={market.id} heading={`Compare ${market.title} clubs`} />}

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

      {thinClubs.length > 0 && (
        <section id="basic" className="mt-12 scroll-mt-24">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Basic directory entries in {state.name}</h2>
          <p className="text-sm text-gray-500 mb-4">
            These entries have not completed the source review needed for a full profile. Names and locations may be
            outdated. Links are recorded contacts, not confirmation that a club is active or accepting members.
            Club officers can <Link href="/contact" className="text-amber-700 hover:underline">send details</Link> to expand or correct an entry.
          </p>
          <ul className="columns-1 sm:columns-2 lg:columns-3 gap-6 text-sm text-gray-700">
            {thinClubs.map((club) => (
              <li key={club.slug} id={club.slug} className="mb-1 break-inside-avoid scroll-mt-24">
                {club.website ? (
                  <a href={club.website} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-amber-700">{club.name}</a>
                ) : (
                  <span>{club.name}</span>
                )}
                <span className="text-gray-600"> · {capitalizeCity(club.City)}</span>
                {(club.phone || club.address) && (
                  <details className="text-xs text-gray-600 mb-3 mt-1">
                    <summary className="cursor-pointer hover:text-amber-700">Recorded contact details</summary>
                    {club.phone && <p className="mt-1">Phone on file: <a href={`tel:${club.phone}`} className="text-amber-700 hover:underline">{club.phone}</a></p>}
                    {club.address && <p className="mt-1">Address on file: {club.address}</p>}
                    <p className="mt-1">Unreviewed details. Confirm the club and location before visiting.</p>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {summary.clubCount > 0 && <section className="mt-12 max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Motorcycle Clubs in {state.name}: Questions</h2>
        <dl className="space-y-6">
          {faq.map((item) => (
            <div key={item.question}>
              <dt className="font-semibold text-gray-900">{item.question}</dt>
              <dd className="text-gray-600 mt-1">
                {item.answer}
                {item.question.startsWith('How do I join') && (
                  <> <Link href="/guides/how-to-join-a-motorcycle-club" className="text-amber-700 hover:underline">Read the guide</Link>.</>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>}
      {indexable && <AdSlot placement="inline" className="mt-16 mb-10" />}
    </div>
  );
}
