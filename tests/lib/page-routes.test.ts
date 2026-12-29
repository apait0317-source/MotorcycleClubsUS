import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cityRoute, clubRoute, getAllCities, getAllClubs, getChapterListings, getRelatedClubs, getStateByCode,
  getThinClubsByState, isIndexableCity, isIndexableClub, isListableClub,
} from '../../lib/data';
import { toPublicClub } from '../../lib/club-projection';
import basicReview from '../../data/basic-review.json';
import { CHAPTER_ORGS } from '../../lib/chapter-orgs';

const routes = getAllClubs().map((club) => ({ club, route: clubRoute(club) }));

test('only source-reviewed profiles keep a page of their own', () => {
  for (const { club, route } of routes) {
    assert.equal(route.kind === 'profile', isIndexableClub(club), club.slug);
  }
  assert.ok(routes.some(({ route }) => route.kind === 'profile'));
});

test('a basic entry redirects to its anchored entry in the unreviewed lookup', () => {
  const basic = routes.filter(({ route }) => route.kind === 'redirect' && route.href.startsWith('/search?'));
  assert.ok(basic.length > 0);
  for (const { club, route } of basic) {
    const slug = basicReview.duplicates.find(pair => pair.slug === club.slug)?.target ?? club.slug;
    const destination = getAllClubs().find(entry => entry.slug === slug)!;
    assert.equal(route.kind === 'redirect' && route.href, `/search?state=${destination.State}&basic=1#${slug}`);
    assert.ok(getStateByCode(destination.State), `no state page for ${club.slug}`);
    assert.ok(getThinClubsByState(destination.State).includes(destination), `${club.slug} is not on its state page`);
  }
});

test('a national chapter row redirects to its anchored entry on the organization hub', () => {
  const chapters = routes.filter(({ club }) => CHAPTER_ORGS.some(org => club.place_id.startsWith(org.idPrefix)));
  assert.ok(chapters.length > 0);
  for (const { club, route } of chapters) {
    const org = CHAPTER_ORGS.find((entry) => club.place_id.startsWith(entry.idPrefix));
    assert.ok(org, club.slug);
    const target = `/chapters/${org.slug}#${club.slug}`;
    if (club.place_id.startsWith('cvma_roster_')) {
      assert.equal(route.kind, 'not-found'); // No new per-chapter URLs.
    } else {
      assert.equal(route.kind === 'redirect' && route.href, target);
    }
    assert.equal(toPublicClub(club).directoryHref, target);
    assert.ok(getChapterListings(org.slug).some((entry) => entry.slug === club.slug), `${club.slug} is not on its hub`);
  }
});

test('reviewed exclusions keep the neutral notice and other non-club rows have no page', () => {
  for (const { club, route } of routes) {
    if (club.editorial?.listingStatus === 'excluded') assert.equal(route.kind, 'unavailable', club.slug);
  }
  assert.ok(routes.some(({ route }) => route.kind === 'not-found'));
  for (const { club, route } of routes) {
    if (route.kind === 'not-found') assert.equal(isListableClub(club), false, club.slug);
  }
});

test('a city without enough reviewed profiles redirects to its state page', () => {
  for (const city of getAllCities()) {
    const route = cityRoute(city);
    if (isIndexableCity(city)) assert.deepEqual(route, { kind: 'page' }, city.slug);
    else assert.deepEqual(route, { kind: 'redirect', href: `/state/${city.state}` }, city.slug);
  }
});

test('related profiles lead with the same city and fill from the rest of the state', () => {
  const profiles = getAllClubs().filter(isListableClub);
  const byState = new Map<string, number>();
  for (const club of profiles) byState.set(club.State, (byState.get(club.State) || 0) + 1);

  for (const club of profiles) {
    const related = getRelatedClubs(club, 4);
    const expected = Math.min(4, (byState.get(club.State) || 1) - 1);
    assert.equal(related.length, expected, club.slug);
    assert.equal(new Set(related.map((entry) => entry.slug)).size, related.length);
    assert.ok(related.every((entry) => entry.slug !== club.slug && entry.State === club.State && isListableClub(entry)));
    // Same-city profiles come before profiles from elsewhere in the state.
    const firstOther = related.findIndex((entry) => entry.citySlug !== club.citySlug);
    if (firstOther !== -1) assert.ok(related.slice(firstOther).every((entry) => entry.citySlug !== club.citySlug));
  }
});

test('related profiles differ between profiles in the same state', () => {
  const profiles = getAllClubs().filter(isListableClub);
  const crowded = [...new Set(profiles.map((club) => club.State))]
    .map((state) => profiles.filter((club) => club.State === state))
    .find((list) => list.length >= 12);
  assert.ok(crowded, 'expected a state with at least twelve reviewed profiles');
  const sets = new Set(crowded.map((club) => getRelatedClubs(club, 4).map((entry) => entry.slug).sort().join('|')));
  assert.ok(sets.size > crowded.length / 2, 'the same four profiles should not repeat on every page');
});
