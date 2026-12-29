import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SearchPage from '@/app/search/page';
import HomePage from '@/app/page';
import StatesPage from '@/app/states/page';
import ClubPage from '@/app/clubs/[slug]/page';
import CityPage from '@/app/city/[state]/[city]/page';
import StatePage from '@/app/state/[code]/page';
import ClubCard from '@/components/ClubCard';
import { clubRoute, getClubBySlug, getAllCities, getAllClubs, getIndexableClubs, getIndexableStates, isIndexableCity } from '@/lib/data';
import { toPublicClub } from '@/lib/club-projection';

test('homepage leads with reviewed profiles and labels its basic coverage separately', () => {
  // Inspect the server page's text without mounting HeroSearch's router-dependent client island.
  const text = (node: ReactNode): string => Array.isArray(node) ? node.map(text).join('')
    : isValidElement<{ children?: ReactNode }>(node) ? text(node.props.children)
    : typeof node === 'string' || typeof node === 'number' ? String(node) : '';
  const html = text(HomePage()).replace(/\s+/g, ' ');
  assert.match(html, /Source-reviewed club profiles/);
  assert.match(html, new RegExp(`${getIndexableClubs().length} source-reviewed profiles`));
  assert.doesNotMatch(html, /Top Rated Clubs|Highest Google ratings|photos first/);
});

test('excluded records no longer present false club locations or organization schema', async () => {
  const html = renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: '69-motorcycle-club-dover-de' }) }));
  assert.match(html, /Listing unavailable/);
  assert.doesNotMatch(html, /Dover, Delaware|United Kingdom|PostalAddress|amazon\.com/);
});

test('cards show approved club information for a useful comparison', () => {
  const club = getIndexableClubs().find((club) => club.editorial?.changes.description)!;
  const html = renderToStaticMarkup(createElement(ClubCard, { club: toPublicClub(club) }));
  assert.match(html, /Source-reviewed summary/);
  assert.ok(html.includes(club.description.slice(0, 45)));
});

test('excluded notices carry no shopping block, and basic profiles and sparse cities are not pages', async () => {
  const excluded = renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: '69-motorcycle-club-dover-de' }) }));
  assert.doesNotMatch(excluded, /amazon\.com|As an Amazon Associate/);

  const redirectsTo = (href: string) => (error: unknown) => {
    const digest = (error as { digest?: string }).digest ?? '';
    return digest.includes(`;${href};`) && digest.includes('308');
  };
  const basic = getAllClubs().find((club) => clubRoute(club).kind === 'redirect')!;
  const target = clubRoute(basic);
  assert.equal(target.kind, 'redirect');
  await assert.rejects(() => ClubPage({ params: Promise.resolve({ slug: basic.slug }) }), redirectsTo(target.kind === 'redirect' ? target.href : ''));

  const sparse = getAllCities().find((city) => !isIndexableCity(city))!;
  await assert.rejects(() => CityPage({ params: Promise.resolve({ state: sparse.state, city: sparse.slug }) }), redirectsTo(`/state/${sparse.state}`));
});

test('a state that drops to one profile stays reachable in the limited coverage list', async () => {
  const records = getAllClubs();
  const original = records.slice();
  const retained = getIndexableClubs().find(club => club.State === 'dc')!;
  try {
    records.splice(0, records.length, ...original.filter(club => club.State !== 'dc' || club === retained));
    const html = renderToStaticMarkup(await StatesPage());
    assert.ok(!getIndexableStates().some(state => state.code === 'dc'));
    assert.match(html, /More states with basic listings/);
    assert.match(html, /id="coverage-dc"/);
    assert.ok(html.includes('/state/dc'));
    assert.ok(html.includes('/clubs/' + retained.slug));
  } finally {
    records.splice(0, records.length, ...original);
  }
});

