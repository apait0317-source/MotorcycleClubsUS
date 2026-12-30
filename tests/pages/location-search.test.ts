import type SearchResults from '@/components/SearchResults';
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import SearchPage from '@/app/search/page';
import { getLegacyEntryTargets, getIndexableCities, getListableClubsByCity, getAllStates } from '@/lib/data';
import { getVerifiedChapterOrgs } from '@/lib/verified-chapters';

const search = async (params: Record<string, string>): Promise<Parameters<typeof SearchResults>[0]> =>
  (await SearchPage({ searchParams: Promise.resolve(params) })).props;
const render = async (params: Record<string, string>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(params) })));

test('every comparison city can be found with a state name or postal abbreviation', async () => {
  for (const city of getIndexableCities()) {
    const expected = getListableClubsByCity(city.state, city.slug);
    for (const q of [city.name + ', ' + city.state.toUpperCase(), city.name + ', ' + city.stateName, city.name + ' ' + city.state]) {
      const result = await search({ q });
      assert.equal(result.state?.code, city.state, q);
      for (const club of expected) assert.ok(result.clubs.some(item => item.slug === club.slug), q + ' ' + club.slug);
    }
  }
});

test('state terms work by themselves, and contradictory filters are recoverable', async () => {
  for (const { name, code } of getAllStates()) {
    const baseline = await search({ state: code });
    for (const q of [name, code.toUpperCase()]) {
      const result = await search({ q });
      assert.equal(result.total, baseline.total, name);
      assert.equal(result.state?.code, code);
    }
  }
  const conflict = await render({ q: 'Portland, OR', state: 'me', guest: '1' });
  assert.match(conflict.text(), /Oregon.*Maine/);
  assert.equal(conflict('article').length, 0);
  assert.ok(conflict('a[href*="guest=1"]').length);
  const result = await search({ state: 'or', q: '  Portland,  OR ', guest: '1' });
  assert.ok(result.clubs.length && result.clubs.every(item => item.State === 'or' && item.guestInformation));
  assert.equal((await search({ q: 'Riders, Inc.' })).query, 'Riders, Inc.');
  assert.equal((await search({ q: 'Ride On' })).query, 'Ride On');
});

test('regional search labels cover Florida and verified chapter directories work without imported aliases', async () => {
  const florida = await render({ state: 'fl', q: 'Alternative MC' });
  assert.ok(florida('a[href^="/state/fl#resource-"]').length);
  assert.doesNotMatch(florida.text(), /Related California/);
  for (const org of getVerifiedChapterOrgs()) {
    const lookup = await search({ q: org.short });
    assert.ok(lookup.directories.some(row => row.href === '/chapters/' + org.slug), org.name);
    const chapter = org.chapters[0];
    if (chapter) {
      const local = await search({ q: org.name, state: chapter.state });
      assert.equal(local.directories.filter(row => row.href === '/chapters/' + org.slug + '#state-' + chapter.state).length, 1);
    }
  }
});

test('natural place and chapter queries take riders to matching locations without guessing where they are', async () => {
  for (const q of ['motorcycle clubs in Wisconsin', 'Wisconsin motorcycle clubs', 'motorcycle clubs near Madison, WI']) {
    const result = await search({ q });
    assert.equal(result.state?.code, 'wi');
    assert.ok(result.reviewed > 0 && result.clubs.every(club => club.State === 'wi'));
  }
  for (const q of ['Hells Angels MC chapters', 'Hell’s Angels', 'Bandidos MC chapters locations']) {
    const matches = (await search({ q })).directories;
    assert.ok(matches.some(item => item.href.startsWith(q.startsWith('Ban') ? '/chapters/bandidos-mc' : '/chapters/hells-angels-mc')), q);
  }
  const near = await render({ q: 'motorcycle clubs near me' });
  assert.match(near.text(), /enter a city or choose a state/i);
  assert.equal(near('article').length, 0);
  assert.ok(near('a[href="/states#map"]').length);
  const local = await search({ q: 'near me', state: 'wi', guest: 'road' });
  assert.ok(local.total > 0 && local.clubs.every(club => club.State === 'wi' && club.guestScope === 'road'));
  assert.equal((await search({ q: 'Atlanta Motorcycle Club' })).query, 'Atlanta Motorcycle Club');
});

