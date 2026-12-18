import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { renderToStaticMarkup } from 'react-dom/server';
import ClubPage from '@/app/clubs/[slug]/page';
import SearchPage from '@/app/search/page';
import sitemap from '@/app/sitemap';
import { clubRoute, getClubBySlug, getLegacyEntryTargets, isListableClub, isThinClub } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { hasVisitorInformation } from '@/lib/market-discovery';
import { freshnessQueue } from '@/lib/freshness';
import { photoInventory, profilePhotoReport } from '@/scripts/photo-inventory';

const reviewed = [
  'california-enduro-riders-association-benicia-ca', 'paradise-ridge-riders-chico-ca',
  'roadrunner-off-road-racing-club-descanso-ca', 'plonkers-trials-club-fallbrook-ca',
  'womens-dirt-bike-racing-association-folsom-ca', 'desert-motorcycle-club-inc-garden-grove-ca',
  'interstate-8-dezert-racers-la-mesa-ca', 'lost-angels-mc-lake-balboa-ca',
  'the-bsa-owners-club-los-angeles-ca', 'american-legion-riders-chapter-521-north-highlands-ca',
  'black-widows-inc-sacramento-ca', 'over-the-belt-racing-inc-san-diego-ca',
  'racers-under-the-son-central-coast-santa-cruz-ca', 'ama-district-37-dual-sport-south-el-monte-ca',
  'american-legion-vista-ca', 'invaders-mc-yucaipa-ca',
];

const search = async (filters: Record<string, string>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ state: 'ca', ...filters }) })));
const profile = async (slug: string) =>
  load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));

test('California follow-up publishes reviewed profiles with working evidence links and no private notes', async () => {
  const paths = new Set(sitemap().map(entry => new URL(entry.url).pathname));
  const lookup = await search({ basic: '1' });
  for (const slug of reviewed) {
    const club = getClubBySlug(slug)!;
    assert.ok(isListableClub(club) && paths.has('/clubs/' + slug), slug);
    assert.equal(club.editorial?.expectedSlug, slug);
    assert.equal(lookup('li[id="' + slug + '"]').length, 0);
    const row = toPublicComparisonRow(club)!;
    assert.ok(hasVisitorInformation(row.facts), slug);
    const $ = await profile(slug);
    assert.ok($.text().includes(club.description), slug);
    for (const key of ['contactUrl', 'calendarUrl'] as const) {
      const url = row.facts[key];
      if (!url && key === 'calendarUrl') continue;
      assert.ok(url?.startsWith('https://'), slug);
      assert.ok(row.sources[key]?.some(src => src.url === url), slug);
      assert.ok($('[data-visitor-details] a[href="' + url + '"]').length, slug);
    }
    assert.doesNotMatch($.html(), /cera\.org|blackwidowspokerrun\.org|expectedName|reviewNote|factNotes|streetviewpixels|ggpht\.com/i);
  }
});

test('regional RUTS records have independent evidence and search behavior despite an ID collision', async () => {
  const central = getClubBySlug('racers-under-the-son-central-coast-santa-cruz-ca')!;
  const south = getClubBySlug('racers-under-the-son-inc-cypress-ca')!;
  const north = getClubBySlug('racers-under-the-son-north-ruts-north-sutter-creek-ca')!;
  assert.equal(central.place_id, south.place_id);
  assert.equal(central.place_id, north.place_id);
  assert.ok(isThinClub(north));
  assert.equal(toPublicComparisonRow(north), undefined);
  assert.notEqual(central.discovery?.contactUrl, south.discovery?.contactUrl);
  assert.match(central.discovery!.guestParticipation!, /Walnut Camp/);
  assert.doesNotMatch(central.discovery!.membershipEligibility!, /District 37/);
  assert.equal(toPublicClub(central).main_category, 'Riding club');
  const result = await search({ q: 'Hollister Hills', activity: 'adventure-dual-sport' });
  assert.ok(result('a[href="/clubs/' + central.slug + '"]').length);
  assert.equal(result('a[href="/clubs/' + south.slug + '"]').length, 0);
});

