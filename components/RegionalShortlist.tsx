import Link from 'next/link';
import { isMarketId } from '@/lib/analytics';
import type { PublicComparisonRow } from '@/lib/market-discovery';
import type { GuestScope } from '@/lib/types';
import { getStateName } from '@/lib/utils';
import TrackedClubLink from './TrackedClubLink';

// A short, local decision for the state directory. The detailed comparison
// and interactive filters live alongside the full trip notes in the guide.
// Retire a suggestion if its supporting visitor category is removed.
const nextSteps: Record<string, [GuestScope | 'membership', string]> = {
  'ghostriders-mc-san-jose-ca': ['meeting', 'Confirm the Campbell meeting site before setting off.'],
  'marin-county-motorcycle-association-san-rafael-ca': ['limited', 'Ask whether the next ride includes people on the waitlist.'],
  'north-bay-motorcycle-club-san-francisco-ca': ['meeting', 'Check which Thursday the clubhouse is open to visitors.'],
  'oakland-motorcycle-club-inc-san-francisco-ca': ['meeting', 'Reserve a meeting visit on the club calendar.'],
  'rip-city-riders-clubhouse-petaluma-ca': ['limited', 'Look for an event marked public.'],
  'sfmc-san-francisco-ca': ['road', 'Choose a Thursday meeting or a ride during the March to October season.'],
  'san-jose-dons-motorcycle-club-san-juan-pr': ['road', 'Check the last Wednesday dinner ride departure.'],
  'timekeepers-motorcycle-club-san-jose-ca': ['membership', 'Email about joining before planning a visit.'],
  'apollo-motorcycle-club-sharpes-fl': ['dated', 'Check the Bunnell event date and bring a waiver for each person.'],
  'central-florida-cruisers-orlando-fl': ['meeting', 'Check for a holiday change to the second Sunday meeting.'],
  'daytona-200-motorcycle-club-deland-fl': ['road', 'Try the potluck first or ask about riding to dinner after the meeting.'],
  'ronin-riding-club-inc-cape-coral-fl': ['event', 'Ask which Lee County event is best for meeting members.'],
  'sand-dollar-mc-inc-fort-walton-beach-fl': ['road', 'Check the weather notice before using one of two guest rides.'],
  'south-florida-riders-club-boynton-beach-fl': ['road', 'Confirm a legal pace and the Delray Beach meeting point.'],
  'carolina-virginia-observed-trials-club-louisburg-nc': ['event', 'Request a mentor for your first trials round.'],
  'concerned-bikers-association-charlotte-nc': ['meeting', 'Confirm the Charlotte chapter’s meeting in Concord.'],
  'combat-veterans-motorcycle-associationr-nc-chapter-15-1-fayetteville-nc': ['membership', 'Check which membership category matches your service.'],
  'elizabeth-city-motocross-club-kill-devil-hills-nc': ['invitation', 'Arrange a member host for a practice day.'],
  'iron-order-mc-asheville-asheville-nc': ['membership', 'Ask the Asheville chapter about its first step before prospecting.'],
};

interface Props {
  rows: PublicComparisonRow[];
  marketId: string;
  title: string;
  guide: string;
}

export default function RegionalShortlist({ rows, marketId, title, guide }: Props) {
  const state = rows[0]?.state;
  if (!state) return null;
  const trackingMarket = isMarketId(marketId) ? marketId : undefined;
  return (
    <section data-market={marketId} className="my-8 max-w-4xl" aria-labelledby="shortlist-heading">
      <h2 id="shortlist-heading" className="text-2xl font-bold">First steps for {title} clubs</h2>
      <table className="mt-3 w-full table-fixed text-left">
        <thead><tr className="bg-gray-100"><th className="p-3 w-2/5" scope="col">Club and sources</th><th className="p-3" scope="col">Before you go</th></tr></thead>
        <tbody>{rows.map(row => {
          const entry = nextSteps[row.slug];
          const supported = entry && (entry[0] === 'membership' ? row.facts.membershipEligibility : row.facts.guestParticipation && row.facts.guestScope === entry[0]);
          return (
            <tr key={row.slug} className="border-b align-top">
              <th className="break-words p-3 font-semibold" scope="row">
                <TrackedClubLink href={row.profileHref} className="text-amber-800 underline" interaction={{ name: 'club_profile_open', clubId: row.id, surface: 'comparison', marketId: trackingMarket }}>
                  {row.name}
                </TrackedClubLink>
              </th>
              <td className="p-3">{supported ? entry[1] : 'Ask the organizer about visiting before you travel.'}</td>
            </tr>
          );
        })}</tbody>
      </table>
      <div className="flex flex-wrap gap-x-5 font-medium text-amber-800 underline">
        <Link className="py-3" href={guide + '#compare'}>Compare the full visitor rules</Link>
        <Link className="py-3" href={`/state/${state}#directory`}>Browse all {getStateName(state)} listings</Link>
      </div>
    </section>
  );
}