test('an empty search supplies real recovery routes without filling the result set with other clubs', async () => {
  const empty = await render({ q: 'Rose City Motorcycle Club', state: 'fl' });
  assert.equal(empty('article').length, 0);
  assert.ok(empty('a[href="/clubs/rose-city-motorcycle-club-portland-or"]').length);
  assert.match(empty.text(), /outside Florida/);
  const guest = await render({ q: 'Rose City Motorcycle Club', state: 'or', guest: 'road' });
  assert.equal(guest('article').length, 0);
  assert.match(guest.text(), /without the activity or guest filters/);
  const wrong = await render({ q: 'Vancouver, Washington', state: 'or' });
  assert.match(wrong.text(), /Washington.*Oregon/);
  const letters = await search({ q: '***' });
  assert.equal(letters.total, 0);
  assert.deepEqual(letters.directories, []);
});

test('chapter cities, riding areas and local place names work with state abbreviations on repeat searches', async () => {
  for (const [city, code] of [
    ['Richmond', 'ca'], ['Longmont', 'co'], ['Bowling Green', 'ky'], ['Sebring', 'fl'],
    ['Washington', 'ga'], ['Twentynine Palms', 'ca'], ['Johnson Valley', 'ca'],
  ]) {
    const first = await search({ q: city + ', ' + code });
    assert.ok(first.total + first.directories.length > 0, city);
    for (const params of [{ q: city + ' ' + code, state: '' }, { q: first.query, state: code }]) {
      const again = await search(params);
      assert.equal(again.error, '', city);
      assert.equal(again.state?.code, code, city);
      assert.equal(again.total, first.total, city);
      assert.deepEqual(again.directories, first.directories, city);
    }
  }
});

test('organization names resolve once, and a CVMA chapter with a full profile has one card', async () => {
  for (const [q, org] of [
    ['Hells Angels', 'hells-angels-mc'], ['Outlaws', 'outlaws-mc'], ['CVMA chapters', 'cvma'],
    ['WOW', 'wow'], ['Women On Wheels chapters', 'wow'], ['SRMC', 'sober-riders'],
    ['Sober Riders Motorcycle Club', 'sober-riders'], ['Combat Veterans Motorcycle Association', 'cvma'],
  ]) {
    const links = (await search({ q })).directories.filter(item => item.href.startsWith('/chapters/' + org));
    assert.deepEqual(links.map(item => item.href), ['/chapters/' + org], q);
  }
  assert.ok((await search({ q: 'CVMA', state: 'nc' })).directories.some(item => item.href === '/chapters/cvma#state-nc'));
  const chapter = await search({ q: 'Fayetteville, NC' });
  const cards = chapter.clubs.filter(item => item.name.includes('15-1'));
  assert.equal(cards.length, 1);
  assert.ok(cards[0].summary);
});

test('duplicate listings resolve through their former names and fabricated city names stay out of basic results', async () => {
  const results = await search({ q: 'The Atlanta Motorcycle Club' });
  assert.ok(results.clubs.some(item => item.slug === 'atlanta-motorcycle-club-winder-ga'));
  assert.equal((await search({ state: 'sc', basic: '1', q: 'The Atlanta Motorcycle Club' })).total, 0);
  const basic = await search({ state: 'ar', basic: '1' });
  assert.ok(!basic.entries?.some(item => item.City.toLowerCase() === 'east coast clubs united'));
});

