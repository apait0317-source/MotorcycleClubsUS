import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import ComparePage, { metadata } from '@/app/compare/page';
import CityPage from '@/app/city/[state]/[city]/page';
import StatePage from '@/app/state/[code]/page';
import Profile from '@/app/clubs/[slug]/page';
import SearchPage from '@/app/search/page';
import GuidePage from '@/app/guides/[slug]/page';
import sitemap from '@/app/sitemap';
import { getAllStates, getClubBySlug, getIndexableCities, getIndexableClubs, getListableClubsByCity, getThinClubsByState, clubRoute } from '@/lib/data';
import { cityChoice } from '@/lib/city-choices';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { toPublicClub } from '@/lib/club-projection';
import { freshnessQueue } from '@/lib/freshness';
import { estimateYear } from '@/lib/visit-plan';
import { canOfferLink } from '@/lib/link-review';
import { SITE_URL } from '@/lib/utils';

const coast = 'coast-riders-motorcycle-club-inc-san-luis-obispo-ca';
const pozo = 'central-coast-trail-riders-association-san-luis-obispo-ca';
const bear = 'big-bear-trail-riders-inc-south-el-monte-ca';
const search = async (params: Record<string, string>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(params) })));

test('each basic redirect reaches the exact correction row, even past the normal page limit', async () => {
  for (const { code } of getAllStates()) {
    const records = getThinClubsByState(code);
    if (!records.length) continue;
    const $ = await search({ state: code, basic: '1' });
    const entries = $('li[id]');
    assert.equal(entries.length, records.length);
    assert.equal($('article, a[href^="tel:"], a[href^="mailto:"], ins, script').length, 0);
    // Only allow reviewed source links on the applicable row. Imported
    // phone numbers, directions and unaudited websites remain private.
    for (const link of $('a[href^="http"]').toArray()) {
      const url = $(link).attr('href')!;
      const slug = $(link).closest('li[id]').attr('id');
      const record = records.find(item => item.slug === slug);
      assert.ok(url.startsWith('https://') && canOfferLink(url));
      assert.ok(record?.editorial?.evidence.some(item => item.url === url));
    }
    const links = new Map(entries.toArray().map(entry => [$(entry).attr('id'), $(entry).find('a[href^="/contact?"]').attr('href')]));
    for (const club of records) {
      const route = clubRoute(club);
      assert.ok(route.kind === 'redirect');
      assert.equal(route.href, toPublicClub(club).directoryHref);
      const target = new URL(route.href, SITE_URL);
      assert.equal(target.pathname, '/search');
      assert.equal(target.searchParams.get('state'), code);
      assert.equal(target.searchParams.get('basic'), '1');
      const correction = new URL(links.get(target.hash.slice(1))!, SITE_URL);
      assert.equal(correction.pathname, '/contact');
      assert.equal(correction.searchParams.get('slug'), club.slug);
      assert.equal(correction.searchParams.get('club'), club.name);
    }
  }
});

test('state activity counts lead to the matching reviewed results, with unreviewed names separate', async () => {
  const $ = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ca' }) })));
  assert.doesNotMatch($.html(), /FAQPage|Address on file|Phone on file|Recorded contact details/);
  assert.equal($('#basic a[href="/search?state=ca&basic=1"]').length, 1);
  const links = $('[aria-label="Riding activities"] a');
  assert.ok(links.length > 1);
  for (const link of links.toArray()) {
    const params = new URL($(link).attr('href')!, SITE_URL).searchParams;
    const result = await search(Object.fromEntries(params));
    const count = Number($(link).text().match(/\((\d+)\)/)![1]);
    assert.ok(count > 0);
    assert.match(result('p').text(), new RegExp(`\\b${count} results? in California`));
    assert.equal(result('article').length, Math.min(count, 24));
    assert.equal(result('a[href*="basic=1"]').length, 0);
    assert.equal(result('form[action="/compare"] input[name="club"]').length, result('article').length);
  }
  const onlyBasic = getThinClubsByState('ca').find(c => c.slug.includes('golden-gate-bmw-riders-san-francisco'))!;
  const result = await search({ state: 'ca', q: onlyBasic.name });
  assert.equal(result('article').length, 0);
  assert.equal(result('a[href*="basic=1"]').length, 1);
});

test('each indexed city explains a local choice, compares sourced facts and opens a working worksheet', async () => {
  const headings = new Set<string>();
  for (const city of getIndexableCities()) {
    const { state, slug } = city;
    const clubs = getListableClubsByCity(state, slug);
    const $ = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state, city: slug }) })));
    const heading = $('[aria-label="Local riding choices"] h2').text();
    assert.ok(heading && !headings.has(heading), slug);
    headings.add(heading);
    assert.equal($('tbody tr').length, clubs.length);
    const chosen = new URL($('a[href^="/compare?"]').attr('href')!, SITE_URL).searchParams.getAll('club');
    assert.deepEqual(chosen, clubs.slice(0, 3).map(club => club.slug));
    for (const club of clubs) {
      const row = toPublicComparisonRow(club)!;
      const item = $('tbody tr').filter((_, tr) => $(tr).find(`a[href="${row.profileHref}"]`).length > 0);
      assert.equal(item.length, 1);
      assert.ok(item.find('time').length);
      for (const fact of [row.facts.guestParticipation, row.facts.membershipEligibility, row.facts.ridingArea].filter(Boolean)) {
        assert.ok(item.text().includes(fact!), club.slug);
      }
    }
    assert.doesNotMatch($.html(), /reviewNote|factNotes|expectedName|Recorded contact details/);
  }
});

