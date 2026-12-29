'use client';

import { useState } from 'react';
import type { coverageByState } from '@/lib/state-coverage';
import { ACTIVITY_LABELS, VISIT_LABELS, VISIT_OPTIONS } from '@/lib/market-discovery';
import { RIDING_ACTIVITIES } from '@/lib/types';

const layout = [
  'ak .. .. .. .. .. .. .. .. .. .. me',
  '.. .. .. .. .. .. wi .. .. vt nh ..',
  'wa id mt nd mn il mi .. ny ma ri ..',
  'or nv wy sd ia in oh pa nj ct .. ..',
  'ca ut co ne mo ky wv va md de .. ..',
  '.. az nm ks ar tn nc sc dc .. .. ..',
  'hi .. .. ok la ms al ga .. .. .. ..',
  '.. .. .. tx .. .. .. .. fl .. pr ..',
];
const tiles = layout.flatMap((line, y) => line.split(' ').flatMap((code, x) =>
  code === '..' ? [] : [{ code, gridRow: y + 1, gridColumn: x + 1 }]));

function shade(count: number) {
  if (count > 9) return 'bg-asphalt text-white';
  if (count > 2) return 'bg-orange-300 text-asphalt';
  if (count) return 'bg-orange-100 text-asphalt';
  return 'bg-gray-100 text-gray-600';
}

export default function CoverageMap({ regions }: { regions: ReturnType<typeof coverageByState> }) {
  const [filter, setFilter] = useState('all');
  const available = regions.filter(region => region.counts[filter] > 0);
  const total = available.reduce((sum, region) => sum + region.counts[filter], 0);
  return (
    <section id="map" aria-labelledby="map-title" className="mb-10 scroll-mt-6 border-y border-gray-300 py-7">
      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[1fr_2fr] lg:gap-10">
        <div>
          <span className="section-marker" aria-hidden="true" />
          <h2 id="map-title" className="font-display text-3xl font-bold">Motorcycle clubs map</h2>
          <p className="mt-3 leading-relaxed">Choose a state to see the clubs behind its count. Each number uses the club’s listed state. Check the profile for the meeting point or trailhead.</p>
          <label className="mt-5 block font-semibold" htmlFor="map-filter">Show on the map</label>
          <select id="map-filter" className="my-2 min-h-12 w-full min-w-0 rounded border border-gray-500 bg-white px-3"
            value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="all">All reviewed profiles</option>
            <optgroup label="Ways to visit">
              {VISIT_OPTIONS.map(value =>
                <option key={value} value={'guest=' + value}>{VISIT_LABELS[value]}</option>)}
            </optgroup>
            <optgroup label="Club activities">
              {RIDING_ACTIVITIES.map(value =>
                <option key={value} value={'activity=' + value}>{ACTIVITY_LABELS[value]}</option>)}
            </optgroup>
          </select>
          <p role="status" className="font-semibold">{total} {total === 1 ? 'profile' : 'profiles'} across {available.length} {available.length === 1 ? 'region' : 'regions'}</p>
          <p className="mt-2 text-sm text-gray-700">Zero means we haven’t documented a match here. A club’s activities alone don’t establish guest access.</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm" aria-label="Profile counts">
            {[[0, '0'], [1, '1–2'], [3, '3–9'], [10, '10+']].map(([value, label]) =>
              <span key={value} className="inline-flex items-center gap-1.5">
                <span className={'size-4 rounded-sm ' + shade(Number(value))} />{label}
              </span>)}
          </div>
          {filter !== 'all' && available.length > 0 && (
            <a href="#map-matches" className="mt-3 flex min-h-11 items-center font-semibold text-amber-800 underline">View matching states by name ↓</a>
          )}
          <a href="#state-list" className="mt-2 inline-flex min-h-11 items-center text-amber-800 underline">Browse all states by name ↓</a>
        </div>
        <div className="grid w-full min-w-0 grid-cols-12 gap-0 self-center min-[360px]:gap-px sm:gap-1.5">
          {tiles.map(({ code, gridRow, gridColumn }) => {
            const region = regions.find(item => item.code === code);
            if (!region) return null;
            const count = region.counts[filter];
            const href = filter === 'all' ? region.href : count ? '/search?state=' + code + '&' + filter : undefined;
            const label = region.name + ', ' + count + (count === 1 ? ' matching profile' : ' matching profiles');
            const props = {
              'data-region': code, 'aria-label': label, title: label, style: { gridRow, gridColumn },
              className: 'flex min-h-11 flex-col items-center justify-center rounded-sm border border-white text-xs tabular-nums sm:min-h-14 sm:text-base '
                + shade(count) + (href ? ' hover:ring-2 hover:ring-brand-ink hover:z-10 focus-visible:z-10' : ''),
            };
            const content = <><span className="font-bold">{code.toUpperCase()}</span><span>{count}</span></>;
            return href ? <a key={code} {...props} href={href}>{content}</a> :
              <span key={code} {...props} role="img">{content}</span>;
          })}
        </div>
      </div>
      {filter !== 'all' && available.length > 0 && (
        <div id="map-matches" className="mt-6 scroll-mt-24">
          <h3 className="text-xl font-semibold">Matching states</h3>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {available.map(({ code, name, counts }) => (
              <li key={code}>
                <a className="flex min-h-12 items-center justify-between border-b border-gray-200 text-amber-900 underline"
                  href={'/search?state=' + code + '&' + filter}>
                  <span>{name}</span><span>{counts[filter]} {counts[filter] === 1 ? 'profile' : 'profiles'}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