test('former state fragments, national searches and historical lists preserve their context', async () => {
  for (const [state, old, target] of [
    ['sc', 'the-atlanta-motorcycle-club-greenville-sc', 'atlanta-motorcycle-club-winder-ga'],
    ['de', 'sport-touring-mc-de', 'skylands-sport-touring-motorcycle-club-asbury-nj'],
    ['wa', 'border-riders-motorcycle-club-tacoma-wa', 'border-riders-motorcycle-club-portland-or'],
    ['nc', 'greenville-enduro-riders-association-clayton-nc', 'greenville-enduro-riders-association-clayton-nc'],
  ]) {
    for (const view of ['lookup', 'state'] as const) {
      assert.equal(new Map(getLegacyEntryTargets(state, view)).get(old), '/clubs/' + target + '?from=lookup');
    }
  }
  const sc = await search({ state: 'sc', q: 'The Atlanta Motorcycle Club' });
  assert.equal(sc.total, 0);
  assert.ok(sc.alternatives.some(item => item.href === '/clubs/atlanta-motorcycle-club-winder-ga'));
  const nearby = await render({ q: 'near me', activity: 'racing' });
  assert.match(nearby.text(), /nationwide.*enter a city or choose a state/);
  assert.equal((await search({ q: 'Los Angeles motorcycle clubs' })).total, (await search({ q: 'Los Angeles' })).total);
  assert.ok((await search({ q: 'Sober Riders MC chapters' })).directories.some(item => item.href === '/chapters/sober-riders'));
  assert.match((await render({ q: 'Azusa, CA' })).text(), /Historical listings.*unavailable/);
  assert.match((await render({ q: 'Bandidos MC chapters' })).text(), /Background only.*no current roster/);
});

test('New York City includes its boroughs without listing the rest of New York', async () => {
  for (const q of ['New York, NY', 'New York NY', 'New York City', 'NYC']) {
    const result = await search({ q });
    assert.equal(result.state?.code, 'ny');
    assert.ok(result.clubs.some(club => club.City.toLowerCase() === 'brooklyn'), q);
    assert.ok(!result.clubs.some(club => ['watertown', 'yaphank'].includes(club.City.toLowerCase())), q);
    assert.equal((await search({ q: result.query, state: 'ny' })).total, result.total);
  }
});

test('a documented riding area across a state line can be reached without claiming a local chapter', async () => {
  for (const q of ['Grantsburg WI', 'North Attleboro, MA', 'New Castle DE']) {
    const result = await search({ q });
    assert.ok(result.state, q);
    assert.ok(result.alternatives.some(item => item.label.includes('riding area')), q);
  }
});

test('regional result fragments stay in the import without becoming club listings', async () => {
  const { clubs, clubRoute } = await import('@/lib/data');
  for (const slug of ['chicagos-premier-motorcycle-club-milwaukee-wi', 'we-proudly-support-the-outlaws-motorcycle-club-columbia-sc', 'rebels-motorcycle-club-fort-smith-ar']) {
    const raw = clubs.find(club => club.slug === slug)!;
    assert.equal(clubRoute(raw).kind, 'not-found');
    const result = await search({ q: raw.name, state: raw.State, basic: '1' });
    assert.ok(!result.entries?.some(entry => entry.slug === slug));
  }
});

test('state lists, map, common MC abbreviations and state-qualified rosters have explicit destinations', async () => {
  for (const q of ['florida mc clubs', 'MC clubs in Florida', 'Florida motorcycle clubs']) {
    const result = await search({ q });
    assert.equal(result.state?.code, 'fl');
    assert.ok(result.reviewed > 0);
    assert.ok(result.directories.some(link => link.href === '/chapters/outlaws-mc#state-fl'));
  }
  for (const [q, href] of [['motorcycle clubs map', '/states#map'], ['list of motorcycle clubs by state', '/states#state-list']]) {
    const $ = await render({ q });
    assert.ok($('a[href="' + href + '"]').length);
    assert.doesNotMatch($.text(), /Enter a name or place, or choose a filter/);
  }
  for (const [q, href] of [
    ['Outlaws MC Florida', '/chapters/outlaws-mc#state-fl'],
    ['Outlaws chapters IL', '/chapters/outlaws-mc#state-il'],
    ['Hells Angels Massachusetts', '/chapters/hells-angels-mc#state-ma'],
  ]) {
    const result = await search({ q });
    assert.ok(result.directories.some(link => link.href === href), q);
  }
  assert.deepEqual((await search({ state: 'fl', guest: 'road' })).directories, []);
  assert.equal((await search({ q: 'Ride On' })).query, 'Ride On');
});

