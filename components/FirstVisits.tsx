import { capitalizeCity } from '@/lib/utils';
import Link from 'next/link';
import type { Club } from '@/lib/types';
import { contactLabel, hasVisitOption, VISIT_LABELS } from '@/lib/market-discovery';
import { toPublicComparisonRow } from '@/lib/market-projection';

const visits = [
  ['wisconsin-bmw-motorcycle-club-inc-milwaukee-wi', 'Meet touring riders without a bike'],
  ['kettle-moraine-sport-riders-inc-west-bend-wi', 'Check whether your vintage bike qualifies'],
  ['valley-springs-motorcycle-club-inc-bay-city-wi', 'Register for a dual-sport ride from Ellsworth'],
  ['wisconsin-observed-trials-association-prairie-du-chien-wi', 'Know when late entry costs points'],
  ['sheboygan-hog-chapter-sheboygan-wi', 'Check the guest rule in Sheboygan Falls'],
  ['sand-dollar-mc-inc-fort-walton-beach-fl', 'Try a Panhandle road ride'],
  ['south-florida-riders-club-boynton-beach-fl', 'Plan for a Delray Beach departure'],
  ['daytona-200-motorcycle-club-deland-fl', 'Meet the group over dinner'],
  ['golden-eagles-motorcycle-club-tampa-fl', 'Ask for a Saturday ride'],

  ['salinas-ramblers-motorcycle-club-gilroy-ca', 'Meet possible sponsors in Salinas'],
  ['racers-under-the-son-inc-cypress-ca', 'Visit a Christian dirt bike group'],
  ['district-36-road-riding-division-rodeo-ca', 'Find a road or dual-sport outing'],
  ['ridge-runners-mc-santa-cruz-ca', 'Arrange a sponsor before visiting Soquel'],
  ['rose-city-motorcycle-club-portland-or', 'Meet road riders over breakfast'],
  ['border-riders-motorcycle-club-portland-or', 'Plan a camping weekend'],
  ['lobos-mc-portland-or', 'Meet off-road volunteers'],
  ['motorcycle-riders-association-medford-or', 'Check Johns Peak trail access'],
  ['willamette-valley-hog-eugene-or', 'Meet the chapter before the ride in Eugene'],
  ['sunset-chapter-1815-portland-or', 'Check the meeting venue for Sunset H.O.G.'],
  ['vintage-motorcycle-enthusiasts-vashon-wa', 'Meet other classic bike owners'],
  ['drifters-monroe-wa', 'Try an overland club on a cruiser'],
  ['seattle-hog-seattle-wa', 'Look for an open chapter ride'],
  ['tacoma-trail-cruisers-tacoma-wa', 'Start with a trail work party'],
  ['yakima-valley-dust-dodgers-yakima-wa', 'Ask about the next poker run'],
  ['washington-motorcycle-road-racing-association-seattle-wa', 'Volunteer for a race weekend'],
  ['meriden-motorcycle-club-inc-norwalk-ct', 'Ask about a weekly trials ride'],
  ['new-london-motorcycle-club-inc-norwalk-ct', 'Request a place on a road ride'],
  ['owyhee-motorcycle-club-boise-id', 'Enter a race as a nonmember'],
  ['boise-ridge-riders-boise-id', 'Volunteer at an enduro'],
  ['eagle-ridge-motorcycle-club-pisek-nd', 'Plan a day at the Fordville track'],
  ['freedom-riders-mc-bismarck-nd', 'Check the bike application window'],
  ['baltimore-county-trail-riders-assoc-white-hall-md', 'Check short-track pit access'],
  ['middle-atlantic-motocross-association-inc-whiteford-md', 'Check whether a one-day membership applies'],
  ['bmw-motorrad-club-northern-illinois-hoffman-estates-il', 'Join a breakfast ride on any make'],
  ['chicago-region-bmw-owners-association-niles-il', 'Arrange a host in Elmhurst'],
  ['chicago-hog-chicago-il', 'Check where the road captain stops leading'],
  ['rolling-thunder-chapter-2-illinois-wauconda-il', 'Volunteer without owning a bike'],
  ['yankee-beemers-boston-ma', 'Register for breakfast and a ride'],
  ['moving-violations-motorcycle-club-boston-ma', 'Meet Boston riders in person or online'],
  ['merrimack-valley-hog-3185-lowell-ma', 'Arrange a host for a closed ride'],
  ['king-philip-trail-riders-attleboro-ma', 'Visit a trail club in Wrentham'],
  ['freedom-cruisers-riding-club-macomb-mi', 'Get approval for a Macomb ride'],
  ['muskegon-motorcycle-club-clarksville-mi', 'Find the right Muskegon meeting site'],
  ['michigan-ontario-trials-association-oxford-mi', 'Enter trials without joining the association'],
  ['bent-wheels-competition-club-inc-utica-mi', 'Meet competition riders over pizza'],
  ['pagoda-motorcycle-club-birdsboro-pa', 'Try a road ride before applying'],
  ['universal-riders-club-of-pittsburgh-inc-pittsburgh-pa', 'Plan for a 200-mile lunch ride'],
  ['twin-rose-lady-riders-mount-joy-pa', 'Meet at brunch without a bike'],
  ['lebanon-valley-motorcycle-club-lebanon-pa', 'Visit the clubhouse on a Friday'],
  ['dallas-hog-dallas-tx', 'Meet at the start or go straight to dinner'],
  ['lama-of-dallas-dallas-tx', 'Meet the Dallas chapter in Corinth'],
  ['breakaways-riding-club-cypress-tx', 'Find a public outing in Houston'],
  ['sovereign-souls-motorcycle-club-houston-tx', 'Ask about an open run in Houston'],
  ['alamo-city-gypsy-mc-san-antonio-tx', 'Budget for a family rally in Comfort'],
  ['kenai-peninsula-racing-lions-motocross-kenai-ak', 'Check the practice schedule in Kenai'],
  ['stnmc-anchorage-ak', 'Find the next Anchorage chapter notice'],
  ['birmingham-hog-chapter-0030-trussville-al', 'Meet a host in Trussville'],
  ['north-alabama-trail-riders-assn-madison-al', 'Arrange a trail pass with a member'],
  ['honolulu-hog-chapter-honolulu-hi', 'Choose the right island and morning'],
  ['hawaii-motorsports-association-haleiwa-hi', 'Separate practice from race entry at Kahuku'],
  ['kentuckiana-hog-chapter-2032-louisville-ky', 'Meet the chapter before business starts'],
  ['kentucky-vulcan-riders-lexington-ky', 'Check guest access with Chapter 1-12'],
  ['cajun-hog-chapter-1681-scott-la', 'Start with coffee in Scott'],
  ['acadiana-dirt-riders-inc-lafayette-la', 'Choose a course for your experience level'],
  ['jackson-harley-owners-group-jackson-ms', 'Meet the Jackson chapter at its sponsor'],
  ['ridge-runners-enduro-team-of-mississippi-meridian-ms', 'Check entry rules for a Ridge Runners event'],
  ['heartland-wings-gwta-chapter-a-omaha-ne', 'RSVP for dinner before leaving home'],
  ['dhd-omaha-hog-chapter-4411-omaha-ne', 'Arrange a guest spot with a member'],
  ['european-motorcycle-owners-of-las-vegas-nv', 'Meet European motorcycle owners at breakfast'],
  ['dust-devils-mc-sun-valley-nv', 'Check the Reno meeting notice'],
  ['downed-bikers-association-oklahoma-city-ok', 'Visit the public meeting in Oklahoma City'],
  ['oklahoma-trail-riders-broken-arrow-ok', 'Ask about riding west of Scipio'],
  ['sioux-falls-hog-chapter-4871-sioux-falls-sd', 'Check the departure time at J&L'],
  ['black-hills-hog-chapter-5357-rapid-city-sd', 'Read the Black Hills ride instructions'],
  ['middle-tennessee-imrg-1921-murfreesboro-tn', 'Try Scenic Saturday on your own brand of bike'],
  ['southeastern-trials-riders-association-chattanooga-tn', 'Price a weekend of observed trials'],
  ['laramie-county-riders-association-cheyenne-wy', 'Ask about track access near Cheyenne'],
  ['wyoming-motorcycle-trials-association-mills-wy', 'Ask where the next trials round needs help'],
  ['vespa-club-of-dc-washington-dc', 'Check the ride notice for a scooter outing'],
  ['nam-knights-of-america-capital-chapter-washington-dc', 'Reach the Capital Chapter directly'],
  ['bmw-riders-of-southern-maine-topsham-me', 'Start with breakfast at the Fairground Café'],
  ['southern-maine-portland-hog-4708-gorham-me', 'Choose an open ride and check the releases'],
  ['cycle-conservation-club-of-vermont-johnson-vt', 'Plan for on-site membership'],
  ['bmw-motorcycle-owners-of-vermont-barnard-vt', 'Check who can book the gathering in Barnard'],
  ['southern-cruisers-mountaineer-267-morgantown-wv', 'Request an invitation in Morgantown'],
  ['vfw-riders-post-6418-saint-albans-wv', 'Find the right VFW membership contact'],
  ['patriot-guard-riders-west-virginia-charleston-wv', 'Prepare for a first Patriot Guard mission'],
] as const;

