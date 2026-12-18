import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import ClubPage from '@/app/clubs/[slug]/page';
import SearchPage from '@/app/search/page';
import ComparePage from '@/app/compare/page';
import sitemap from '@/app/sitemap';
import { clubAliases, clubs, getClubBySlug, getProfileFragments, getThinClubsByState, isListableClub } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { freshnessQueue } from '@/lib/freshness';
import { hasVisitorInformation } from '@/lib/market-discovery';

const reviewed = [
  'salinas-ramblers-motorcycle-club-gilroy-ca', 'sacramento-pits-inc-winters-ca',
  'racers-under-the-son-inc-cypress-ca', 'southern-california-norton-owners-club-los-angeles-ca',
  'southern-california-motorcycling-assn-norwalk-ca', 'ridge-runners-mc-santa-cruz-ca',
  'truckee-dirt-riders-truckee-ca', 'district-36-road-riding-division-rodeo-ca',
  'prospectors-mc-lakewood-ca', 'four-aces-mc-thousand-oaks-ca', 'sunland-shamrocks-la-crescenta-ca',
  'richmond-ramblers-mc-crockett-ca', 'polka-dots-motorcycle-club-folsom-ca',
  'hayward-motorcycle-club-lafayette-ca', 'valley-climbers-mc-napa-ca', 'jackrabbits-mc-long-beach-ca',
  'hilltoppers-mc-inc-anaheim-ca', 'prairie-dogs-mc-anaheim-ca', 'vikings-desert-motorcycle-club-norco-ca',
  'rovers-mc-fresno-ca', 'southern-california-dirt-diggers-lake-elsinore-ca', 'badgers-motorcycle-club-bakersfield-ca',
];
const profile = async (slug: string) =>
  load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
const search = async (params: Record<string, string>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ state: 'ca', ...params }) })));

test('California promotions keep a unique route, attributed summary, contact and participation evidence', async () => {
  const paths = new Set(sitemap().map(entry => new URL(entry.url).pathname));
  const basic = new Set(getThinClubsByState('ca').map(club => club.slug));
  const fragments = new Map(getProfileFragments('ca'));
  for (const slug of reviewed) {
    const club = getClubBySlug(slug)!;
    const row = toPublicComparisonRow(club)!;
    assert.equal(club.editorial?.expectedSlug, slug);
    assert.ok(isListableClub(club) && paths.has(row.profileHref), slug);
    assert.equal(fragments.get(slug), slug);
    assert.ok(!basic.has(slug), slug);
    assert.ok(hasVisitorInformation(row.facts), slug);
    assert.ok(row.sources.contactUrl?.some(source => source.url === row.facts.contactUrl), slug);
    const $ = await profile(slug);
    assert.ok($.text().includes(club.description), slug);
    assert.ok($('[data-visitor-details] a[href="' + row.facts.contactUrl + '"]').length, slug);
    const sources = $('[aria-label="Information checked"] a').toArray().map(link => $(link).attr('href'));
    assert.ok(club.editorial!.evidence.some(source => source.fields.includes('description') && sources.includes(source.url)), slug);
    assert.doesNotMatch($.html(), /reviewNote|factNotes|expectedName|vikingsmc\.com|haywardmc\.com|jackrabbitsmc\.com|http:\/\/none\b/i);
  }
});

test('saved fragments point directly to one reviewed record and leave remaining basic entries alone', () => {
  const ca = new Map(getProfileFragments('ca'));
  const other = new Map(getProfileFragments('or'));
  for (const alias of clubAliases.filter(item => ca.has(item.canonicalSlug))) {
    assert.equal(ca.get(alias.aliasSlug), alias.canonicalSlug);
    assert.ok(!other.has(alias.aliasSlug));
    assert.equal(getClubBySlug(alias.aliasSlug)?.slug, alias.canonicalSlug);
  }
  assert.equal(ca.get('rospectors-mc-ca'), 'prospectors-mc-lakewood-ca');
  assert.equal(ca.get('nor-cal-motorcycle-club-rocklin-ca'), 'norcal-mc-ca');
  assert.equal(getClubBySlug('checkers-mc-phelan-ca')?.citySlug, 'phelan');
  assert.equal(getClubBySlug('norcal-mc-ca')?.citySlug, 'rocklin');
  for (const club of getThinClubsByState('ca')) assert.ok(!ca.has(club.slug));
  for (const slug of ['basic', '__proto__', '//example.org']) assert.ok(!ca.has(slug));
});