test('alternate names and both forms of CVMA lead to the corresponding reviewed profiles', async () => {
  for (const [q, slug] of [
    ['BACA Michigan', 'baca-michigan-detroit-mi'],
    ['Southern Cruisers Riding Club - 456', 'southern-cruisers-riding-club-456-west-palm-beach-fl'],
    ['Michigan Ontario Trials Association', 'michigan-ontario-trials-association-oxford-mi'],
    ['Combat Veterans Motorcycle Association Georgia Chapter 25-8', 'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga'],
    ['Wisconsin BMW Motorcycle Club Inc.', 'wisconsin-bmw-motorcycle-club-inc-milwaukee-wi'],
    ['Central Arkansas Chapter Harley Owners Group', 'central-arkansas-chapter-harley-owners-group-little-rock-ar'],
    ['Valley Springs Motorcycle Club, Inc.', 'valley-springs-motorcycle-club-inc-bay-city-wi'],
    ['Kettle Moraine Sport Riders Inc', 'kettle-moraine-sport-riders-inc-west-bend-wi'],
    ['CVMA', 'combat-veterans-motorcycle-association-port-orange-fl'],
    ['Combat Veterans Motorcycle Association', 'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga'],
  ]) assert.ok((await search({ q })).clubs.some(club => club.slug === slug), q);
  const twin = await search({ q: 'Twin Rose Lady Riders' });
  assert.equal(twin.total, 1);
  assert.equal(twin.clubs[0].slug, 'twin-rose-lady-riders-mount-joy-pa');
});

test('chapter numbers return the exact roster entry, with one card when a reviewed profile exists', async () => {
  for (const [q, slug] of [
    ['20-1', 'cvma-chapter-20-1-rockledge-fl'],
    ['CVMA 20-13', 'combat-veterans-motorcycle-association-port-orange-fl'],
    ['15-1', 'combat-veterans-motorcycle-associationr-nc-chapter-15-1-fayetteville-nc'],
    ['CVMA Chapter 25-8', 'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga'],
    ['48-3', 'cvma-48-3'],
  ]) {
    const result = await search({ q });
    assert.equal(result.total, 1, q);
    assert.equal(result.clubs[0].slug, slug);
  }
});

test('district searches reach the Washington profiles without changing Washington State results', async () => {
  for (const q of ['Washington, DC', 'Washington D.C.', 'D.C.', 'Motorcycle clubs in Washington, D.C.']) {
    const results = await search({ q });
    assert.equal(results.state?.code, 'dc', q);
    assert.ok(results.clubs.some(club => club.slug === 'vespa-club-of-dc-washington-dc'), q);
    assert.ok(results.clubs.some(club => club.slug === 'nam-knights-of-america-capital-chapter-washington-dc'), q);
  }
  assert.equal((await search({ q: 'Washington' })).state?.code, 'wa');
});

test('visitor filters apply to the reviewed profile behind a roster number or former chapter name', async () => {
  for (const [q, guest, slug] of [
    ['20-13', 'road', 'combat-veterans-motorcycle-association-port-orange-fl'],
    ['CVMA 20-13 FL', 'road', 'combat-veterans-motorcycle-association-port-orange-fl'],
    ['25-8', 'meeting', 'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga'],
    ['Women On Wheels - Twin Rose Lady Riders', 'meeting', 'twin-rose-lady-riders-mount-joy-pa'],
  ]) {
    const matches = await search({ q, guest });
    assert.deepEqual(matches.clubs.map(club => club.slug), [slug], q);
    assert.equal(matches.clubs[0].guestScope, guest);
    assert.equal((await search({ q, guest: 'trail' })).total, 0);
  }
});