test('unreviewed names remain correctable without publishing phone numbers or directions', async () => {
  const html = renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'al' }) }));
  const lookup = renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ state: 'al', basic: '1' }) }));
  assert.match(html, /href="\/search\?state=al&amp;basic=1"/);
  assert.match(lookup, /Send a correction/);
  assert.doesNotMatch(html + lookup, /256-536-1426|Recorded contact details|Address on file/);
});

test('a reviewed profile needs published visiting details and a contact route to render a fixed ad', async () => {
  const { load } = await import('cheerio');
  const keys = ['NEXT_PUBLIC_ADSENSE_ID', 'NEXT_PUBLIC_AD_SLOT_INLINE', 'NEXT_PUBLIC_AD_SLOT_SIDEBAR'] as const;
  const previous = keys.map(key => process.env[key]);
  try {
    for (const key of keys) process.env[key] = '1234567890';
    for (const [slug, eligible] of [
      ['aztalan-cycle-club-janesville-wi', true],
      ['raw-iron-brotherhood-mc-milwaukee-wi', true],
      ['american-gold-wing-association-winter-haven-fl', false],
      ['american-voyager-association-pembroke-pnes-fl', false],
      ['central-florida-motorcycle-riders-headquarters-orlando-fl', false],
      ['gideons-motorcycle-club-miami-fl', false],
      ['grand-kankakee-trail-riders-la-porte-in', false],
      ['marine-riders-michiana-elkhart-in', false],
      ['midwest-mc-indianapolis-in', false],
      ['old-school-dirt-riders-inc-nokomis-fl', false],
      ['sarasota-area-dirt-riders-association-arcadia-fl', false],
      ['suncoast-brotherhood-tampa-fl', false],
      ['treasure-coast-trail-riders-inc-fort-pierce-fl', false],
      // Dated event and public discussion contacts stay ad-free pending placement review.
      ['one-blood-mc-jacksonville-fl', false],
      ['bull-city-riders-durhamnc-durham-nc', false],
      ['scorpions-mc-oakland-county-south-lyon-mi', false],
      ['stnmc-anchorage-ak', false],
      ['tru-ryderz-motorcycle-club-columbus-ga', false],
      ['iron-order-mc-asheville-asheville-nc', true], // National requirements and local form.
      ['cross-mc-clubhouse-gilroy-ca', false],
      ['heart-and-soul-racing-colora-md', false],
      ['steelhorse-strangers-motorcycle-club-inc-rocky-mount-nc', false],
      ['moving-violations-motorcycle-club-boston-ma', false],
      ['motorcycle-charity-associates-inc-huntington-beach-ca', false],
      ['asgard-mc-gulfport-ms', false],
      ['association-motorcycle-club-jonesboro-ar', false],
    ] as const) {
      const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
      assert.equal($('section[data-visitor-details="published"]').length, 1, slug);
      assert.equal($('script[src*="/pagead/js/adsbygoogle.js"]').length, Number(eligible), slug);
      assert.equal($('ins.adsbygoogle').length, Number(eligible), slug);
      assert.equal($('a[rel~="sponsored"]').length, 0, slug);
    }

    // Test the content gate independently of the explicit placement holds.
    const slug = 'aztalan-cycle-club-janesville-wi';
    const review = getClubBySlug(slug)!.editorial!;
    const evidence = review.evidence;
    try {
      for (const missing of [['discovery.contactUrl'],
        ['discovery.guestParticipation', 'discovery.membershipEligibility', 'discovery.bikeRequirements']]) {
        review.evidence = evidence.filter(source => !source.fields.some(field => missing.includes(field)));
        const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
        assert.equal($('[data-visitor-details], ins.adsbygoogle, script[src*="/pagead/js/adsbygoogle.js"]').length, 0);
      }
    } finally {
      review.evidence = evidence;
    }
  } finally {
    keys.forEach((key, index) => {
      if (previous[index] === undefined) delete process.env[key];
      else process.env[key] = previous[index];
    });
  }
});