// Keep the invitations and destinations tied to the same approved fields as the profiles.
export default function FirstVisits({ clubs }: { clubs: Club[] }) {
  const options = visits.flatMap(([slug, heading]) => {
    const club = clubs.find(entry => entry.slug === slug);
    const row = club && toPublicComparisonRow(club);
    if (!row?.facts.contactUrl || !row.facts.guestParticipation) return [];
    return [{ slug, heading, row, contactUrl: row.facts.contactUrl }];
  });
  if (options.length < 2) return null;
  const canChoose = options.filter(({ row }) => hasVisitOption(row.facts)).length >= 2;
  const cards = options.map(({ slug, heading, row, contactUrl }) => (
    <article key={slug} className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-sm font-semibold text-amber-800">{capitalizeCity(row.city)}</p>
      <h3 className="text-xl font-bold mt-1">{heading}</h3>
      {row.facts.guestScope && <p className="mt-2 text-sm font-semibold">{VISIT_LABELS[row.facts.guestScope]}</p>}
      <Link href={row.profileHref} className="inline-block underline py-2">{row.name}</Link>
      <p className="text-gray-700">{row.facts.guestParticipation}</p>
      <div className="flex flex-wrap gap-x-5 mt-2 text-amber-800 font-semibold">
        <a className="py-3 underline" href={contactUrl}>{contactLabel(contactUrl)}<span className="sr-only"> {row.name}</span> ↗</a>
        {row.facts.calendarUrl && <a className="py-3 underline" href={row.facts.calendarUrl}>{row.name} calendar ↗</a>}
      </div>
      <ul className="text-sm text-gray-600 space-y-2">
        {row.sources.guestParticipation?.map(source => (
          <li key={source.url + source.checkedAt}>
            <a className="underline" href={source.url}>{source.url === contactUrl ? 'Contact page' : source.url === row.facts.calendarUrl ? 'Calendar' : new URL(source.url).pathname === '/' ? 'Club home' : 'Visitor information'}<span className="sr-only"> for {row.name}</span></a>
            {' · '}Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time>
          </li>
        ))}
      </ul>
    </article>
  ));
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-bold mb-3">{canChoose ? 'Choose a first visit' : 'What to check before visiting'}</h2>
      <p className="mb-4 text-gray-700">Past events show what to ask about. Get the current date, entry rules and permission from the organizer.</p>
      <div className="grid sm:grid-cols-2 gap-4">{cards}</div>
      <Link href="/guides/can-i-ride-as-a-guest" className="inline-block py-4 font-semibold text-amber-800 underline">Can I ride as a guest if the meeting is public?</Link>
    </section>
  );
}
