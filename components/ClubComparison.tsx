'use client';

import { visitorQuestions } from '@/lib/visitor-questions';
import { useId, useState } from 'react';
import Link from 'next/link';
import TrackedClubLink from './TrackedClubLink';
import { emitClubInteraction, isMarketId } from '@/lib/analytics';
import { VISIT_LABELS, ACTIVITY_LABELS, KIND_LABELS, UNKNOWN_FACT, contactLabel, comparisonCoverage, filterComparisonRows, type PublicComparisonRow } from '@/lib/market-discovery';
import { capitalizeCity, getStateName } from '@/lib/utils';
import type { ClubKind, RidingActivity } from '@/lib/types';

export default function ClubComparison({ rows, marketId, heading }: { rows: PublicComparisonRow[]; marketId?: string; heading: string }) {
  const id = useId();
  const state = rows[0]?.state;
  const trackingMarket = marketId && isMarketId(marketId) ? marketId : undefined;
  const [filters, setFilters] = useState<{ kind?: ClubKind; activity?: RidingActivity }>({});
  const shown = filterComparisonRows(rows, filters);
  const coverage = comparisonCoverage(rows);
  const kinds = Object.entries(KIND_LABELS).filter(([kind]) => rows.some(row => row.facts.kind === kind));
  const activities = Object.entries(ACTIVITY_LABELS).filter(([activity]) => rows.some(row => row.facts.activities?.includes(activity as RidingActivity)));
  const canFilter = kinds.length > 1 || activities.length > 1;
  const changeFilters = (next: typeof filters) => {
    if (next.kind === filters.kind && next.activity === filters.activity) return;
    setFilters(next);
    const resultCount = filterComparisonRows(rows, next).length;
    emitClubInteraction({ name: 'club_filter_change', marketId: trackingMarket, surface: 'comparison', ...next, resultCount });
    if (resultCount === 0) emitClubInteraction({ name: 'club_filter_empty', marketId: trackingMarket, surface: 'comparison', ...next, resultCount: 0 });
  };

  return (
    <section aria-labelledby={`${id}-heading`} className="my-10 rounded-2xl border border-gray-200 bg-white overflow-hidden" data-market={marketId}>
      <div className="px-5 py-6 sm:px-6 bg-gray-50 border-b border-gray-200">
        <h2 id={`${id}-heading`} className="text-2xl font-bold text-gray-900">{heading}</h2>
        <p className="text-sm text-gray-600 mt-2 max-w-3xl">Compare the activities, requirements and guest rules published by these clubs. Each row links to the sources behind it.</p>
        {state && <Link href={`/state/${state}#directory`} className="inline-block text-sm font-medium text-amber-700 hover:underline mt-2">Browse all {getStateName(state)} listings →</Link>}
        {canFilter && <>
          <div className="flex flex-wrap items-end gap-4 mt-5">
            {kinds.length > 0 && <div>
              <label htmlFor={`${id}-kind`} className="block text-sm font-medium text-gray-700 mb-1">Club type</label>
              <select id={`${id}-kind`} value={filters.kind ?? ''} onChange={event => changeFilters({ ...filters, kind: event.target.value as ClubKind || undefined })} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-amber-600">
                <option value="">All published types</option>
                {kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>}
            {activities.length > 0 && <div>
              <label htmlFor={`${id}-activity`} className="block text-sm font-medium text-gray-700 mb-1">Riding activity</label>
              <select id={`${id}-activity`} value={filters.activity ?? ''} onChange={event => changeFilters({ ...filters, activity: event.target.value as RidingActivity || undefined })} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-amber-600">
                <option value="">All published activities</option>
                {activities.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>}
            <button type="button" onClick={() => changeFilters({})} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-amber-600">Reset filters</button>
          </div>
          <p aria-live="polite" className="mt-4 text-sm font-semibold text-gray-800">{shown.length} of {rows.length} reviewed clubs shown</p>
          {(coverage.missingKind > 0 || coverage.missingActivities > 0) && <p className="mt-1 text-xs text-gray-600">Filters use published details only. A missing detail leaves that option unconfirmed.</p>}
        </>}
      </div>
      {shown.length ? (
        <div role="region" aria-label={`${heading} comparison table`} tabIndex={0} className="overflow-x-auto focus-visible:outline-amber-600">
          <table className="w-full text-sm text-left lg:min-w-[1050px] max-lg:block">
            <caption className="sr-only">Published club activities, membership and visiting information. Scroll horizontally to compare all fields.</caption>
            <thead className="max-lg:sr-only bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
              <tr>{['Club', 'Riding', 'Membership and bike requirements', 'Guests and next steps'].map(label => <th key={label} scope="col" className="px-5 py-4 font-semibold">{label}</th>)}</tr>
            </thead>
            <tbody className="max-lg:block divide-y divide-gray-200">
              {shown.map(row => {
                const questions = visitorQuestions(row.slug);
                const sources = [...new Map(Object.values(row.sources).flat().map(source => [source.url + source.checkedAt, source])).values()];
                return (
                  <tr key={row.slug} className="align-top max-lg:block max-lg:p-5">
                    <th scope="row" className="max-lg:block max-lg:mb-3 lg:p-5 lg:w-1/5 font-normal">
                      <TrackedClubLink href={row.profileHref} interaction={{ name: 'club_profile_open', clubId: row.id, surface: 'comparison', marketId: trackingMarket }} className="font-semibold text-gray-900 hover:text-amber-700 hover:underline">{row.name}</TrackedClubLink>
                      <p className="text-gray-500 mt-1">{capitalizeCity(row.city)}, {row.state.toUpperCase()}</p>
                      <p className="text-xs text-gray-600 mt-2">{row.facts.kind && KIND_LABELS[row.facts.kind]}</p>
                    </th>
                    <td className="max-lg:block max-lg:mb-3 lg:p-5 lg:w-1/5 text-gray-700"><span className="block font-semibold lg:hidden">Riding</span>{row.facts.activities?.length ? <ul className="space-y-1">{row.facts.activities.map(activity => <li key={activity}>{ACTIVITY_LABELS[activity]}</li>)}</ul> : UNKNOWN_FACT}
                      {!row.facts.activities?.length && questions?.riding && <p className="mt-2">Ask “{questions.riding}”</p>}
                      {row.facts.ridingArea && <p className="mt-2">{row.facts.ridingArea}</p>}
                    </td>
                    <td className="max-lg:block max-lg:mb-3 lg:p-5 lg:w-[30%] text-gray-700"><span className="block font-semibold lg:hidden">Membership</span><p>{row.facts.membershipEligibility ?? (!row.facts.bikeRequirements && UNKNOWN_FACT)}</p>
                      {!row.facts.membershipEligibility && !row.facts.bikeRequirements && questions?.joining && <p className="mt-2">Ask “{questions.joining}”</p>}
                      {row.facts.bikeRequirements && <p className="mt-3"><span className="font-medium text-gray-900">Bike requirements · </span>{row.facts.bikeRequirements}</p>}</td>
                    <td className="max-lg:block max-lg:mb-3 lg:p-5 lg:w-[30%] text-gray-700">
                      <span className="block font-semibold lg:hidden">Guests</span>
                      {row.facts.guestScope && <p className="text-sm font-semibold text-amber-800">{VISIT_LABELS[row.facts.guestScope]}</p>}
                      <p>{row.facts.guestParticipation ?? 'Guest access is unconfirmed. Ask before attending.'}</p>
                      {row.facts.contactGuidance && <p className="mt-2">{row.facts.contactGuidance}</p>}
                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
                        <TrackedClubLink href={row.profileHref} interaction={{ name: 'club_profile_open', clubId: row.id, surface: 'comparison', marketId: trackingMarket }} className="font-medium text-amber-700 hover:underline">Full profile<span className="sr-only"> for {row.name}</span></TrackedClubLink>
                        {row.facts.calendarUrl && <a className="font-medium text-amber-800 underline" href={row.facts.calendarUrl}>Calendar ↗</a>}
                        {row.facts.eventContactUrl && <a className="font-medium text-amber-800 underline" href={row.facts.eventContactUrl}>Event contact ↗</a>}
                        {row.facts.contactUrl && <TrackedClubLink href={row.facts.contactUrl} interaction={{ name: 'club_official_contact', clubId: row.id, surface: 'comparison', marketId: trackingMarket }} target="_blank" rel="noopener noreferrer" className="font-medium text-amber-700 hover:underline">{contactLabel(row.facts.contactUrl)} ↗</TrackedClubLink>}
                      </div>
                      {sources.length > 0 && <details className="mt-4 text-xs text-gray-500"><summary className="cursor-pointer hover:text-gray-900">Sources and review dates</summary><ul className="mt-2 space-y-2">{sources.map(source => <li key={source.url + source.checkedAt}><a href={source.url} target="_blank" rel="noopener noreferrer nofollow external" className="break-all hover:underline">{source.url}</a><br />Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time></li>)}</ul></details>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="p-6 text-gray-600"><p className="font-semibold text-gray-900">No reviewed clubs match both filters.</p><p className="mt-1">Reset the filters or try a different activity. A missing published fact does not mean a club offers or prohibits that activity.</p></div>}
    </section>
  );
}
