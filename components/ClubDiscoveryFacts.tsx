import { visitorQuestions } from '@/lib/visitor-questions';
import { VISIT_LABELS, ACTIVITY_LABELS, KIND_LABELS, contactLabel, hasVisitorInformation, type PublicComparisonRow } from '@/lib/market-discovery';
import type { MarketId } from '@/lib/analytics';
import TrackedClubLink from './TrackedClubLink';

function sourceLabel(url: string, facts: PublicComparisonRow['facts']) {
  if (url === facts.calendarUrl) return 'Event information';
  if (url === facts.contactUrl) return contactLabel(url);
  if (url === facts.eventContactUrl) return 'Event organizer';
  const { hostname, pathname: path } = new URL(url);
  if (hostname === 'goldwingdocs.com') return '2024 rally notice from the Pennsylvania representative';
  if (hostname === 'www.amervoyassoc.org' && path === '/board.php') return 'Board and membership contacts';
  if (hostname === 'www.amervoyassoc.org' && path === '/bylaws.php') return 'Association bylaws';
  if (hostname === 'www.cfmrhq.com' && path === '/routes') return 'Route library';
  if (hostname === 'cdn.shopify.com' && path.includes('/0883/7978/5489/files/') && path.endsWith('.pdf')) {
    return path.includes('2027_Rule_Book') ? '2027 Florida Trail Riders rules (PDF)' : 'Florida Trail Riders event flyer (PDF)';
  }
  if (hostname === 'suncoastbrotherhood.com' && path.endsWith('.pdf')) return path.includes('bylaws') ? 'Chapter bylaws (PDF)' : 'Chapter constitution (PDF)';
  if (hostname === 'www.dunedin.gov') return 'City of Dunedin event notice';
  if (hostname === 'www.instagram.com') return path.startsWith('/p/') || path.startsWith('/reel/') ? 'Instagram notice (sign-in may be required)' : 'Instagram profile (sign-in may be required)';
  if (hostname === 'www.newswire.com' && path.includes('operation-morale-boost')) return 'October 2010 ride announcement';
  if (hostname === 'www.facebook.com') return 'Facebook notice (sign-in may be required)';
  if (hostname === 'www.youtube.com') return 'Officer interview';
  if (hostname === 'results.ama-d36.org' && path.endsWith('.pdf')) return 'District 36 archived flyer (PDF, HTTP)';
  if (hostname === 'results.ama-d36.org' && path.startsWith('/2026/')) return 'District 36 results archive (HTTP)';
  if (hostname === 'www.amad38.com' && path.endsWith('.pdf')) return 'District 38 race flyer (PDF)';
  if (hostname === 'img1.wsimg.com' && path.includes('LA-B-to-V')) return 'LA-Barstow-to-Vegas instructions (PDF)';
  if (hostname === 'www.amadistrict37.org' && path.endsWith('.pdf')) return 'District 37 event document (PDF)';
  if (path.startsWith('/CharterAndEventSearch/Event/')) return 'AMA event history';
  if (path.endsWith('.png')) return 'Event flyer (image)';
  if (path.endsWith('.tif')) return 'Race flyer (TIFF download)';
  if (path === '/about-us-iron-order-mc/faqs/') return 'National membership FAQ';
  if (path === '/pumpkin-run/' || path === '/pages/colorado-600') return 'Event details and registration';
  if (hostname === 'www.folsomhd.com') return 'Folsom dealer event calendar';
  if (hostname === 'www.vespaclubpuertorico.com') return path.endsWith('.pdf') ? 'Ride instructions (Spanish PDF)' : 'Vespa Club Puerto Rico (Spanish)';
  if (hostname === 'www.tulla.net') return 'Chapter history (Spanish)';
  if (hostname === 'www.harley-davidson.com' && path.includes('find-a-dealer')) return 'Harley-Davidson dealer and chapter listing';
  if (hostname === 'centennial.legion.org') return 'American Legion Post 136 history';
  if (hostname === 'mannysalehouse.com') return 'Restaurant address';
  if (path === '/') return 'Club home';
  if (path === '/resources/circuits') return 'Race circuits';
  if (path === '/volunteer') return 'Volunteer roles';
  if (path === '/vme-vashon.html') return 'Event invitation policy';
  if (path === '/vme-join.html') return 'Membership';
  if (path === '/about2') return 'Club FAQ';
  if (path === '/what-we-do') return 'About the club';
  if (path === '/page-18200') return 'Riding rules';
  if (path.startsWith('/event-')) return 'Event listing';
  return hostname;
}