test('shared import IDs keep separate text, contact routes, activity searches and comparison columns', async () => {
  const touring = getClubBySlug('southern-california-motorcycling-assn-norwalk-ca')!;
  const dirt = getClubBySlug('southern-california-dirt-diggers-lake-elsinore-ca')!;
  assert.equal(touring.place_id, dirt.place_id);
  const $ = load(renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve({ club: [touring.slug, dirt.slug] }) })));
  for (const [club, activity, hostname, other] of [
    [touring, 'touring', 'sc-ma.com', dirt], [dirt, 'racing', 'www.dirtdiggersmc.com', touring],
  ] as const) {
    assert.equal(new URL(club.discovery!.contactUrl!).hostname, hostname);
    assert.ok($('article a[href="/clubs/' + club.slug + '"]').length);
    const result = await search({ q: 'Southern California', activity });
    assert.ok(result('a[href="/clubs/' + club.slug + '"]').length);
    assert.equal(result('a[href="/clubs/' + other.slug + '"]').length, 0);
  }
  const cypress = getClubBySlug('racers-under-the-son-inc-cypress-ca')!;
  const others = clubs.filter(c => c.place_id === cypress.place_id && c.slug !== cypress.slug);
  assert.ok(others.length >= 2);
  for (const other of others) assert.notEqual(other.discovery?.contactUrl, cypress.discovery?.contactUrl);
});

test('a past ride restriction, a membership conflict and a dated calendar stay in context', async () => {
  const pits = await profile('sacramento-pits-inc-winters-ca');
  const facts = pits('[data-visitor-details]');
  assert.match(facts.text(), /2026 membership page requires.*2027 application recommends.*event entry/);
  assert.ok(facts.find('a[href$="/membership"]').length && facts.find('a[href$=".pdf"]').length);
  assert.equal((await search({ q: 'PITS', guest: '1' }))('a[href="/clubs/sacramento-pits-inc-winters-ca"]').length, 0);
  const ridge = await profile('ridge-runners-mc-santa-cruz-ca');
  assert.match(ridge('[data-visitor-details]').text(), /sponsor is required.*Soquel/);
  assert.match(ridge('[data-visitor-details]').text(), /January 2023 ride excluded adventure bikes/);
  const cowbell = await profile('hayward-motorcycle-club-lafayette-ca');
  assert.match(cowbell('[data-visitor-details]').text(), /District 36 calendar \(PDF\)/);
  assert.match(cowbell('[data-visitor-details]').text(), /archived flyer \(PDF, HTTP\)/);
});

test('district abbreviations find the canonical club after duplicate listings retire', async () => {
  for (const [q, slug] of [['NorCal MC', 'norcal-mc-ca'], ['Vikings MC', 'vikings-desert-motorcycle-club-norco-ca']]) {
    const result = await search({ q });
    assert.equal(result('a[href="/clubs/' + slug + '"]').length, 1);
    assert.equal(result('a[href*="basic=1"]').length, 0);
  }
});

test('the Norton club ride example comes up for review just after the ride', () => {
  const club = getClubBySlug('southern-california-norton-owners-club-los-angeles-ca')!;
  const queue = freshnessQueue([club], new Date('2027-01-01'));
  assert.ok(queue.some(check => check.field === 'description' && check.url === club.discovery?.calendarUrl
    && check.due && check.reviewOn === '2027-01-01' && check.reason === 'dated notice'));
});
