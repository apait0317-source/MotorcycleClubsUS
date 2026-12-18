import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import { renderToStaticMarkup } from 'react-dom/server';
import ChapterPage from '@/app/chapters/[org]/page';
import ClubPage from '@/app/clubs/[slug]/page';
import StatePage from '@/app/state/[code]/page';
import SearchPage from '@/app/search/page';
import sitemap from '@/app/sitemap';
import chapterGroups from '@/data/chapter-lookups.json';
import resources from '@/data/california-resources.json';
import reviews from '@/data/california-lookup.json';
import { clubRoute, getClubBySlug, getLegacyEntryTargets, isThinClub, isListableClub, searchClubs } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { canOfferLink } from '@/lib/link-review';

const groups = chapterGroups.filter(group => group.state === 'ca');
const search = async (params: Record<string, string | undefined>) => load(renderToStaticMarkup(await SearchPage({
  searchParams: Promise.resolve({ state: 'ca', ...params }),
})));
const indexed = new Set(sitemap().map(item => new URL(item.url).pathname));
const redirects = ['lookup', 'state'].map(page => new Map(getLegacyEntryTargets('ca', page as 'state' | 'lookup')));
function checkRoute(slug: string, href: string) {
  const club = getClubBySlug(slug)!;
  assert.deepEqual(clubRoute(club), { kind: 'redirect', href }, slug);
  assert.ok(!indexed.has('/clubs/' + slug) && !isThinClub(club), slug);
  for (const map of redirects) assert.equal(map.get(slug), href);
  assert.equal(searchClubs(club.name, 'ca').includes(club), false);
}

test('old chapter names reach a real state section without claiming a new city', async () => {
  const slugs = groups.flatMap(group => group.slugs);
  assert.equal(new Set(slugs).size, 76);
  for (const group of groups) {
    const href = '/chapters/' + group.org + '#state-ca';
    const page = load(renderToStaticMarkup(await ChapterPage({ params: Promise.resolve({ org: group.org }) })));
    assert.equal(page('#state-ca').length, 1);
    assert.ok(page.text().includes(group.note));
    for (const slug of group.slugs) checkRoute(slug, href);
    const q = getClubBySlug(group.slugs[0])!.name;
    assert.equal((await search({ q }))('a[href="' + href + '"]').length, 1);
    for (const params of [{ q, state: 'or' }, { q, guest: '1' }, { q, activity: 'racing' }]) {
      assert.equal((await search(params))('a[href="' + href + '"]').length, 0);
    }
  }
  assert.equal(indexed.has('/chapters/vagos-mc'), false);
  assert.equal(indexed.has('/chapters/mongols-mc'), false);
});

test('regional options have cited sources, no invented city and working saved fragments', async () => {
  const $ = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ca' }) })));
  for (const item of resources) {
    const id = 'resource-' + item.id;
    const section = $('#' + id);
    assert.equal(section.length, 1);
    assert.ok(section.text().includes(item.body));
    assert.ok(item.sources.length >= 2);
    for (const source of item.sources) {
      assert.equal(section.find('a[href="' + source.url + '"]').text(), source.label);
      assert.equal(section.find('time').attr('datetime'), source.checkedAt);
    }
    for (const slug of item.slugs) checkRoute(slug, '/state/ca#' + id);
  }
  assert.match($('#resource-norton').text(), /without owning.*rotate/);
  assert.match($('#resource-othg').text(), /25.*30/);
  assert.match($('#resource-patriot-guard').text(), /non-riders/);
  assert.doesNotMatch($.html(), /reviewNote|factNotes|expectedName/);
});

test('the two 33-2 records have one sourced chapter on the CVMA hub', async () => {
  const slug = 'cvma-chapter-33-2-stockton-ca';
  checkRoute('combat-veterans-motorcycle-association-33-2-manteca-ca', '/chapters/cvma#' + slug);
  const $ = load(renderToStaticMarkup(await ChapterPage({ params: Promise.resolve({ org: 'cvma' }) })));
  assert.equal($('#' + slug).length, 1);
  assert.match($('#' + slug).text(), /holiday gift delivery/);
  assert.ok($('#' + slug).find('a[href="https://www.combatvets332.com/"]').length);
  assert.doesNotMatch($.text(), /Manteca/);
});

test('unresolved locations are omitted from basic rows and city matches', async () => {
  const $ = await search({ basic: '1' });
  assert.equal(new Set(reviews.map(item => item.slug)).size, reviews.length);
  for (const item of reviews) {
    const club = getClubBySlug(item.slug)!;
    const entry = $('#' + item.slug);
    assert.ok(isThinClub(club) && !toPublicComparisonRow(club), item.slug);
    assert.equal(indexed.has('/clubs/' + item.slug), false);
    assert.equal(entry.length, 1);
    assert.ok(entry.text().includes(item.detail));
    if (item.withholdCity) {
      assert.match(entry.text(), /City unconfirmed/);
      if (!club.name.toLowerCase().includes(club.City.toLowerCase())) {
        assert.ok(!searchClubs(club.City, 'ca').includes(club), item.slug);
      }
    }
    for (const source of item.sources ?? []) {
      assert.ok(entry.find('a[href="' + source.url + '"]').length);
      assert.ok(entry.find('time[datetime="' + source.checkedAt + '"]').length);
      assert.ok(club.editorial?.evidence.some(e => e.url === source.url && e.checkedAt === source.checkedAt));
    }
  }
  assert.match($('#rare-breed-mc-clubhouse-los-angeles-ca').text(), /Gardena/);
  assert.match($('#racers-under-the-son-north-ruts-north-sutter-creek-ca').text(), /2019/);
  assert.doesNotMatch($.html(), /rchri09|desertdaisies\.forumland|reviewNote|factNotes|ggpht|streetviewpixels/i);
});

test('all lookup and regional links have usable URLs and genuine check dates', () => {
  for (const item of [...resources, ...reviews]) {
    for (const source of item.sources ?? []) {
      const url = new URL(source.url);
      assert.ok(url.protocol === 'https:' && !url.username && !url.password && canOfferLink(source.url));
      assert.equal(new Date(source.checkedAt).toISOString().slice(0, 10), source.checkedAt);
      assert.ok(Date.parse(source.checkedAt) <= Date.now());
    }
  }
});

test('new profiles distinguish access, membership and meeting cities and keep training out of results', async () => {
  for (const slug of ['old-crows-chico-ca', 'los-angeles-hog-los-angeles-ca']) {
    const club = getClubBySlug(slug)!;
    assert.ok(isListableClub(club) && indexed.has('/clubs/' + slug));
    const facts = toPublicComparisonRow(club)!.facts;
    assert.ok(facts.membershipEligibility && facts.contactUrl);
    assert.equal(facts.guestParticipation, undefined);
    const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
    assert.ok($('[data-visitor-details] a[href="' + facts.contactUrl + '"]').length);
    assert.doesNotMatch($.html(), /reviewNote|factNotes|ggpht|streetviewpixels/i);
  }
  const hog = await search({ q: 'Los Angeles HOG' });
  assert.match(hog('article').text(), /El Segundo/);
  assert.match(getClubBySlug('old-crows-chico-ca')!.discovery!.membershipEligibility!, /40/);
  assert.deepEqual(clubRoute(getClubBySlug('msf-course-monterey-seaside-ca')!), { kind: 'unavailable' });
  assert.equal(searchClubs('MSF Course Monterey', 'ca').length, 0);
});
