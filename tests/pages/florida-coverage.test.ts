import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { renderToStaticMarkup } from 'react-dom/server';
import StatePage from '@/app/state/[code]/page';
import SearchPage from '@/app/search/page';
import ChapterPage from '@/app/chapters/[org]/page';
import resources from '@/data/florida-resources.json';
import reviews from '@/data/florida-lookup.json';
import { clubRoute, getClubBySlug, getLegacyEntryTargets, isThinClub, searchDirectoryLookups, searchClubs } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { canOfferLink } from '@/lib/link-review';

const decisions = readFileSync('docs/reports/2026-12-18-florida-decisions.tsv', 'utf8')
  .trimEnd().split('\n').slice(1).map(line => line.split('\t'))
  .map(row => {
    if (row[0] !== 'miami-hog-miami-fl') return row;
    // The dealer and Chapter 694 have since been identified. Keep the historical audit intact.
    return [row[0], 'profile', '/clubs/' + row[0], 'https://southmiamiharley.com/h-o-g-miami-north'];
  });

test('all original Florida basic entries have a decision and a matching destination', () => {
  assert.equal(decisions.length, 94);
  assert.equal(new Set(decisions.map(([slug]) => slug)).size, decisions.length);
  const state = new Map(getLegacyEntryTargets('fl', 'state'));
  const lookup = new Map(getLegacyEntryTargets('fl', 'lookup'));
  for (const [slug, outcome, target, evidence] of decisions) {
    const club = getClubBySlug(slug)!;
    assert.equal(club.State, 'fl');
    assert.ok(evidence);
    const route = clubRoute(club);
    if (outcome === 'profile') {
      assert.equal(route.kind, 'profile');
      assert.equal(lookup.get(slug), target + '?from=lookup');
      assert.ok(toPublicComparisonRow(club));
    } else if (outcome === 'exclude') {
      assert.equal(route.kind, 'unavailable');
      assert.ok(!searchClubs(club.name, 'fl').includes(club));
    } else {
      assert.deepEqual(route, { kind: 'redirect', href: target }, slug);
      assert.equal(state.get(slug), target);
      if (!isThinClub(club)) {
        assert.equal(lookup.get(slug), target);
        assert.ok(searchDirectoryLookups(club.name, 'fl').some(row => row.href === target));
        assert.ok(!searchDirectoryLookups(club.name, 'ca').some(row => row.href === target));
      }
    }
  }
});

test('regional and chapter matches lead to Florida evidence without inventing new chapters', async () => {
  const $ = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'fl' }) })));
  assert.equal($('#regional-title').text(), 'Regional options in Florida');
  for (const item of resources) {
    const card = $('#resource-' + item.id);
    assert.equal(card.length, 1);
    assert.ok(card.text().includes(item.body));
    assert.ok(item.sources.length >= 2);
    for (const source of item.sources) {
      assert.ok(canOfferLink(source.url));
      assert.equal(card.find('a[href="' + source.url + '"]').length, 1);
    }
  }
  for (const org of ['cvma', 'outlaws-mc']) {
    const hub = load(renderToStaticMarkup(await ChapterPage({ params: Promise.resolve({ org }) })));
    for (const [, , target] of decisions.filter(row => row[2].startsWith('/chapters/' + org + '#'))) {
      assert.equal(hub('#' + target.split('#')[1]).length, 1);
    }
    if (org === 'outlaws-mc') assert.match(hub.text(), /Treasure Coast label could not be matched/);
    else assert.equal(hub('#cvmar-20-1-palm-bay-fl').length, 0);
  }
});

test('Florida corrections suppress uncertain cities and require dated evidence for public links', async () => {
  const $ = load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ state: 'fl', basic: '1' }) })));
  assert.equal(reviews.length, decisions.filter(row => row[1].endsWith('basic')).length);
  for (const item of reviews) {
    const club = getClubBySlug(item.slug)!;
    assert.ok(isThinClub(club));
    const entry = $('#' + item.slug);
    assert.ok(entry.text().includes(item.detail), item.slug);
    if (item.withholdCity) assert.match(entry.text(), /City unconfirmed/);
    for (const source of item.sources ?? []) {
      assert.ok(club.editorial?.evidence.some(e => e.url === source.url && e.checkedAt === source.checkedAt));
      assert.ok(entry.find('a[href="' + source.url + '"]').length);
    }
  }
  assert.equal($('a[href*="vagosmc.com"], a[href*="ghostryderz.com"]').length, 0);
});

test('conflicting race towns stay explicit and a charter location is separate from riding sites', () => {
  const club = getClubBySlug('treasure-coast-trail-riders-inc-fort-pierce-fl')!;
  const row = toPublicComparisonRow(club)!;
  assert.match(row.facts.ridingArea!, /Okeechobee.*Indiantown/);
  assert.ok(new Set(row.sources.ridingArea!.map(s => new URL(s.url).hostname)).size >= 2);
  const trials = getClubBySlug('florida-trials-association-motorcycle-club-inc-windermere-fl')!;
  assert.equal(trials.citySlug, 'fort-myers');
  assert.match(toPublicComparisonRow(trials)!.facts.guestParticipation!, /watch/);
});
