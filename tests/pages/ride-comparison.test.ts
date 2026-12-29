import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import ClubPage from '@/app/clubs/[slug]/page';
import CityPage from '@/app/city/[state]/[city]/page';
import StatePage from '@/app/state/[code]/page';
import SearchPage from '@/app/search/page';
import { getIndexableClubs } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { activityCoverage, rideMatch } from '@/lib/ride-comparison';

const rows = getIndexableClubs().map(toPublicComparisonRow).filter(row => row !== undefined);

test('activity totals agree with the filtered directory, including overlapping activities', async () => {
  for (const { activity, guests, total } of activityCoverage(rows)) {
    for (const guest of ['1', '']) {
      const result = await SearchPage({ searchParams: Promise.resolve({ activity, guest }) });
      assert.equal(result.props.total, guest ? guests : total, activity);
    }
  }
});

test('a first visit comparison requires a different in-state profile with an activity, guest evidence and contact', async () => {
  const fastR = rows.find(row => row.slug === 'fastr-mc-phoenix-az')!;
  const historic = rows.filter(row => row.facts.guestScope === 'past');
  assert.equal(rideMatch(fastR, historic), undefined);
  const current = rows.find(row => row.slug === 'hilltoppers-mc-inc-anaheim-ca')!;
  const other = rideMatch(current, rows)!;
  assert.deepEqual(other.shared, ['racing']);
  const { row } = other;
  const first = { ...row, slug: 'aaa' };
  const next = { ...row, slug: 'zzz' };
  assert.equal(rideMatch(current, [first, next])?.row, next);
  assert.equal(rideMatch(next, [first, next])?.row, first);
  assert.equal(rideMatch(current, [next, { ...first, city: current.city }])?.row.slug, 'aaa');
  assert.equal(rideMatch(current, [
    { ...row, slug: current.slug }, { ...row, state: 'az' },
    ...[{ contactUrl: undefined }, { guestParticipation: undefined }, { activities: undefined }]
      .map(change => ({ ...row, facts: { ...row.facts, ...change } })),
  ]), undefined);
  const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: current.slug }) })));
  const block = $('section').has('h2:contains("Compare a first visit")').last();
  assert.ok(block.text().includes(row.facts.guestParticipation!));
  const url = new URL(block.find('a[href^="/compare?"]').attr('href')!, 'https://example.org');
  assert.deepEqual(url.searchParams.getAll('club'), [current.slug, row.slug]);
});

test('local comparisons gate both auto and fixed ads independently of indexing', async () => {
  const previous = process.env;
  try {
    process.env = { ...previous, NEXT_PUBLIC_ADSENSE_ID: '1234567890123456', NEXT_PUBLIC_AD_SLOT_INLINE: '1234567890' };
    for (const [page, expected] of [
      [await CityPage({ params: Promise.resolve({ state: 'az', city: 'phoenix' }) }), 0],
      [await CityPage({ params: Promise.resolve({ state: 'or', city: 'portland' }) }), 1],
      [await StatePage({ params: Promise.resolve({ code: 'az' }) }), 1],
    ] as const) {
      const $ = load(renderToStaticMarkup(page));
      assert.equal($('[data-local-ads]').attr('data-local-ads'), expected ? 'eligible' : 'off');
      assert.equal($('script[src*="adsbygoogle.js"]').length, expected);
      assert.equal($('ins.adsbygoogle').length, expected);
    }
  } finally {
    process.env = previous;
  }
});
