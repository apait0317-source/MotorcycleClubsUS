import RideMatch from '@/components/RideMatch';
import ClubDiscoveryFacts from '@/components/ClubDiscoveryFacts';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { getMarketClubs, markets } from '@/lib/markets';
import { isMarketId } from '@/lib/analytics';
import { getGuide } from '@/lib/guides';
import { getVerifiedChapterOrgs, getVerifiedChapterProfile } from '@/lib/verified-chapters';
import { displayCategory, toPublicClub } from '@/lib/club-projection';
import type { Club } from '@/lib/types';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import ClubCard from '@/components/ClubCard';
import { chapterOrgForId } from '@/lib/chapter-orgs';
import ClubImageGallery from '@/components/ClubImageGallery';
import SchemaMarkup from '@/components/SchemaMarkup';
import { canOfferLink } from '@/lib/link-review';
import { isAdEnabled } from '@/lib/ads';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import { hasGuestInformation, hasVisitOption, hasVisitorInformation } from '@/lib/market-discovery';
import { clubRoute, getListableClubsByState, getAllClubs, getClubBySlug, getRelatedClubs, isIndexableClub, isTemplateDescription, isIndexableCity, getCityBySlug } from '@/lib/data';
import { getClubImages, getPrimaryImagePath } from '@/lib/images';
import { correctionHref } from '@/lib/contact';
import { reviewedFieldsCheckedAt } from '@/lib/enrichment';
import { capitalizeCity, SITE_URL } from '@/lib/utils';
import { clubMetaDescription, clubTitle } from '@/lib/seo';

// A contact form is no evidence for a street address or a map pin.
// Use the same reviewed fields for human readers, previews and JSON-LD.
function profileContact(club: Club) {
  const review = club.editorial;
  const website = review?.changes.website === club.website ||
    review?.evidence.some(source => source.url === club.website);
  return {
    ...club,
    phone: review?.changes.phone || '',
    address: review?.changes.location?.address || '',
    website: website && canOfferLink(club.website) ? club.website : '',
  };
}

