import { ACTIVITY_LABELS, KIND_LABELS, hasVisitorInformation, type PublicComparisonRow } from '@/lib/market-discovery';
import type { MarketId } from '@/lib/analytics';
import TrackedClubLink from './TrackedClubLink';

function sourceLabel(url: string, facts: PublicComparisonRow['facts']) {
  if (url === facts.calendarUrl) return 'Club calendar';
  if (url === facts.contactUrl) return 'Contact or joining page';
  const path = new URL(url).pathname;
  if (path === '/') return 'Club home';
  if (path === '/resources/circuits') return 'Race circuits';
  if (path === '/volunteer') return 'Volunteer roles';
  if (path === '/vme-vashon.html') return 'Event invitation policy';
  if (path === '/vme-join.html') return 'Membership';
  if (path === '/about2') return 'Club FAQ';
  if (path === '/what-we-do') return 'About the club';
  if (path === '/page-18200') return 'Riding rules';
  if (path.startsWith('/event-')) return 'Event listing';
  return new URL(url).hostname;
}

export default function ClubDiscoveryFacts({ row, marketId }: { row: PublicComparisonRow; marketId?: MarketId }) {
  const { facts, sources } = row;
  if (!Object.keys(facts).length) return null;
  const items = [
    ['Visiting as a guest', facts.guestParticipation, 'guestParticipation'],
    ['Membership', facts.membershipEligibility, 'membershipEligibility'],
    ['Bike requirements', facts.bikeRequirements, 'bikeRequirements'],
    ['Riding activities', facts.activities?.map(activity => ACTIVITY_LABELS[activity]).join(', '), 'activities'],
    ['Club type', facts.kind && KIND_LABELS[facts.kind], 'kind'],
  ] as const;
  return (
    <section data-visitor-details={hasVisitorInformation(facts) ? 'published' : undefined}
      aria-label="Published riding and membership information" className="my-5 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
      <h2 className="text-xl font-semibold mb-3">Riding and membership</h2>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
        {facts.contactUrl && (
          <TrackedClubLink href={facts.contactUrl} interaction={{ name: 'club_official_contact', clubId: row.id, surface: 'profile', marketId }}
            target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-gray-900 px-4 py-3 font-semibold text-white hover:bg-gray-700">
            Official contact or join page ↗
          </TrackedClubLink>
        )}
        {facts.calendarUrl && <a href={facts.calendarUrl} className="py-3 font-semibold text-amber-800 underline">Club calendar ↗</a>}
      </div>
      <dl className="space-y-4">
        {items.map(([label, value, field]) => value && (
          <div key={field}>
            <dt className="font-semibold">{label}</dt>
            <dd className="text-gray-700">{value}
              {sources[field]?.map(source => (
                <span key={source.url + source.checkedAt} className="block text-sm text-gray-600 mt-1">
                  <a href={source.url} target="_blank" rel="noopener noreferrer nofollow external" className="text-amber-800 underline break-words">
                    Published source<span className="sr-only"> for {label}</span> · {sourceLabel(source.url, facts)}
                  </a> · Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {!facts.guestParticipation && <p className="mt-4 text-gray-700">Guest access is unconfirmed. Ask before attending.</p>}
    </section>
  );
}
