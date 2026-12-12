import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import SearchPage from '@/app/search/page';
import { metadata } from '@/app/search/layout';
import ClubPage from '@/app/clubs/[slug]/page';
import StatePage from '@/app/state/[code]/page';
import CityPage, { generateMetadata } from '@/app/city/[state]/[city]/page';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { getClubBySlug, getListableClubsByState } from '@/lib/data';
import { sharedProfileDomains, visitorAudit } from '@/lib/visitor-audit';
import { getGuide } from '@/lib/guides';
import { SITE_URL } from '@/lib/utils';

const search = async (params: Record<string, string | string[]>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(params) })));

test('server results support a state alone, normalized queries, paging and recovery', async () => {
  const or = await search({ state: 'OR' });
  assert.equal(or('select[name=state] option[selected]').attr('value'), 'or');
  assert.match(or('article').first().text(), /Source-reviewed summary/);
  const city = await search({ state: 'or', q: [' Portland ', 'ignored'] });
  assert.equal(city('a[href^="/clubs/"]').length, 2);
  assert.match(city('article').first().text(), /Portland/);
  assert.doesNotMatch(city.html(), /reviewNote|factNotes|adsbygoogle/);
  const empty = await search({ state: 'or', q: 'no-match & #x' });
  assert.equal(empty('article').length, 0);
  assert.equal(empty('a[href^="/search?"]').attr('href'), '/search?q=no-match+%26+%23x');
  assert.equal((await search({ state: 'xx', q: 'club' }))('article').length, 0);
  const ca = await search({ state: 'ca' });
  assert.equal(ca('article').length, 24);
  assert.match(ca('nav[aria-label="Search pages"] a').attr('href')!, /state=ca&page=2/);
});

test('noindex can be read and matches sitemap exclusion without losing Portland', async () => {
  assert.deepEqual(metadata.robots, { index: false, follow: true });
  assert.doesNotMatch(JSON.stringify(robots().rules), /search/);
  const urls = new Set(sitemap().map(entry => entry.url));
  assert.ok(![...urls].some(url => url.includes('/search')));
  for (const [state, city, index] of [['or', 'portland', true], ['or', 'clackamas', false], ['ak', 'big-lake', false]] as const) {
    const params = Promise.resolve({ state, city });
    const meta = await generateMetadata({ params });
    assert.equal(meta.alternates?.canonical, `/city/${state}/${city}`);
    assert.equal(urls.has(SITE_URL + meta.alternates!.canonical), index);
    assert.deepEqual(meta.robots, index ? undefined : { index: false, follow: true });
    if (!index) await assert.rejects(() => CityPage({ params }), (error: unknown) =>
      (error as { digest: string }).digest.includes(`;/state/${state};308`));
  }
});

test('Oregon first visits link directly to sourced profiles, calendar and joining routes', async () => {
  const hub = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'or' }) })));
  const clubs = getListableClubsByState('or');
  const visits = hub('section').filter((_, section) => hub(section).find('h2').first().text() === 'Choose a first visit');
  assert.equal(visits.find('article').length, 4);
  for (const club of clubs.filter(c => c.discovery?.contactUrl)) {
    const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: club.slug }) })));
    const facts = $('[data-visitor-details]');
    assert.equal(facts.length, 1);
    assert.equal(visits.find(`a[href="/clubs/${club.slug}"]`).length, 1);
    for (const url of [club.discovery!.calendarUrl, club.discovery!.contactUrl].filter(Boolean)) {
      assert.ok(facts.find(`a[href="${url}"]`).length);
      assert.ok(visits.find(`a[href="${url}"]`).length);
    }
    assert.ok(facts.text().includes(club.discovery!.guestParticipation!));
    assert.ok($('p').text().includes(club.discovery!.ridingArea!));
    if (club.name === 'Lobos MC') {
      assert.match($.text(), /Clackamas/);
      assert.doesNotMatch($.html(), /15242|15260|maps\/place\/Lobos/);
    }
    if (club.name === 'Motorcycle Riders Association') assert.doesNotMatch($.html(), /890-0212/);
  }
  assert.ok(getGuide('can-i-ride-as-a-guest')?.sections.some(section => section.references?.length));
});

test('review queue flags stale evidence independently of overall review date', () => {
  const club = structuredClone(getClubBySlug('rose-city-motorcycle-club-portland-or')!);
  const source = club.editorial!.evidence.find(entry => entry.fields.includes('discovery.calendarUrl'))!;
  source.checkedAt = '2026-01-01';
  const [report] = visitorAudit([club], new Date('2026-12-12'));
  assert.equal(report.hasVisitorInformation, true);
  assert.ok(report.due.some(item => item.field === 'calendarUrl' && item.url === source.url));
  assert.doesNotMatch(JSON.stringify(report), /reviewNote|factNotes/);
});

test('activity and guest filters require published facts, preserve paging and do not imply invitations', async () => {
  const trail = await search({ state: 'wa', guest: '1', activity: 'trail-offroad' });
  assert.match(trail('article').text(), /Tacoma Trail Cruisers/);
  assert.doesNotMatch(trail('article').text(), /Vintage Motorcycle Enthusiasts|Basic entry/);
  assert.match(trail('form').text(), /Some require an invitation/);
  const broad = trail('a').filter((_, link) => trail(link).text() === 'Search all states').attr('href')!;
  assert.match(broad, /activity=trail-offroad&guest=1/);
  assert.doesNotMatch(broad, /state=/);
  const nationwide = await search({ guest: '1' });
  assert.equal(nationwide('article').length, 24);
  assert.match(nationwide('nav[aria-label="Search pages"] a').attr('href')!, /guest=1.*page=2/);
  const invalid = await search({ activity: 'unknown', q: 'club' });
  assert.equal(invalid('article').length, 0);
  assert.match(invalid.text(), /Choose a riding activity/);
});

