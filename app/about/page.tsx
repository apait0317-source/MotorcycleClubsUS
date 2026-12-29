import { Metadata } from 'next';
import Link from 'next/link';
import { AFFILIATE_DISCLOSURE } from '@/lib/affiliates';
import { getSiteStats, getIndexableClubs, getMotorcycleClubs, isChapterListing } from '@/lib/data';
import { getVerifiedChapterOrgs } from '@/lib/verified-chapters';
import { guides } from '@/lib/guides';
import { SITE_NAME } from '@/lib/utils';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About Us',
  description: `About ${SITE_NAME}: what the directory lists, where the listings come from, and how the site is funded.`,
};

const check = (
  <svg className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
  </svg>
);

export default function AboutPage() {
  // Every figure on this page comes from the data files.
  const stats = getSiteStats();
  const reviewedCount = getIndexableClubs().length;
  const chapterCount = getMotorcycleClubs().filter(isChapterListing).length;
  const cityListings = getVerifiedChapterOrgs().reduce((sum, org) => sum + org.chapters.length, 0);
  const basicCount = stats.clubCount - reviewedCount - chapterCount;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">About {SITE_NAME}</h1>

      <div className="prose prose-lg max-w-none">
        <p className="text-xl text-gray-600 mb-8">
          {SITE_NAME} helps riders compare {reviewedCount} source-reviewed profiles. We also list{' '}
          <Link className="underline" href="/chapters">{chapterCount} chapter records</Link> and keep{' '}
          {basicCount.toLocaleString()} basic records in a separate lookup. The {stats.clubCount.toLocaleString()} total
          counts records, including possible duplicates. Separately, our research on national rosters covers
          {' '}{cityListings} city listings, including historical entries. The same chapter can appear in more
          than one source. These totals cannot tell us how many groups are active.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">What the directory offers</h2>
        <ul className="space-y-3 text-gray-600 mb-6">
          <li className="flex items-start gap-2">
            {check}
            <span>Club type and city, with links to official contacts where available. Use the <Link href="/compare" className="underline">comparison worksheet</Link> to estimate costs and time for up to three profiles.</span>
          </li>
          <li className="flex items-start gap-2">
            {check}
            <span>
              {guides.length} plain-language <Link href="/guides" className="text-amber-700 hover:underline">rider guides</Link> on
              how clubs work, how to join one, and how to behave around clubs and on group rides
            </span>
          </li>
          <li className="flex items-start gap-2">
            {check}
            <span>Search by name, city, state, riding activity or published guest information. City pages compare at least two reviewed profiles.</span>
          </li>
        </ul>

        <p className="text-gray-600 mb-6">
          The <Link href="/states#map" className="underline">map</Link> counts reviewed profiles by their listed state.
          A race, meeting or ride may take place in a different state. Check the riding area before making plans.
          A zero on the map means we have no documented match for that filter. The map works without accessing your device location.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Where the listings come from</h2>
        <p className="text-gray-600 mb-4">
          Listings come from club websites, published charter lists, public business listings, and submissions from
          riders and club officers. Chapter listings for the American Motorcyclist Association link to the
          association&apos;s public charter search.
        </p>
        <p className="text-gray-600 mb-6">
          Full profiles need an original description supported by a recorded source review. Photos and contact
          fields alone do not qualify an entry. State pages link to a separate list of basic entries for corrections.
          We withhold unverified contact details and street directions in that list. In the state profile grid,
          clubs with approved photos appear first. Within each group we sort by name. No club pays for a profile
          or to move up.
        </p>

        <p className="text-gray-600 mb-6">
          We withhold club photos when we cannot match the file to permission for use on this site and in shared previews.
          To report an image issue, <Link className="underline" href="/contact">send the page link and the name of the club</Link>.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">How information is checked</h2>
        <p className="text-gray-600 mb-4">
          Profiles with an Information checked date include links to the sources used and name the fields reviewed.
          Dates beside individual sources show when we checked each detail. A calendar check covers the published schedule at that time. Plans may change, and a contact city can be far from a ride’s starting point.
        </p>
        <p className="text-gray-600 mb-6">
          Club activity, membership requirements, and contact details can change after a review. Confirm current information
          with the club before visiting or applying. A directory listing is not an endorsement, a safety assessment, or a
          promise that a club accepts new members. Use the correction link on a profile to report an error.
        </p>

        <p className="text-gray-600 mb-4">
          We use AI tools to compare public sources, flag inconsistent dates and draft summaries. A source check
          means we reviewed published material. It doesn’t imply a phone call, a visit or an endorsement by the club.
          An automated link check can flag a missing page. It cannot establish whether a club has closed.
        </p>
        <p className="text-gray-600 mb-6">
          For the <Link className="underline" href="/search?guest=road">guest road ride filter</Link>, we look for a published
          way for nonmembers to ride and a way to contact the organizer. A meeting invitation, a past event or an
          application form alone does not qualify. Each guest note has one main category. Read the details for
          additional restrictions such as a sponsor, registration or a limit on visits.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Recent directory corrections</h2>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-29">December 29, 2026</time>. We corrected the
          {' '}<Link className="underline" href="/clubs/central-coast-trail-riders-association-san-luis-obispo-ca">Pozo Riders</Link>{' '}
          New Year’s notice after the organizer postponed the ride. We also separated the
          {' '}<Link className="underline" href="/clubs/south-florida-riders-club-boynton-beach-fl">South Florida Riders</Link>{' '}
          departure point from the lunch map and combined duplicate listings into one
          <Link className="underline" href="/clubs/atlanta-motorcycle-club-winder-ga"> Atlanta Motorcycle Club profile</Link>.
          Its AMA charter lists Winder and its contact is in Washington, Georgia.
        </p>
        <p className="text-gray-600 mb-4">
          We checked <Link href="/chapters" className="underline">chapter directories</Link> against organization lists.
          Where the source names a state or region without identifying a city, we leave the city out.
          We removed unreliable search-result fragments from the basic lookup and withheld place names extracted
          from club names without a supporting source.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-21">December 21, 2026</time>. We updated contact paths and entry details for eleven clubs.
          For example, <Link className="underline" href="/clubs/grand-kankakee-trail-riders-la-porte-in">Grand Kankakee</Link>{' '}
          listed AMA membership as optional for its{' '}
          <a className="underline" href="https://www.facebook.com/gktrailrider/posts/sand-booger-family-trail-ride-a-day-of-off-road-funsaturday-april-18looking-for-/1485204213394858/">April 18 family ride</a>.
          That Saturday’s terms don’t establish the rules for Sunday’s enduro. Check the event date and restrictions
          before making plans based on a guest filter result.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-18">December 18, 2026</time>. We checked the remaining California imports,
          moved older chapter names to their organization directories and withheld conflicting city labels.
          The <Link className="underline" href="/state/ca#regional">regional guide</Link> explains where meetings rotate
          and how to check a race location. The <Link className="underline" href="/search?state=ca&basic=1">basic lookup</Link>{' '}
          identifies questions that still need a local source.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-18">December 18, 2026</time>. We combined the Central Coast Motorcycle Association listing
          with <Link className="underline" href="/clubs/central-coast-trail-riders-association-san-luis-obispo-ca">Pozo Riders</Link>{' '}
          after the group confirmed both names on its website. We also flagged the canceled 2026{' '}
          <Link className="underline" href="/clubs/california-enduro-riders-association-benicia-ca">Fools Gold Enduro</Link>{' '}
          and checked which <Link className="underline" href="/clubs/the-bsa-owners-club-los-angeles-ca">BSA rides</Link>{' '}
          are open to nonmembers.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-18">December 18, 2026</time>. We corrected the meeting cities for the{' '}
          <Link className="underline" href="/clubs/salinas-ramblers-motorcycle-club-gilroy-ca">Salinas Ramblers</Link> and{' '}
          <Link className="underline" href="/clubs/ridge-runners-mc-santa-cruz-ca">Ridge Runners</Link>.
          We also removed a domain for sale from the{' '}
          <Link className="underline" href="/clubs/vikings-desert-motorcycle-club-norco-ca">Vikings</Link> listing
          and flagged a difference between the{' '}
          <Link className="underline" href="/clubs/sacramento-pits-inc-winters-ca">Sacramento PITS</Link> membership page
          and its 2027 application.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-18">December 18, 2026</time>. We separated the{' '}
          <Link className="underline" href="/clubs/asgard-mc-gulfport-ms">Asgard charity ride</Link> from track registration and
          checked which <Link className="underline" href="/clubs/association-motorcycle-club-jonesboro-ar">Jonesboro Toy Run</Link>{' '}
          events had age limits. We also added volunteer instructions for{' '}
          <Link className="underline" href="/clubs/patriot-guard-riders-texas-north-dallas-tx">North Texas Patriot Guard Riders</Link>{' '}
          and distinguished <Link className="underline" href="/clubs/baca-indiana-indianapolis-in">B.A.C.A. Indiana’s</Link>{' '}
          state mailing city from its Southern Crossroads meeting in Boonville.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-18">December 18, 2026</time>. We checked the
          {' '}<Link className="underline" href="/city/ca/san-luis-obispo">San Luis Obispo options</Link> against club pages.
          Coast Riders publishes a per-ride fee for mailing-list riders. The open Pozo Riders board meeting notice was for October.
          We also clarified which <Link className="underline" href="/clubs/big-bear-trail-riders-inc-south-el-monte-ca">Big Bear</Link> invitations apply to meetings.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-12">December 12, 2026</time>. We combined duplicate listings for{' '}
          <Link className="underline" href="/clubs/meriden-motorcycle-club-inc-norwalk-ct">Meriden Motorcycle Club</Link> in
          Middletown and corrected the meeting city for{' '}
          <Link className="underline" href="/clubs/new-london-motorcycle-club-inc-norwalk-ct">New London Motorcycle Club</Link> to Montville.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-12">December 12, 2026</time>. The{' '}
          <Link className="underline" href="/clubs/tacoma-trail-cruisers-tacoma-wa">Tacoma Trail Cruisers profile</Link> now
          distinguishes the Tacoma meeting venue from the Olympia event grounds. The{' '}
          <Link className="underline" href="/clubs/vintage-motorcycle-enthusiasts-vashon-wa">Vintage Motorcycle Enthusiasts profile</Link> lists
          a Seattle meeting separately from the Isle of Vashon event.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-12-12">December 12, 2026</time>. We moved the{' '}
          <Link className="text-amber-800 underline" href="/clubs/lobos-mc-portland-or">Lobos MC listing</Link> from Portland to Clackamas.
          The club’s two pages disagree on the street number, so we left out the street address and map.
        </p>
        <p className="text-gray-600 mb-4">
          <time dateTime="2026-11-14">November 14, 2026</time>. We corrected two racing locations using the
          clubs&apos; track directions. <Link href="/clubs/aztalan-cycle-club-janesville-wi" className="text-amber-700 hover:underline">Aztalan Cycle Club</Link> now
          appears in Lake Mills, Wisconsin, and <Link href="/clubs/battle-creek-motorcycle-club-kalamazoo-mi" className="text-amber-700 hover:underline">Battle
          Creek Motorcycle Club</Link> appears in Battle Creek, Michigan. Each profile links to the club&apos;s address and guest rules.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">How the site is funded</h2>
        <p className="text-gray-600 mb-6">
          The site is free to use. Advertising and qualifying purchases through Amazon Associates links can help fund it.
          Ads and affiliate links do not change which clubs are listed or how they are ordered. {AFFILIATE_DISCLOSURE} The{' '}
          <Link href="/privacy" className="text-amber-700 hover:underline">privacy policy</Link> explains how advertising
          cookies work and how to opt out.
        </p>

        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">For club officers</h2>
        <p className="text-gray-600 mb-6">
          If you run a motorcycle club and something on your listing is wrong, use the
          <strong> Suggest a correction</strong> link on the club page. It opens the contact form with the
          club already filled in. We check requests against the club&apos;s own website or social page before
          updating the entry, and we remove listings on request. You can also{' '}
          <Link href="/contact" className="text-amber-700 hover:underline">contact us</Link> with any other question.
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to get started?</h3>
          <p className="text-gray-600 mb-4">
            Browse our directory or submit your club to be listed.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/states"
              className="px-6 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition"
            >
              Browse Clubs
            </Link>
            <Link
              href="/submit"
              className="px-6 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition"
            >
              Submit a Club
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