function calendarTitle(url: string) {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'www.ngpcseries.com') return 'Grand Prix schedule and registration';
  if (hostname === 'www.bayarearidersforum.com') return 'Scheduled group rides';
  if (hostname === 'northtxpgr.org') return 'Mission calendar';
  if (hostname === 'www.amadistrict37.org') return 'District 37 calendar';
  if (hostname === 'www.amad38.com') return 'District 38 calendar';
  if (hostname === 'ama-d36.org' && pathname.endsWith('.pdf')) return 'District 36 calendar (PDF)';
  return pathname.endsWith('.pdf') ? 'Club calendar (PDF)' : 'Club calendar';
}

export default function ClubDiscoveryFacts({ row, marketId }: { row: PublicComparisonRow; marketId?: MarketId }) {
  const { facts, sources } = row;
  const questions = visitorQuestions(row.slug);
  if (!Object.keys(facts).length) return null;
  const eventContact = facts.eventContactUrl;
  const calendarLabel = facts.calendarUrl && calendarTitle(facts.calendarUrl);
  const checkedContact = sources.contactUrl?.filter(source => source.url.split('#')[0] === facts.contactUrl?.split('#')[0])
    .sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))[0];
  const checkedCalendar = sources.calendarUrl?.find(source => source.url === facts.calendarUrl);
  const items = [
    ['How to follow up', facts.contactGuidance, 'contactGuidance'],
    ['Guests and event entry', facts.guestParticipation, 'guestParticipation'],
    ['Membership', facts.membershipEligibility, 'membershipEligibility'],
    ['Bike requirements', facts.bikeRequirements, 'bikeRequirements'],
    ['Riding activities', facts.activities?.map(activity => ACTIVITY_LABELS[activity]).join(', '), 'activities'],
    ['Club type', facts.kind && KIND_LABELS[facts.kind], 'kind'],
  ] as const;
  return (
    <section data-visitor-details={hasVisitorInformation(facts) ? 'published' : undefined}
      aria-label="Published riding and membership information" className="my-5 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
      <h2 className="text-xl font-semibold mb-3">Riding and membership</h2>
      {(facts.contactUrl || eventContact || facts.calendarUrl) && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
        {facts.contactUrl && (
          <TrackedClubLink href={facts.contactUrl} interaction={{ name: 'club_official_contact', clubId: row.id, surface: 'profile', marketId }}
            target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-gray-900 px-4 py-3 font-semibold text-white hover:bg-gray-700">
            {contactLabel(facts.contactUrl)} ↗
          </TrackedClubLink>
        )}
        {eventContact && (
          <a href={eventContact} target="_blank" rel="noopener noreferrer" className="py-3 font-semibold text-amber-800 underline">
            {new URL(eventContact).pathname.toLowerCase().endsWith('.pdf') ? 'Event partner contacts (PDF)'
              : new URL(eventContact).hostname === 'gulfportdragway.com' ? 'Contact the event venue' : 'Event contact'} ↗
          </a>
        )}
        {facts.calendarUrl && <a href={facts.calendarUrl} className="py-3 font-semibold text-amber-800 underline">{calendarLabel} ↗</a>}
      </div>}
      {checkedContact && <p className="mb-4 text-sm text-gray-600">
        Contact page checked <time dateTime={checkedContact.checkedAt}>{checkedContact.checkedAt}</time>
      </p>}
      {checkedCalendar && <p className="mb-4 text-sm text-gray-600">
        Calendar checked <time dateTime={checkedCalendar.checkedAt}>{checkedCalendar.checkedAt}</time>. Check for changes before traveling.
      </p>}
      <dl className="space-y-4">
        {items.map(([label, value, field]) => value && (
          <div key={field}>
            <dt className="font-semibold">{label}{field === 'guestParticipation' && facts.guestScope && <> · {VISIT_LABELS[facts.guestScope]}</>}</dt>
            <dd className="text-gray-700">{value}
              {sources[field]?.filter(source =>
                // The contact button just above already cites this exact check.
                field !== 'contactGuidance' || source.url !== checkedContact?.url ||
                  source.checkedAt !== checkedContact.checkedAt
              ).map(source => (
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
      {!facts.activities?.length && questions?.riding && <p className="mt-4">Riding details unconfirmed. Ask “{questions.riding}”</p>}
      {!facts.membershipEligibility && !facts.bikeRequirements && questions?.joining && <p className="mt-4">Joining requirements unconfirmed. Ask “{questions.joining}”</p>}
      {!facts.guestParticipation && facts.contactUrl && <p className="mt-4 text-gray-700">Guest access is unconfirmed. Ask before attending.</p>}
    </section>
  );
}
