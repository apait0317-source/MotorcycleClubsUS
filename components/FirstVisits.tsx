import Link from 'next/link';
import type { Club } from '@/lib/types';
import { contactLabel } from '@/lib/market-discovery';
import { toPublicComparisonRow } from '@/lib/market-projection';

const visits = [
  ['salinas-ramblers-motorcycle-club-gilroy-ca', 'Meet possible sponsors in Salinas'],
  ['racers-under-the-son-inc-cypress-ca', 'Visit a Christian dirt bike group'],
  ['district-36-road-riding-division-rodeo-ca', 'Find a road or dual-sport outing'],
  ['ridge-runners-mc-santa-cruz-ca', 'Arrange a sponsor before visiting Soquel'],
  ['rose-city-motorcycle-club-portland-or', 'Meet road riders over breakfast'],
  ['border-riders-motorcycle-club-portland-or', 'Plan a camping weekend'],
  ['lobos-mc-portland-or', 'Meet off-road volunteers'],
  ['motorcycle-riders-association-medford-or', 'Check Johns Peak trail access'],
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
  ['freedom-riders-mc-bismarck-nd', 'Enter a bike in the Motorcycle Classic'],
  ['baltimore-county-trail-riders-assoc-white-hall-md', 'Check short-track pit access'],
  ['middle-atlantic-motocross-association-inc-whiteford-md', 'Race with a one-day membership'],
] as const;

// Keep the invitations and destinations tied to the same approved fields as the profiles.
export default function FirstVisits({ clubs }: { clubs: Club[] }) {
  const cards = visits.flatMap(([slug, heading]) => {
    const club = clubs.find(entry => entry.slug === slug);
    const row = club && toPublicComparisonRow(club);
    if (!row?.facts.contactUrl || !row.facts.guestParticipation) return [];
    return [(
      <article key={slug} className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm font-semibold text-amber-800">{row.city}</p>
        <h3 className="text-xl font-bold mt-1">{heading}</h3>
        <Link href={row.profileHref} className="inline-block underline py-2">{row.name}</Link>
        <p className="text-gray-700">{row.facts.guestParticipation}</p>
        <div className="flex flex-wrap gap-x-5 mt-2 text-amber-800 font-semibold">
          <a className="py-3 underline" href={row.facts.contactUrl}>{contactLabel(row.facts.contactUrl)}<span className="sr-only"> {row.name}</span> ↗</a>
          {row.facts.calendarUrl && <a className="py-3 underline" href={row.facts.calendarUrl}>{row.name} calendar ↗</a>}
        </div>
        <ul className="text-sm text-gray-600 space-y-2">
          {row.sources.guestParticipation?.map(source => (
            <li key={source.url}>
              <a className="underline" href={source.url}>{source.url === row.facts.contactUrl ? 'Contact page' : source.url === row.facts.calendarUrl ? 'Calendar' : new URL(source.url).pathname === '/' ? 'Club home' : 'Visitor information'}<span className="sr-only"> for {row.name}</span></a>
              {' · '}Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time>
            </li>
          ))}
        </ul>
      </article>
    )];
  });
  if (cards.length < 2) return null;
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-bold mb-3">Choose a first visit</h2>
      <div className="grid sm:grid-cols-2 gap-4">{cards}</div>
      <Link href="/guides/can-i-ride-as-a-guest" className="inline-block py-4 font-semibold text-amber-800 underline">Can I ride as a guest if the meeting is public?</Link>
    </section>
  );
}
