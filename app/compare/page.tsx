import type { Metadata } from 'next';
import Link from 'next/link';
import VisitBudget, { PrintPlan } from '@/components/VisitBudget';
import { getIndexableClubs, getStateByCode } from '@/lib/data';
import { VISIT_LABELS, ACTIVITY_LABELS, contactLabel, type PublicComparisonRow } from '@/lib/market-discovery';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { capitalizeCity, getStateName } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Club comparison worksheet',
  robots: { index: false, follow: true },
};

type Params = { club?: string | string[]; state?: string };

function PlanColumn({ row }: { row: PublicComparisonRow }) {
  const { facts } = row;
  const questions = [
    ['guestParticipation', 'First visit', 'Can I attend this specific meeting or ride? Who needs to invite me?'],
    ['membershipEligibility', 'Joining', 'What dues, sponsors and volunteer hours would I need?'],
    ['bikeRequirements', 'Motorcycle', 'Does my bike qualify for this route or class?'],
  ] as const;
  return (
    <article className="min-w-0 rounded-xl border border-gray-300 p-5 flex flex-col print:break-inside-avoid">
      <h2 className="text-xl font-bold"><Link className="underline" href={row.profileHref} target="_blank" rel="noopener">{row.name}</Link></h2>
      <p className="mt-1 text-gray-600">{capitalizeCity(row.city)}, {row.state.toUpperCase()}</p>
      {facts.activities && <p className="mt-2 text-sm font-medium">{facts.activities.map(value => ACTIVITY_LABELS[value]).join(' · ')}</p>}
      {facts.ridingArea && <p className="mt-2 text-sm">{facts.ridingArea}</p>}
      <dl className="mt-4 space-y-4 text-sm leading-relaxed">
        {questions.map(([key, label, prompt]) => (
          <div key={key}>
            <dt className="font-bold">{label}{key === 'guestParticipation' && facts.guestScope && <> · {VISIT_LABELS[facts.guestScope]}</>}</dt>
            <dd>{facts[key] ?? <span className="text-amber-900">Unconfirmed. Ask “{prompt}”</span>}
              {row.sources[key]?.map(source => (
                <a className="block break-words py-1 text-xs underline text-gray-600" href={source.url} key={source.url + source.checkedAt}
                  target="_blank" rel="noopener noreferrer">{new URL(source.url).hostname.replace(/^www\./, '')} · checked <time dateTime={source.checkedAt}>{source.checkedAt}</time></a>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {facts.contactGuidance && <p className="mt-3 text-sm">{facts.contactGuidance}</p>}
      <div className="my-3 flex flex-wrap gap-x-4 text-sm text-amber-800">
        {facts.contactUrl ? <a className="py-2 underline" target="_blank" rel="noopener noreferrer" href={facts.contactUrl}>{contactLabel(facts.contactUrl)} ↗</a>
          : <p className="py-2">Direct club contact unconfirmed.</p>}
        {facts.eventContactUrl && <a className="py-2 underline" target="_blank" rel="noopener noreferrer" href={facts.eventContactUrl}>Event contact only ↗</a>}
        {facts.calendarUrl && <a className="py-2 underline" target="_blank" rel="noopener noreferrer" href={facts.calendarUrl}>Calendar ↗</a>}
      </div>
      <div className="mt-auto"><VisitBudget name={row.name} /></div>
    </article>
  );
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const requested = [params.club ?? []].flat().filter(Boolean);
  const rows = getIndexableClubs().map(toPublicComparisonRow).filter(row => row !== undefined)
    .sort((a, b) => a.name.localeCompare(b.name));
  const bySlug = new Map(rows.map(row => [row.slug, row]));
  const selected = [...new Set(requested)].map(slug => bySlug.get(slug)).filter(row => row !== undefined).slice(0, 3);
  const preferred = typeof params.state === 'string' ? getStateByCode(params.state)?.code : selected[0]?.state;
  const groups = Object.groupBy(rows, row => row.state);
  const states = Object.keys(groups).sort((a, b) => Number(b === preferred) - Number(a === preferred)
    || getStateName(a).localeCompare(getStateName(b)));
  return (
    <div className="club-worksheet site-container py-10">
      <span className="section-marker" />
      <h1 className="home-heading print:text-xl">Club comparison worksheet</h1>
      <p className="mt-4 max-w-3xl leading-relaxed print:hidden">Choose up to three reviewed profiles. Compare what each club publishes, then estimate a year of riding.
        Confirm the date, meeting point and guest rules directly before you travel.</p>
      <form key={selected.map(row => row.slug).join(',')} action="/compare" method="get" className="my-6 bg-paper p-5 rounded-xl print:hidden">
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2].map(index => (
            <label key={index} className="font-bold min-w-0">Club {index + 1}
              <select name="club" className="block w-full bg-white border border-gray-500 rounded mt-2 px-2 py-3 font-normal" defaultValue={selected[index]?.slug ?? ''}>
                <option value="">Choose a club</option>
                {states.map(state => (
                  <optgroup key={state} label={getStateName(state)}>
                    {groups[state]!.map(row => <option key={row.slug} value={row.slug}>{row.name} · {capitalizeCity(row.city)}, {state.toUpperCase()}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 items-center mt-4">
          <button type="submit" className="brand-button">Compare clubs</button>
          <Link className="home-link" href="/search">Find a club by activity</Link>
          <Link className="home-link" href="/guides/how-to-join-a-motorcycle-club#worksheet">Read the joining checklist</Link>
        </div>
        {requested.length > selected.length && <p role="status" className="mt-3">Only the first three distinct, available profiles can be shown.</p>}
      </form>
      {selected.length ? (
        <>
          <div className="mb-5 max-w-3xl text-sm leading-relaxed print:hidden">
            <p>Use dollars and decimal hours. Enter 0 for a confirmed free cost. Leave unknowns blank.
              The estimate adds fixed fees to the cost per visit times the number of visits. Include time for travel and required work days.</p>
            <p className="mt-2 font-medium print:hidden">Numbers and notes stay on this page. Print before changing clubs or leaving. Only the club selection travels with the link.</p>
            <PrintPlan />
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 print:block">
            {selected.map(row => <PlanColumn key={row.slug} row={row} />)}
          </div>
        </>
      ) : (
        <section className="max-w-3xl">
          <h2 className="text-2xl font-bold">Try a Central Coast comparison</h2>
          <p className="mt-2">Would you use a per-ride option, pay annual dues or sign up for a single trail event?
            Check which rides a fee covers before multiplying by the number of weekends you have free.</p>
          <Link className="home-link mt-2" href="/city/ca/san-luis-obispo">See the San Luis Obispo choices →</Link>
        </section>
      )}
    </div>
  );
}
