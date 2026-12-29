import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import PrivacyPage from '@/app/privacy/page';
import Footer from '@/components/Footer';
import StatesPage from '@/app/states/page';
import StatePage, { generateMetadata as stateMetadata } from '@/app/state/[code]/page';
import { generateMetadata as clubMetadata } from '@/app/clubs/[slug]/page';
import CityPage, { generateMetadata as cityMetadata } from '@/app/city/[state]/[city]/page';
import { getAllStates, getClubBySlug, getListableClubsByState, clubRoute, isIndexableState } from '@/lib/data';
import { canOfferLink } from '@/lib/link-review';
import sitemap from '@/app/sitemap';
import { SITE_URL } from '@/lib/utils';
import { classifyExample, reachablePages } from '../../scripts/index-coverage.mjs';

test('every reviewed club in a limited state gets a direct link without promoting the state hub', async () => {
  const $ = load(renderToStaticMarkup(await StatesPage()));
  const urls = new Set(sitemap().map(item => item.url));
  for (const state of getAllStates().filter(state => !isIndexableState(state))) {
    assert.ok(!urls.has(SITE_URL + '/state/' + state.code));
    for (const club of getListableClubsByState(state.code)) {
      const link = $('a[href="/clubs/' + club.slug + '"]');
      assert.equal(link.length, 1, club.slug);
      assert.ok(link.text().includes(club.name));
      assert.ok(urls.has(SITE_URL + '/clubs/' + club.slug));
    }
  }
});

test('Oklahoma and Arizona keep distinct coverage rules, self canonicals and sitemap membership', async () => {
  for (const code of ['ok', 'az']) {
    const params = Promise.resolve({ code });
    const meta = await stateMetadata({ params });
    const eligible = getListableClubsByState(code).length >= 2;
    assert.equal(meta.alternates?.canonical, '/state/' + code);
    assert.deepEqual(meta.robots, eligible ? undefined : { index: false, follow: true });
    assert.equal(sitemap().some(item => item.url === SITE_URL + '/state/' + code), eligible);
  }
});

test('Rochester consolidates into New York without a competing canonical or relative website link', async () => {
  const params = Promise.resolve({ state: 'ny', city: 'rochester' });
  assert.equal((await cityMetadata({ params })).alternates?.canonical, undefined);
  await assert.rejects(() => CityPage({ params }), (e: { digest?: string }) => Boolean(e.digest?.includes(';/state/ny;308')));
  const html = renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ny' }) }));
  assert.equal(canOfferLink('theamericanoutlaws.com/chapters/list'), false);
  assert.doesNotMatch(html, /href="(?:\/state\/)?theamericanoutlaws\.com/);
  assert.ok(!sitemap().some(item => item.url.includes('/city/ny/rochester')));
});

test('the Wilmington venue stays out and Detroit uses the existing lookup without reviving claims', async () => {
  const venue = 'thunderguards-motorcycle-hall-wilmington-de';
  const slug = 'detroit-renegades-mc-detroit-mi';
  assert.equal(clubRoute(getClubBySlug(venue)!).kind, 'not-found');
  assert.deepEqual(clubRoute(getClubBySlug(slug)!), { kind: 'redirect', href: '/search?state=mi&basic=1#' + slug });
  assert.equal((await clubMetadata({ params: Promise.resolve({ slug }) })).alternates?.canonical, undefined);
  assert.ok(!sitemap().some(item => item.url.includes(venue) || item.url.includes(slug) || item.url.includes('/claim/')));
});

test('an excluded intermediate link or an isolated cycle cannot hide orphaned sitemap URLs', () => {
  const edges = new Map([['/', ['/hub', '/search']], ['/hub', ['/a']], ['/search', ['/b']], ['/b', ['/c']], ['/c', ['/b']]]);
  assert.deepEqual([...reachablePages(edges, new Set(['/', '/hub', '/a', '/b', '/c']))], ['/', '/hub', '/a']);
});

test('export triage separates assets, excluded routes, variants and eligible URLs without claiming Google status', () => {
  const routes = new Map([['/search', { kind: 'noindex' }], ['/about', { kind: 'eligible' }], ['/city/ny/rochester', { kind: 'redirect' }]]);
  for (const [path, expected] of [
    ['/_next/static/chunks/version.js', /^Build asset/], ['/search?q=private', /^Excluded/],
    ['/about', /^Eligible/], ['/about?utm_source=private', /^Variant/], ['/city/ny/rochester', /^Permanent/],
    ['/claim/example', /^Outside/],
  ] as const) {
    const result = classifyExample(SITE_URL + path, SITE_URL, routes);
    assert.match(result, expected);
    assert.doesNotMatch(result, /private/);
  }
  assert.match(classifyExample('https://example.org/about', SITE_URL, routes), /^Check scheme/);
});

test('the policy explains how to revisit Google choices without adding a publisher tag or granting consent', () => {
  const footer = load(renderToStaticMarkup(Footer()));
  const policy = load(renderToStaticMarkup(PrivacyPage()));
  assert.equal(footer('a[href="/privacy#choices"]').text(), 'Privacy choices');
  assert.equal(policy('#choices a[href="/#privacy-choices"]').length, 1);
  assert.equal(footer('#privacy-choices').attr('tabindex'), '-1');
  assert.match(policy('#choices').text(), /Do not consent/);
  assert.match(footer('#privacy-choices').text(), /Privacy and cookie settings/);
  assert.doesNotMatch(policy.html(), /adsbygoogle|googlefc|gtag\(/);
});

test('the retired Hartford listing leads to its sourced history without advertising a meeting place', async () => {
  const slug = 'borinqueneers-mc-motorcycle-club-hartford-ct';
  const href = '/state/ct#resource-borinqueneers';
  assert.deepEqual(clubRoute(getClubBySlug(slug)!), { kind: 'redirect', href });
  const $ = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ct' }) })));
  const card = $('#resource-borinqueneers');
  assert.equal(card.length, 1);
  assert.equal(card.find('a').length, 2);
  assert.match(card.text(), /65th Infantry Regiment/);
  assert.doesNotMatch(card.text(), /600 cc|East Hartford|clubhouse/);
  assert.equal($('a[href*="borinqueneersmc."]').length, 0);
});