test('chapter and city phrases resolve the state before filtering', async () => {
  for (const [q, state, href] of [
    ['Outlaws MC chapters in Florida', 'fl', '/chapters/outlaws-mc#state-fl'],
    ['Hells Angels MC chapters in Massachusetts', 'ma', '/chapters/hells-angels-mc#state-ma'],
  ]) {
    const hit = await search({ q });
    assert.equal(hit.state?.code, state, q);
    assert.ok(hit.directories.some(item => item.href === href), q);
  }
  for (const q of ['Chicago IL motorcycle clubs', 'Chicago, Illinois MC clubs', 'motorcycle clubs in Chicago IL']) {
    const hit = await search({ q });
    assert.equal(hit.state?.code, 'il', q);
    assert.ok(hit.clubs.some(club => club.slug === 'chicago-hog-chicago-il'), q);
  }
});

test('imported chapter names preserve exact lookups without claiming a local chapter for a city search', async () => {
  for (const [q, org] of [
    ['Dalton, GA', 'outlaws-mc'], ['Brunswick, GA', 'outlaws-mc'],
    ['Enfield, CT', 'outlaws-mc'], ['Raleigh, NC', 'pagans-mc'],
  ]) {
    const hit = await search({ q });
    assert.ok(!hit.directories.some(entry => entry.href.startsWith('/chapters/' + org)), q);
  }
  const old = await search({ q: 'Outlaws MC - Dalton' });
  assert.ok(old.directories.some(entry => entry.href === '/chapters/outlaws-mc#state-ga'));
});

test('common abbreviated city labels find the same local listings', async () => {
  for (const [city, alias, state] of [
    ['Saint Augustine', 'St Augustine', 'fl'], ['Fort Walton Beach', 'Ft. Walton Beach', 'fl'],
    ['Fort Worth', 'Ft. Worth', 'tx'], ['Saint Cloud', 'St Cloud', 'mn'], ['New York City', 'NYC', 'ny'],
  ]) {
    const canonical = await search({ q: city, state });
    assert.ok(canonical.clubs.length + canonical.directories.length > 0, city);
    for (const q of [alias + ' ' + state, alias + ', ' + state]) {
      const result = await search({ q });
      assert.equal(result.state?.code, state, q);
      for (const item of canonical.clubs) assert.ok(result.clubs.some(c => c.slug === item.slug), q);
      for (const item of canonical.directories) assert.ok(result.directories.some(c => c.href === item.href), q);
    }
  }
});

test('conflict recovery removes the conflicting state, retains the requested filters and allows a reset', async () => {
  for (const [q, state, resolved] of [['Portland, OR', 'me', 'or'], ['Wisconsin', 'fl', 'wi']]) {
    const $ = await render({ q, state, guest: '1' });
    const link = (name: string) => $('a').filter((_, el) => $(el).text() === name).attr('href')!;
    assert.equal(link('Clear filters'), '/search');
    const url = new URL(link('Use the location in my search'), 'https://www.usmotorcycleclubs.com');
    const result = await search(Object.fromEntries(url.searchParams));
    assert.equal(result.error, '');
    assert.equal(result.state?.code, resolved);
    assert.equal(result.guest, '1');
    assert.ok(result.total > 0);
  }
  for (const q of ['New York City', 'Washington, DC']) {
    const $ = await render({ q });
    const href = $('a').filter((_, el) => $(el).text() === 'Choose another location').attr('href')!;
    const url = new URL(href, 'https://www.usmotorcycleclubs.com');
    assert.equal((await search(Object.fromEntries(url.searchParams))).state, undefined);
  }
});

test('organization searches distinguish a state listing from a national background page', async () => {
  for (const q of ['Florida Outlaws', 'Outlaws Florida chapters', 'Outlaws MC chapters in Florida']) {
    const hit = await search({ q });
    assert.equal(hit.state?.code, 'fl');
    assert.ok(hit.directories.some(row => row.href === '/chapters/outlaws-mc#state-fl'));
  }
  const hit = await search({ q: 'Bandidos MC chapters in Texas' });
  assert.equal(hit.state?.code, 'tx');
  assert.equal(hit.directories.length, 0);
  assert.ok(hit.alternatives.some(row => row.href === '/chapters/bandidos-mc' && row.label.includes('National information only')));
});

