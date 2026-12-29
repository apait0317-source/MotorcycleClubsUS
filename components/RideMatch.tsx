import { capitalizeCity } from '@/lib/utils';
import Link from 'next/link';
import { getListableClubsByState } from '@/lib/data';
import { VISIT_LABELS, ACTIVITY_LABELS, type PublicComparisonRow } from '@/lib/market-discovery';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { rideMatch, visitQuestions } from '@/lib/ride-comparison';

export default function RideMatch({ current }: { current: PublicComparisonRow }) {
  if (!current.facts.activities?.length) return null;
  const match = rideMatch(current, getListableClubsByState(current.state)
    .map(toPublicComparisonRow).filter(row => row !== undefined));
  if (!match) return null;
  const { row, shared } = match;
  return (
    <section className="my-8 rounded-xl bg-paper p-5">
      <h2 className="text-xl font-bold">Compare a first visit</h2>
      <p className="mt-2">Both profiles list {shared.map(key => ACTIVITY_LABELS[key].toLowerCase()).join(' and ')}.
        Check where each event starts. The listed cities may be mailing addresses.</p>
      <h3 className="mt-4 font-bold">
        <Link href={row.profileHref} className="underline text-amber-800">{row.name} · {capitalizeCity(row.city)} · details and sources</Link>
      </h3>
      <p className="mt-1">{row.facts.guestScope && <strong>{VISIT_LABELS[row.facts.guestScope]} · </strong>}{row.facts.guestParticipation}</p>
      <p className="my-4"><strong>Ask both organizers</strong> “{visitQuestions[shared[0]]}”</p>
      <Link className="home-link" href={{ pathname: '/compare', query: { club: [current.slug, row.slug] } }}>
        Compare time and costs for both clubs →
      </Link>
    </section>
  );
}
