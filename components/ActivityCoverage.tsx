import VisitLinks from './VisitLinks';
import Link from 'next/link';
import { ACTIVITY_LABELS, type PublicComparisonRow } from '@/lib/market-discovery';
import { activityCoverage, visitQuestions } from '@/lib/ride-comparison';

export default function ActivityCoverage({ rows }: { rows: PublicComparisonRow[] }) {
  const coverage = activityCoverage(rows);
  if (!coverage.length) return null;
  return (
    <section aria-labelledby="activity-heading" className="site-container pb-12 md:pb-16">
      <span className="section-marker" aria-hidden="true" />
      <h2 id="activity-heading" className="home-heading">What can I do before joining?</h2>
      <p className="mt-4 mb-6 max-w-3xl leading-relaxed text-gray-700">
        Start with a guest ride if you want to bring your motorcycle. A public meeting may only let you
        meet the group. A race may allow spectators and still require a license to enter.
      </p>
      <VisitLinks facts={rows.map(row => row.facts)} />
      <h3 className="mt-7 text-xl font-bold">What to ask about each activity</h3>
      <p className="mt-2 mb-5 max-w-3xl text-gray-700">
        These counts include restrictions and past events. A club may list several activities.
        Confirm the exact date and guest policy with its organizer.
      </p>
      <ul className="divide-y divide-gray-300 border-y border-gray-300">
        {coverage.map(({ activity, total, guests }) => (
          <li key={activity} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] md:gap-8">
            <div>
              <h3 className="text-xl font-bold">{ACTIVITY_LABELS[activity]}</h3>
              <p className="text-sm text-gray-700">{guests} of {total} with guest or event details</p>
            </div>
            <div>
              <p>{visitQuestions[activity]}</p>
              <Link className="mt-2 inline-block font-semibold text-amber-800 underline"
                href={`/search?activity=${activity}${guests ? '&guest=1' : ''}`}>
                {`Browse ${ACTIVITY_LABELS[activity]} ${guests ? 'with event or guest notes' : 'profiles'} →`}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