test('former club names and fragments lead to one profile while Stockton and Port Stockton remain distinct', async () => {
  const pozo = 'central-coast-trail-riders-association-san-luis-obispo-ca';
  const result = await search({ q: 'Central Coast Motorcycle Association' });
  assert.equal(result('a[href="/clubs/' + pozo + '"]').length, 1);
  const wrongState = await search({ q: 'Central Coast Motorcycle Association', state: 'or' });
  assert.equal(wrongState('a[href="/clubs/' + pozo + '"]').length, 0);
  const targets = new Map(getLegacyEntryTargets('ca', 'lookup'));
  assert.equal(targets.get('central-coast-motorcycle-association-rancho-santa-margarita-ca'), '/clubs/' + pozo + '?from=lookup');
  assert.equal(getClubBySlug('stockton-motorcycle-club-stockton-ca')?.slug, 'stockton-motorcycle-club-inc-stockton-ca');
  assert.equal(getClubBySlug('port-stockton-motorcycle-club-stockton-ca')?.slug, 'port-stockton-motorcycle-club-stockton-ca');
});

test('the charter move reaches an Arizona basic row without a redirect loop and exclusions stay out of search', async () => {
  const slug = 'cactus-cats-lucerne-valley-ca';
  const target = '/search?state=az&basic=1#' + slug;
  const club = getClubBySlug(slug)!;
  assert.ok(isThinClub(club));
  assert.deepEqual(clubRoute(club), { kind: 'redirect', href: target });
  for (const page of ['lookup', 'state'] as const) assert.equal(new Map(getLegacyEntryTargets('ca', page)).get(slug), target);
  assert.ok(!new Map(getLegacyEntryTargets('az', 'lookup')).has(slug));
  const az = await search({ state: 'az', basic: '1' });
  const ca = await search({ basic: '1' });
  assert.match(az('#' + slug).text(), /Lake Havasu City/);
  assert.equal(ca('#' + slug).length, 0);
  for (const excluded of ['the-motor-cycle-club-cafe-san-rafael-ca', 'east-side-riders-bike-club-hp-huntington-park-ca']) {
    assert.deepEqual(clubRoute(getClubBySlug(excluded)!), { kind: 'unavailable' });
    assert.equal(ca('#' + excluded).length, 0);
  }
});

test('participation filters distinguish club meetings, race rules and a canceled round', async () => {
  const cera = getClubBySlug('california-enduro-riders-association-benicia-ca')!;
  assert.match(cera.discovery!.ridingArea!, /May 2026.*canceled/);
  assert.equal(cera.discovery!.guestParticipation, undefined);
  const rides = await search({ q: 'BSA Owners', guest: '1' });
  assert.match(rides('article').text(), /street rides.*nonmembers.*dual-sport.*members riding British bikes/);
  const rr = getClubBySlug('roadrunner-off-road-racing-club-descanso-ca')!;
  assert.match(rr.description, /three laps of about 33 miles/);
  assert.ok(rr.editorial!.evidence.some(source => source.url.endsWith('2026_KOD_MC_ATV.pdf') && source.fields.includes('discovery.guestParticipation')));
  const riding = getClubBySlug('the-bsa-owners-club-los-angeles-ca')!;
  const deadline = freshnessQueue([riding], new Date('2027-01-04'));
  assert.ok(deadline.some(item => item.field === 'ridingArea' && item.reviewOn === '2027-01-04' && item.due));
});

test('the two new Legion profiles retain separate contacts and withhold their legacy media', () => {
  const slugs = ['american-legion-riders-chapter-521-north-highlands-ca', 'american-legion-vista-ca'];
  const [rio, vista] = slugs.map(slug => getClubBySlug(slug)!);
  assert.match(rio.discovery!.contactGuidance!, /first Thursday.*Rio Linda/);
  assert.match(vista.discovery!.contactGuidance!, /third Friday.*Vista/);
  assert.notEqual(rio.discovery!.contactUrl, vista.discovery!.contactUrl);
  const rows = photoInventory().filter(item => slugs.includes(item.slug));
  assert.equal(rows.length, 2);
  assert.equal(rows.flatMap(item => item.files).length, 3);
  assert.equal(rows.flatMap(item => item.published).length, 0);
  assert.equal(profilePhotoReport(rows), readFileSync('docs/reports/2026-12-18-california-2-photos.tsv', 'utf8'));
});