test('Washington distinguishes the meeting city from event sites and retains previous slugs', async () => {
  for (const [slug, city] of [
    ['tacoma-trail-cruisers-tacoma-wa', 'Tacoma'],
    ['vintage-motorcycle-enthusiasts-vashon-wa', 'Seattle'],
    ['washington-motorcycle-road-racing-association-seattle-wa', 'Kent'],
    ['seattle-hog-seattle-wa', 'Tacoma'],
  ]) {
    const club = getClubBySlug(slug)!;
    assert.equal(club.City, city);
    assert.doesNotMatch(club.link, /google\.com\/maps/);
    const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
    assert.ok($('[data-visitor-details] a').toArray().some(a => $(a).attr('href') === club.discovery!.contactUrl));
    assert.ok($('[data-visitor-details]').text().includes(club.discovery!.guestParticipation!));
    if (city === 'Kent') continue; // Single-profile cities redirect to the state.
    const hub = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state: 'wa', city: city.toLowerCase() }) })));
    assert.ok(hub(`a[href="/clubs/${slug}"]`).length);
  }
});

test('sparse cities lead to a state with a direct chapter directory link when a roster exists', async () => {
  const ak = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ak' }) })));
  assert.equal(ak('#chapters a[href$="#cvma-chapter-43-3-big-lake-ak"]').length, 1);
});

test('shared hosts flag possible duplicates without changing either profile', () => {
  const original = getClubBySlug('meriden-motorcycle-club-inc-norwalk-ct')!;
  const sibling = { ...original, slug: 'separate-chapter', website: 'http://meridenmotorcycle.org/chapter' };
  assert.deepEqual(sharedProfileDomains([original, sibling]), [
    { host: 'meridenmotorcycle.org', slugs: [original.slug, sibling.slug] },
  ]);
  assert.equal(sibling.website, 'http://meridenmotorcycle.org/chapter');
});

test('a single club cannot sustain a city comparison under two names', async () => {
  const results = await search({ q: 'Meriden Motorcycle Club', state: 'ct' });
  assert.equal(results('article').length, 1);
  assert.equal(getClubBySlug('meriden-motorcycle-club-madison-ct')?.slug, 'meriden-motorcycle-club-inc-norwalk-ct');
  assert.ok(!sitemap().some(entry => entry.url.endsWith('/city/ct/middletown')));
  await assert.rejects(() => CityPage({ params: Promise.resolve({ state: 'ct', city: 'middletown' }) }),
    (error: unknown) => (error as { digest: string }).digest.includes(';/state/ct;308'));
  for (const code of ['ct', 'id']) {
    const hub = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code }) })));
    assert.equal(hub('section').filter((_, el) => hub(el).find('h2').first().text() === 'Choose a first visit').find('article').length, 2);
  }
});

test('search uses approved riding areas even when a postal address is elsewhere', async () => {
  const match = await search({ state: 'ca', q: 'San Bernardino National Forest', guest: '1' });
  assert.equal(match('a[href="/clubs/big-bear-trail-riders-inc-south-el-monte-ca"]').length, 1);
  assert.equal((await search({ state: 'ga', q: 'San Bernardino National Forest' }))('article').length, 0);
  assert.equal((await search({ q: 'Big Bear' }))('a[href="/clubs/big-bear-trail-riders-inc-south-el-monte-ca"]').length, 1);
});

test('directions use the corrected town and a closed trip cannot be a contact action', () => {
  for (const [slug, city] of [
    ['waco-eagles-mx-copperas-cove-tx', 'Riesel'],
    ['flying-dutchmen-cycle-club-brooklyn-park-mn', 'New Ulm'],
    ['south-shore-motorcycle-club-new-rochelle-ny', 'Amityville'],
  ]) {
    const club = getClubBySlug(slug)!;
    assert.equal(club.City, city);
    assert.doesNotMatch(club.link, /google\.com\/maps/);
  }
  const club = getListableClubsByState('co').find(club => club.name.includes('Pikes Peak IMRG'))!;
  assert.equal(club.discovery?.contactUrl, undefined);
});

test('unreachable sites stay in the audit trail and out of links and organization markup', async () => {
  for (const slug of ['one-blood-mc-jacksonville-fl', 'port-stockton-motorcycle-club-stockton-ca']) {
    const club = getClubBySlug(slug)!;
    assert.ok(club.editorial?.evidence.length);
    const html = renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) }));
    assert.match(html, /website was unavailable/);
    assert.doesNotMatch(html, /onebloodmc35\.com|portstocktonmc\.com/);
  }
});

test('a published restriction is visible alongside the guest filter contact', async () => {
  const slug = 'blue-knights-staten-island-ny';
  const searchResult = await search({ q: 'Blue Knights', state: 'ny', guest: '1' });
  assert.equal(searchResult(`a[href="/clubs/${slug}"]`).length, 1);
  const page = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
  assert.match(page('[data-visitor-details]').text(), /closed to the general public/);
  assert.equal(page('[data-visitor-details] a').first().attr('href'), 'https://bkny7.com/contact-us');
});