test('near me never defaults to Maine and local map wording preserves the state', async () => {
  for (const q of ['MC clubs near me', 'MCs near me', 'motorcycle club near me', 'motorcycle clubs near me']) {
    const near = await search({ q });
    assert.equal(near.nearby, true, q);
    assert.equal(near.state, undefined);
    assert.equal(near.total, 0);
    const wisconsin = await search({ q, state: 'wi', guest: 'road' });
    assert.equal(wisconsin.error, '', q);
    assert.ok(wisconsin.clubs.length && wisconsin.clubs.every(c => c.State === 'wi' && c.guestScope === 'road'));
  }
  const national = await search({ q: 'Outlaws near me' });
  assert.equal(national.nearby, true);
  assert.ok(national.directories.some(r => r.href === '/chapters/outlaws-mc'));
  const local = await search({ q: 'Outlaws near me', state: 'fl' });
  assert.ok(local.directories.some(r => r.href === '/chapters/outlaws-mc#state-fl'));
  for (const q of ['FL motorcycle clubs map', 'motorcycle clubs map Florida', 'motorcycle clubs in Florida map']) {
    const result = await search({ q });
    assert.equal(result.browse, 'map', q);
    assert.equal(result.state?.code, 'fl', q);
    assert.ok(result.total > 0 && result.clubs.every(c => c.State === 'fl'), q);
  }
  assert.equal((await search({ q: 'Motorcycle clubs in the US' })).browse, 'list');
  assert.equal((await search({ q: 'Motorcycle clubs in ME' })).state?.code, 'me');
});

test('a chapter query can combine an organization with a sourced city in either order', async () => {
  for (const org of getVerifiedChapterOrgs()) {
    const entries = org.chapters.filter(c => c.city);
    if (!entries.length) continue;
    const entry = entries.at(-1)!;
    for (const q of [org.short + ' ' + entry.city, entry.city + ' ' + org.short,
      org.name + ' in ' + entry.city + ', ' + entry.state, org.short + ' ' + entry.city + ' ' + entry.state]) {
      const result = await search({ q });
      assert.ok(result.directories.some(r => r.href === '/chapters/' + org.slug + '#state-' + entry.state), q);
    }
  }
  for (const q of ['Outlaws MC Miami', 'Miami Outlaws', 'Outlaws chapters in Miami, FL']) {
    const match = await search({ q });
    assert.deepEqual(match.directories.map(r => r.href), ['/chapters/outlaws-mc#state-fl'], q);
  }
  assert.equal((await search({ q: 'Outlaws MC Miami', state: 'wi' })).directories.length, 0);
  assert.equal((await search({ q: 'Outlaws MC Miami', guest: 'road' })).directories.length, 0);
  assert.equal((await search({ q: 'Outlaws MC Dalton GA' })).directories.length, 0);
  assert.equal((await search({ q: 'Bandidos MC Miami, FL' })).directories.length, 0);
});

test('full club names and postal codes do not imply other organizations in that city', async () => {
  for (const [name, state] of [['Atlanta Motorcycle Club', 'ga'], ['Madison Motorcycle Club', 'wi'],
    ['Daytona 200 Motorcycle Club', 'fl'], ['Razorback Riders', 'ar']]) {
    for (const q of [name, name + ' ' + state.toUpperCase(), name + ', ' + state]) {
      const result = await search({ q });
      assert.ok(result.clubs.some(club => club.State === state && club.name === name), q);
      assert.equal(result.directories.some(d => d.href.startsWith('/chapters/')), false, q);
    }
  }
  assert.equal((await search({ q: 'Miami Motorcycle Club' })).directories.length, 0);
});
