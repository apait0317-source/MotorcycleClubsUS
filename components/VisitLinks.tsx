import Link from 'next/link';
import type { ClubDiscovery } from '@/lib/types';
import { matchesVisit, VISIT_LABELS, VISIT_OPTIONS } from '@/lib/market-discovery';

export default function VisitLinks({ state, facts }: { state?: string; facts: (ClubDiscovery | undefined)[] }) {
  const choices = VISIT_OPTIONS.map(guest => ({
    guest, count: facts.filter(row => matchesVisit(row, guest)).length,
  })).filter(option => option.count);
  if (!choices.length) return null;
  return (
    <nav aria-label="Ways to visit" className="mb-6">
      {state && <h2 className="text-xl font-bold">Ways to visit</h2>}
      <ul className="flex flex-wrap gap-x-6">
        {choices.map(({ guest, count }) => (
          <li key={guest}>
            <Link className="inline-block py-3 font-semibold text-amber-800 underline"
              href={'/search?' + (state ? 'state=' + state + '&' : '') + 'guest=' + guest}>
              {VISIT_LABELS[guest]} ({count})
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
