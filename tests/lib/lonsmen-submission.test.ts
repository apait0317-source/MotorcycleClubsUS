import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import raw from '@/data/clubs.json';
import approvals from '@/data/club-enrichment.json';
import { canonicalClubRecords } from '@/lib/canonical-clubs';
import { validateEnrichments } from '@/lib/enrichment';
import { getClubBySlug, clubContentScore, clubRoute, getCityBySlug, cityRoute, getListableClubsByState, isIndexableClub, searchClubs } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { hasGuestInformation, hasVisitorInformation } from '@/lib/market-discovery';
import type { Club } from '@/lib/types';
import sitemap from '@/app/sitemap';

const slug = 'lonsmen-motorcycle-club-of-new-england-sharon-ma';
const placeId = 'cur_lonsmen_new_england_ma';

test('Lonsmen issue 9 has one canonical row, exact approval, and source-backed profile', () => {
  assert.equal(raw.filter(row => /lonsmen/i.test(row.name)).length, 1);
  assert.equal(raw.filter(row => row.place_id === placeId).length, 1);
  assert.equal(raw.filter(row => row.slug === slug).length, 1);
  assert.equal(approvals.filter(row => row.placeId === placeId).length, 1);
  assert.deepEqual(validateEnrichments(canonicalClubRecords(raw as Club[]), approvals), []);
  const club = getClubBySlug(slug)!;
  assert.ok(club);
  assert.equal(club.name, 'Lonsmen Motorcycle Club of New England');
  assert.equal(club.editorial?.listingStatus, 'confirmed-club');
  assert.equal(clubContentScore(club), 3);
  assert.equal(isIndexableClub(club), true);
  assert.deepEqual(clubRoute(club), { kind: 'profile' });
  assert.ok(getListableClubsByState('ma').includes(club));
  assert.deepEqual(searchClubs('Lonsmen').map(row => row.slug), [slug]);
  assert.equal(sitemap().filter(page => page.url.endsWith('/clubs/' + slug)).length, 1);
});

test('Lonsmen riding-area anchor does not imply an address, a second chapter, or a thin city page', () => {
  const club = getClubBySlug(slug)!;
  assert.equal(club.City, 'Sharon');
  assert.equal(club.State, 'ma');
  assert.equal(club.citySlug, 'sharon');
  assert.equal(club.address, '');
  assert.equal(club.phone, '');
  assert.equal(club.link, '');
  assert.equal(club.featured_image, '');
  assert.equal(club.editorial?.changes.location?.address, undefined);
  assert.match(club.description, /not a verified clubhouse location/);
  const city = getCityBySlug('ma', 'sharon')!;
  assert.ok(city);
  assert.deepEqual(cityRoute(city), { kind: 'redirect', href: '/state/ma' });
  assert.equal(sitemap().some(page => page.url.endsWith('/city/ma/sharon')), false);
});

test('Lonsmen has sourced membership and contact facts, not verified guest access or an ad placement', () => {
  const club = getClubBySlug(slug)!;
  const row = toPublicComparisonRow(club)!;
  assert.ok(row);
  assert.equal(row.facts.contactUrl, 'https://lonsmen.com/contact/');
  assert.match(row.facts.membershipEligibility ?? '', /Jewish faith is not a condition/);
  assert.match(row.facts.bikeRequirements ?? '', /trikes/);
  assert.equal(hasVisitorInformation(row.facts), true);
  assert.equal(hasGuestInformation(row.facts), false);
  assert.equal(row.facts.guestParticipation, undefined);
  assert.equal(row.facts.calendarUrl, undefined);
  for (const field of ['contactUrl', 'membershipEligibility', 'bikeRequirements'] as const) {
    assert.ok(row.sources[field]?.some(source => source.url.startsWith('https://lonsmen.com/')));
  }
  const page = readFileSync('app/clubs/[slug]/page.tsx', 'utf8');
  const hold = page.match(/const pendingPlacementReview = new Set\(\[([\s\S]*?)\]\);/);
  assert.ok(hold?.[1].includes("'" + slug + "'"), 'retain the separate placement review');
  assert.ok(page.includes('!pendingPlacementReview.has(club.slug)'));
});