// These profiles now answer event questions, often via a dated flyer or a
// public discussion. Keep the existing placement hold until a separate review.
const pendingPlacementReview = new Set([
  // Keep newly published profiles separate from placement approval.
  'abate-of-anchorage-inc-anchorage-ak',
  'arizona-trail-riders-cave-creek-az',
  'arrowhead-enduro-club-two-harbors-mn',
  'buckeye-beemers-columbus-oh',
  'willamette-valley-hog-eugene-or',
  'sunset-chapter-1815-portland-or',
  'sovereign-souls-motorcycle-club-houston-tx',
  'sheboygan-hog-chapter-sheboygan-wi',
  'north-alabama-trail-riders-assn-madison-al',
  'southeastern-trials-riders-association-chattanooga-tn',
  'oklahoma-trail-riders-broken-arrow-ok',
  'downed-bikers-association-oklahoma-city-ok',
  'ridge-runners-enduro-team-of-mississippi-meridian-ms',
  'birmingham-hog-chapter-0030-trussville-al',
  'cajun-hog-chapter-1681-scott-la',
  'middle-tennessee-imrg-1921-murfreesboro-tn',
  'jackson-harley-owners-group-jackson-ms',
  'kentuckiana-hog-chapter-2032-louisville-ky',
  'laramie-county-riders-association-cheyenne-wy',
  'wyoming-motorcycle-trials-association-mills-wy',
  'dust-devils-mc-sun-valley-nv',
  'european-motorcycle-owners-of-las-vegas-nv',
  'hawaii-motorsports-association-haleiwa-hi',
  'honolulu-hog-chapter-honolulu-hi',
  'kenai-peninsula-racing-lions-motocross-kenai-ak',
  'heartland-wings-gwta-chapter-a-omaha-ne',
  'dhd-omaha-hog-chapter-4411-omaha-ne',
  'sioux-falls-hog-chapter-4871-sioux-falls-sd',
  'black-hills-hog-chapter-5357-rapid-city-sd',
  'rock-and-roll-trials-club-sanford-me',
  'patriot-guard-riders-west-virginia-charleston-wv',
  'bmw-riders-of-southern-maine-topsham-me',
  'southern-maine-portland-hog-4708-gorham-me',
  'cycle-conservation-club-of-vermont-johnson-vt',
  'bmw-motorcycle-owners-of-vermont-barnard-vt',
  'vespa-club-of-dc-washington-dc',
  'vfw-riders-post-6418-saint-albans-wv',
  'southern-cruisers-mountaineer-267-morgantown-wv',
  'nam-knights-of-america-capital-chapter-washington-dc',
  'alamo-city-gypsy-mc-san-antonio-tx',
  'baca-michigan-detroit-mi',
  'blue-comet-motorcycle-club-skippack-pa',
  'bmw-motorrad-club-northern-illinois-hoffman-estates-il',
  'breakaways-riding-club-cypress-tx',
  'chicago-hog-chicago-il',
  'chicago-region-bmw-owners-association-niles-il',
  'dallas-hog-dallas-tx',
  'freedom-cruisers-riding-club-macomb-mi',
  'gold-wing-touring-association-wings-of-eagles-kalamazoo-mi',
  'gypsy-mc-intl-crossroads-chapter-bloomington-tx',
  'king-philip-trail-riders-attleboro-ma',
  'merrimack-valley-hog-3185-lowell-ma',
  'miami-hog-miami-fl',
  'michigan-ontario-trials-association-oxford-mi',
  'moving-violations-motorcycle-club-boston-ma',
  'muskegon-motorcycle-club-clarksville-mi',
  'north-texas-norton-owners-association-irving-tx',
  'pagoda-motorcycle-club-birdsboro-pa',
  'rolling-thunder-chapter-2-illinois-wauconda-il',
  'twin-rose-lady-riders-mount-joy-pa',
  'delmarva-riders-hagerstown-md',
  'queensboro-mc-bellerose-ny',
  'white-rose-motorcycle-club-silver-spring-md',
  'vespa-club-puerto-rico-san-juan-pr',
  'puerto-rico-harley-owners-group-guaynabo-pr',
  'imrg-new-braunfels-new-braunfels-tx',
  'buffalo-soldiers-motorcycle-club-hartford-ct',
  'arkansas-dirt-riders-inc-bryant-ar',
  'central-arkansas-chapter-harley-owners-group-little-rock-ar',
  'christian-motorcyclists-association-hatfield-ar',
  'greater-atlanta-british-motorcycle-association-alpharetta-ga',
  'atlanta-hog-atlanta-ga',
  'cherokee-cycle-club-inc-buford-ga',
  'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga',
  'atlanta-motorcycle-club-winder-ga',
  'madison-motorcycle-club-madison-wi',
  'wisconsin-bmw-motorcycle-club-inc-milwaukee-wi',
  'kettle-moraine-sport-riders-inc-west-bend-wi',
  'wisconsin-dual-sport-riders-fall-river-wi',
  'valley-springs-motorcycle-club-inc-bay-city-wi',
  'driftless-dual-sport-riders-monona-wi',
  'wisconsin-observed-trials-association-prairie-du-chien-wi',
  'east-bay-rats-mc-berkeley-ca',
  'kentucky-vulcan-riders-lexington-ky',
  // New official contact and eligibility facts await a separate placement review.
  'lonsmen-motorcycle-club-of-new-england-sharon-ma',
  'asgard-mc-gulfport-ms',
  'association-motorcycle-club-jonesboro-ar',
  'bull-city-riders-durhamnc-durham-nc',
  'motorcycle-charity-associates-inc-huntington-beach-ca',
  'one-blood-mc-jacksonville-fl',
  'scorpions-mc-oakland-county-south-lyon-mi',
  'stnmc-anchorage-ak',
  'tru-ryderz-motorcycle-club-columbus-ga',
  'american-gold-wing-association-winter-haven-fl',
  'american-voyager-association-pembroke-pnes-fl',
  'central-florida-motorcycle-riders-headquarters-orlando-fl',
  'gideons-motorcycle-club-miami-fl',
  'grand-kankakee-trail-riders-la-porte-in',
  'marine-riders-michiana-elkhart-in',
  'midwest-mc-indianapolis-in',
  'old-school-dirt-riders-inc-nokomis-fl',
  'sarasota-area-dirt-riders-association-arcadia-fl',
  'suncoast-brotherhood-tampa-fl',
  'treasure-coast-trail-riders-inc-fort-pierce-fl',
]);

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Every club URL is settled at build time from data/clubs.json. Unknown slugs
// and non-club rows 404. Basic entries and chapter rows prerender a redirect.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllClubs()
    .filter((club) => {
      // An alias slug resolves to its canonical profile.
      const resolved = getClubBySlug(club.slug);
      return resolved !== undefined && clubRoute(resolved).kind !== 'not-found';
    })
    .map((club) => ({ slug: club.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const club = getClubBySlug(slug);

  if (!club) {
    return { title: 'Club Not Found' };
  }

  if (club.editorial?.listingStatus === 'excluded') {
    return {
      title: 'Listing unavailable',
      description: 'This entry is not included in the current motorcycle club directory.',
      alternates: { canonical: `/clubs/${club.slug}` },
      robots: { index: false, follow: true },
    };
  }

  // The destination owns the metadata for redirected basic and chapter listings.
  if (!isIndexableClub(club)) return { robots: { index: false, follow: true } };

  const cityName = capitalizeCity(club.City);

  const description = clubMetaDescription(profileContact(club));
  const photo = getPrimaryImagePath(club);

  return {
    title: clubTitle(club),
    alternates: { canonical: `/clubs/${club.slug}` },
    description,
    openGraph: {
      title: `${club.name} - ${cityName}, ${club.stateName}`,
      description,
      url: `${SITE_URL}/clubs/${club.slug}`,
      images: photo ? [{ url: photo }] : undefined,
    },
  };
}

export default async function ClubPage({ params }: PageProps) {
  const { slug } = await params;
  const club = getClubBySlug(slug);

  if (!club) {
    notFound();
  }
  if (club.slug !== slug) permanentRedirect(`/clubs/${club.slug}`);

  const route = clubRoute(club);
  if (route.kind === 'not-found') notFound();
  // Basic entries and chapter rows have anchored destinations in separate lists.
  if (route.kind === 'redirect') permanentRedirect(route.href);

  if (route.kind === 'unavailable') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Listing unavailable</h1>
        <p className="text-gray-700 mb-4">
          This entry is not included in the current motorcycle club directory. This does not establish that an
          organization has closed. Browse the current profiles or contact us about a listing correction.
        </p>
        <div className="flex flex-wrap gap-6">
          <Link href="/states" className="text-amber-700 hover:underline">Browse current profiles</Link>
          <Link href={correctionHref(club.name, club.slug)} className="text-amber-700 hover:underline">Suggest a correction</Link>
        </div>
      </div>
    );
  }

  const comparisonRow = toPublicComparisonRow(club);
  const coreCheck = club.editorial && reviewedFieldsCheckedAt(club.editorial);
  const latestCheck = [coreCheck, ...Object.values(comparisonRow?.sources ?? {})
    .flat().map(source => source.checkedAt)].filter(Boolean).sort().at(-1);
  const contact = profileContact(club);
  const hasPath = Boolean(comparisonRow?.facts.contactUrl);
  const needsHelp = !comparisonRow || !hasVisitorInformation(comparisonRow.facts);
  const guestAlternative = needsHelp && getListableClubsByState(club.State).some(other =>
    other.slug !== club.slug && hasGuestInformation(toPublicComparisonRow(other)?.facts));
  const market = markets.find(entry => entry.state === club.State && getMarketClubs(entry.id).some(row => row.slug === club.slug));
  const regionalGuide = market ? getGuide(market.guideSlug) : undefined;
  const parent = getVerifiedChapterOrgs().find(org => org.chapters.some(chapter =>
    chapter.existingClubSlug && getVerifiedChapterProfile(chapter)?.slug === club.slug));
  const images = getClubImages(club.place_id);
  const category = displayCategory(club);
  const relatedClubs = getRelatedClubs(club, 4);
  const cityRecord = getCityBySlug(club.State, club.citySlug);
  const cityHasPage = cityRecord ? isIndexableCity(cityRecord) : false;
  const amaChartered = isTemplateDescription(club.description);
  const chapterOrg = chapterOrgForId(club.place_id);
  // Profiles can be indexed before their visiting or joining information is ready for ads.
  // Publishing a new contact should never opt a profile into automatic ads.
  // A past event or a vehicle requirement alone is useful context, but
  // offers no current way to participate. Keep it visible and ad-free.
  const showAds = isAdEnabled('inline') && !needsHelp && !pendingPlacementReview.has(club.slug)
    && Boolean(comparisonRow?.facts.membershipEligibility || hasVisitOption(comparisonRow?.facts));
  const showDescription = Boolean(club.description) && !amaChartered;
  const cityName = capitalizeCity(club.City);
  // A source used only to remove an unrelated website should not offer that
  // domain to visitors again as a reference link.
  const publicSourceUrls = club.editorial ? [...new Set(club.editorial.evidence
    .filter(source => !(club.editorial!.changes.website === '' && source.fields.every(field => field === 'website')))
    .map(source => source.url).filter(canOfferLink))] : [];
  const amaSource = publicSourceUrls.includes(club.link) && /americanmotorcyclist\.com/i.test(club.link);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {showAds && <AdSenseLoader />}
      <Breadcrumbs
        items={[
          { label: 'States', href: '/states' },
          { label: club.stateName, href: `/state/${club.State}` },
          ...(cityHasPage ? [{ label: cityName, href: `/city/${club.State}/${club.citySlug}` }] : []),
          { label: club.name },
        ]}
      />

      {isIndexableClub(club) && <SchemaMarkup type="club" club={contact} parentOrganization={parent ? { name: parent.name, url: `/chapters/${parent.slug}` } : undefined} />}

      <SchemaMarkup
        type="breadcrumb"
        items={[
          { name: 'Home', url: '/' },
          { name: 'States', url: '/states' },
          { name: club.stateName, url: `/state/${club.State}` },
          ...(cityHasPage ? [{ name: cityName, url: `/city/${club.State}/${club.citySlug}` }] : []),
          { name: club.name, url: `/clubs/${club.slug}` },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 min-w-0">
          <div className="mb-8">
            {images.length === 0 && category && (
              <p className="text-sm font-medium text-amber-700 mb-2">{category}</p>
            )}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{club.name}</h1>

            {chapterOrg && (
              <p className="text-gray-600 mb-4">
                A chapter of the {chapterOrg.name}.{' '}
                <Link href={`/chapters/${chapterOrg.slug}`} className="text-amber-700 hover:underline">
                  See all {chapterOrg.short} chapters
                </Link>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className="text-gray-600">
                {cityName}, {club.stateName}
              </span>
            </div>

            {club.website && !canOfferLink(club.website) && (
              <p className="my-4 text-amber-900">We’ve withheld the website link because we couldn’t verify it as a reliable destination.
                Confirm this club’s current activity and visitor arrangements before traveling.</p>
            )}
            {comparisonRow?.facts.ridingArea && (
              <p className="text-gray-800">
                <strong>Riding area</strong> · {comparisonRow.facts.ridingArea}{' '}
                {comparisonRow.sources.ridingArea?.map(source => (
                  <a className="inline-block max-w-full break-words mr-3 py-2 underline text-sm text-amber-800" key={source.url + source.checkedAt} href={source.url}>
                    {source.url === comparisonRow.facts.contactUrl ? 'Contact location' : new URL(source.url).hostname.replace(/^www\./, '')} · {source.checkedAt}
                  </a>
                ))}
              </p>
            )}
            {comparisonRow && <ClubDiscoveryFacts row={comparisonRow} marketId={market && isMarketId(market.id) ? market.id : undefined} />}
            {needsHelp && (
              <div className="my-4 border-l-4 border-amber-600 pl-4 text-gray-800">
                {!hasPath && <p>We couldn’t verify a direct club contact. Confirm the organizer and date before traveling or sending payment.</p>}
                {guestAlternative ? (
                  <Link href={`/search?state=${club.State}&guest=1`} className="inline-block py-3 font-semibold text-amber-800 underline">
                    Compare {club.stateName} clubs with published guest or event rules
                  </Link>
                ) : (
                  <Link href="/guides/can-i-ride-as-a-guest" className="inline-block py-3 font-semibold text-amber-800 underline">
                    How to check an invitation before you go
                  </Link>
                )}
                <p className="text-sm">
                  {hasPath ? 'Have a rider registration page or guest policy?'
                    : comparisonRow?.facts.eventContactUrl ? 'Know a club contact for questions beyond this event?'
                      : 'Have a public chapter link for inquiries?'}{' '}
                  <Link href={correctionHref(club.name, club.slug)} className="underline text-amber-800">Send the directory a source</Link>.
                  {' '}Share a public link and leave out personal details.
                </p>
              </div>
            )}
            {!hasPath && contact.website && club.editorial?.changes.website && (
              <p className="my-4"><a href={contact.website} className="text-amber-800 font-semibold underline">Reviewed website ↗</a> · Confirm guest access before visiting.</p>
            )}
            {!needsHelp && <Link href="/guides/can-i-ride-as-a-guest" className="inline-block text-sm text-amber-800 underline mb-3">What to confirm before a guest ride</Link>}
            {comparisonRow && <div className="mb-4">
              <Link href={{ pathname: '/compare', query: { club: club.slug } }} className="home-link">
                Compare this club’s time and costs →
              </Link>
            </div>}
            {showDescription && (
              <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">{club.description}</p>
            )}
            {amaChartered && (
              <p className="text-gray-700 text-lg leading-relaxed">
                The source listing identifies {club.name} as an American Motorcyclist Association chartered organization.
                Charter types and event arrangements vary. Confirm current activity, membership requirements, event
                sanctioning, and insurance directly with the club.
              </p>
            )}

            {club.editorial && (
              <section aria-label="Information checked" className="mt-6 text-sm text-gray-600">
                <p>
                  Most recent field check: <time dateTime={latestCheck}>
                    {new Date(`${latestCheck}T00:00:00Z`).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
                    })}
                  </time>. Each source has its own check date.
                  {coreCheck !== latestCheck && <> Last check of profile details: <time dateTime={coreCheck}>{coreCheck}</time>.</>}
                </p>
                <p>
                  Reviewed: {['organization identity', 'listing classification',
                    ...(['description', 'website', 'phone', 'name', 'category', 'location'] as const).filter((field) =>
                      Object.hasOwn(club.editorial!.changes, field)),
                  ].join(', ')}
                </p>
                {publicSourceUrls.length > 0 && <p className="mt-3 font-medium text-gray-700">Sources</p>}
                <ul className="mt-1 space-y-1">
                  {publicSourceUrls.map((url) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noopener noreferrer nofollow external" className="text-amber-800 underline break-all">
                        {url}
                      </a>
                      {club.editorial!.evidence.filter(source => source.url === url && source.fields.some(field => !field.startsWith('discovery.')))
                        .map((source, index) => (
                          <span key={index} className="block">
                            {source.fields.filter(field => !field.startsWith('discovery.'))
                              .map(field => field === 'listingStatus' ? 'identity' : field === 'description' ? 'summary' : field).join(', ')}
                            {' · '}<time dateTime={source.checkedAt}>{source.checkedAt}</time>
                          </span>
                        ))}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mt-6">
              <Link
                href={correctionHref(club.name, club.slug)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Suggest a correction
              </Link>
            </div>
          </div>

          {parent && <p className="mb-6 text-sm text-gray-600">A source-listed chapter of {parent.name}. <Link href={`/chapters/${parent.slug}`} className="text-amber-700 hover:underline">View the chapter directory and sources</Link>.</p>}
          {regionalGuide && <p className="mb-8 text-sm"><Link href={`/guides/${regionalGuide.slug}`} className="font-medium text-amber-700 hover:underline">{regionalGuide.shortTitle} →</Link></p>}

          {images.length > 0 && (
            <div className="mb-6">
              <ClubImageGallery images={images} clubName={club.name} />
            </div>
          )}

          {(contact.address || contact.phone || (contact.website && contact.website !== comparisonRow?.facts.contactUrl)
            || amaChartered || (amaSource && club.link !== comparisonRow?.facts.contactUrl)) && (
          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Club Details</h2>
            <dl className="space-y-4">
              {contact.address && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Reviewed address</dt>
                  <dd className="text-gray-900 mt-1">{contact.address}</dd>
                </div>
              )}
              {contact.phone && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Phone</dt>
                  <dd className="mt-1">
                    <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">{contact.phone}</a>
                  </dd>
                </div>
              )}
              {contact.website && contact.website !== comparisonRow?.facts.contactUrl && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">{club.editorial?.changes.website ? 'Website' : 'Website on file'}</dt>
                  <dd className="mt-1">
                    <a href={contact.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                      {contact.website}
                    </a>
                  </dd>
                </div>
              )}
              {amaChartered && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Affiliation</dt>
                  <dd className="text-gray-900 mt-1">American Motorcyclist Association chartered club</dd>
                </div>
              )}
            </dl>

            {amaSource && club.link !== comparisonRow?.facts.contactUrl && (
              <div className="mt-6">
                <a
                  href={club.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  View AMA source
                </a>
              </div>
            )}
          </div>
          )}

          {comparisonRow && !needsHelp && <RideMatch current={comparisonRow} />}
          {relatedClubs.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Related clubs in {club.stateName}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedClubs.map((relatedClub) => (
                  <ClubCard key={relatedClub.slug} club={toPublicClub(relatedClub)} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Explore More</h3>
            <ul className="space-y-3">
              {cityHasPage && (
                <li>
                  <Link href={`/city/${club.State}/${club.citySlug}`} className="text-gray-600 hover:text-gray-900 transition flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    Compare motorcycle clubs in {cityName}
                  </Link>
                </li>
              )}
              <li>
                <Link href={`/state/${club.State}`} className="text-gray-600 hover:text-gray-900 transition flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Browse motorcycle clubs in {club.stateName}
                </Link>
              </li>
              <li>
                <Link href="/states" className="text-gray-600 hover:text-gray-900 transition flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Browse all states
                </Link>
              </li>
            </ul>
          </div>
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Before you make contact</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guides/how-to-verify-a-motorcycle-club" className="text-amber-700 hover:underline">How to verify a motorcycle club</Link></li>
              <li><Link href="/guides/how-to-join-a-motorcycle-club" className="text-amber-700 hover:underline">How to join a motorcycle club</Link></li>
              <li><Link href="/guides/types-of-motorcycle-clubs" className="text-amber-700 hover:underline">Types of motorcycle clubs</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      {showAds && <AdSlot placement="inline" className="mt-16 mb-10" />}
    </div>
  );
}