test('removing support for a local recommendation also removes the recommendation', () => {
  const rows = getListableClubsByCity('ca', 'san-luis-obispo').map(club => toPublicComparisonRow(club)!);
  assert.ok(cityChoice('ca', 'san-luis-obispo', rows));
  const row = rows.find(item => item.slug === coast)!;
  delete row.sources.guestParticipation;
  assert.equal(cityChoice('ca', 'san-luis-obispo', rows), undefined);
});

test('search distinguishes the public meeting from riding access and handles club names in use', async () => {
  for (const [name, slug, expected] of [
    ['Coast Riders', coast, /\$10 per ride/],
    ['Big Bear Lake', bear, /members-only rides/],
    ['Pozo Riders', pozo, /October 1, 2026/],
    ['CCMA', pozo, /sign-up/],
  ] as const) {
    const $ = await search({ state: 'ca', guest: '1', q: name });
    assert.match($(`a[href="/clubs/${slug}"]`).text(), expected);
  }
});

test('worksheet preserves guide prompts, limits picks and keeps event contacts separate', async () => {
  const guide = load(renderToStaticMarkup(await GuidePage({ params: Promise.resolve({ slug: 'how-to-join-a-motorcycle-club' }) })));
  assert.ok(guide('#worksheet li').length >= 6);
  assert.equal(guide('#worksheet a[href="/compare"]').length, 1);
  const basic = getThinClubsByState('ca')[0];
  const club = [coast, coast, 'unknown', basic.slug, 'asgard-mc-gulfport-ms', bear, pozo];
  const $ = load(renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve({ club }) })));
  assert.equal($('article').length, 3);
  assert.equal($('fieldset').length, 3);
  assert.equal($('form input, form textarea, form fieldset').length, 0);
  assert.match($('article').eq(1).text(), /Asgard information line on flyer.*Event contact only/);
  assert.match($('article').first().text(), /\$65/);
  assert.equal($('article a[href^="/clubs/"]').last().attr('href'), '/clubs/' + bear);
  assert.doesNotMatch($.html(), /adsbygoogle|reviewNote|factNotes/);
  assert.deepEqual(metadata.robots, { index: false, follow: true });
  assert.ok(!sitemap().some(item => /\/(search|compare)\b/.test(item.url)));
});

test('unknown costs remain unknown, totals use cents, and time is independent of prices', () => {
  const plan = { fixed: '65', visits: '8', perVisit: '12.50', hours: '4.25' };
  assert.deepEqual(estimateYear(plan), { dollars: 165, hours: 34 });
  assert.equal(estimateYear({ ...plan, fixed: '0', perVisit: '0.10' }).dollars, 0.8);
  for (const value of ['', '-1', 'Infinity', '1.234']) {
    assert.deepEqual(estimateYear({ ...plan, fixed: value }), { dollars: undefined, hours: 34 });
  }
  assert.deepEqual(estimateYear({ ...plan, visits: '1.5' }), { dollars: undefined, hours: undefined });
  assert.deepEqual(estimateYear({ ...plan, hours: '' }), { dollars: 165, hours: undefined });
});

test('every published summary has a usable citation and imported maps and streets stay out of profiles and schema', async () => {
  for (const club of getIndexableClubs()) {
    assert.ok(club.editorial!.evidence.some(e => e.fields.includes('description') && canOfferLink(e.url)), club.slug);
    const $ = load(renderToStaticMarkup(await Profile({ params: Promise.resolve({ slug: club.slug }) })));
    assert.equal($('a[href*="google.com/maps"]').length, 0);
    if (!club.editorial!.changes.location?.address) {
      assert.doesNotMatch($('script[type="application/ld+json"]').text(), /"streetAddress"/);
      assert.doesNotMatch($('dt').text(), /Address on file/);
    }
  }
});

test('reviews prioritize dated notices and fees independently of other checks and leave data untouched', () => {
  const clubs = [pozo, bear, 'motorcycle-missions-georgetown-tx'].map(slug => getClubBySlug(slug)!);
  const before = structuredClone(clubs);
  const queue = freshnessQueue(clubs, new Date('2027-01-02'));
  const dated = queue.find(item => item.slug === pozo && item.field === 'guestParticipation')!;
  assert.equal(dated.reviewOn, '2027-01-02');
  assert.equal(dated.due, true);
  assert.equal(queue.find(item => item.slug === bear && item.field === 'membershipEligibility')!.reviewOn, '2027-01-17');
  assert.equal(queue.find(item => item.slug === bear && item.field === 'calendarUrl')!.checkedAt, '2026-12-12');
  assert.ok(queue.filter(item => item.slug === clubs[2].slug && item.field === 'description').every(item => item.reason === 'routine review'));
  assert.deepEqual(clubs, before);
});

test('review reminders catch separate ride dates, ranges and month-only plans', () => {
  const expected = [
    ['dallas-hog-dallas-tx', 'guestParticipation', '2027-01-08'],
    ['florida-suncoast-trail-blazers-motorcycle-club-inc-lecanto-fl', 'description', '2027-01-03'],
    ['apollo-motorcycle-club-sharpes-fl', 'guestParticipation', '2027-02-22'],
    ['over-the-belt-racing-inc-san-diego-ca', 'description', '2027-02-01'],
  ];
  for (const [slug, field, date] of expected) {
    const club = getClubBySlug(slug)!;
    const checks = freshnessQueue([club], new Date(date)).filter(row => row.field === field);
    assert.ok(checks.some(row => row.reason === 'dated notice' && row.reviewOn === date && row.due), slug);
  }
});
