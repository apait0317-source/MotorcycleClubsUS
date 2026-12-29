import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import SearchPage from '@/app/search/page';
import type SearchResults from '@/components/SearchResults';
import CityPage from '@/app/city/[state]/[city]/page';
import { getIndexableClubs } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { hasVisitOption, matchesVisit, VISIT_LABELS } from '@/lib/market-discovery';
import { rideMatch } from '@/lib/ride-comparison';

const rows = getIndexableClubs().map(toPublicComparisonRow).filter(row => row !== undefined);
const search = async (params: Record<string, string>): Promise<Parameters<typeof SearchResults>[0]> =>
  (await SearchPage({ searchParams: Promise.resolve(params) })).props;

test('each guest note is classified from its own reviewed sources and remains discoverable', async () => {
  const withGuests = rows.filter(row => row.facts.guestParticipation && row.facts.contactUrl);
  for (const row of withGuests) {
    assert.ok(row.facts.guestScope && Object.hasOwn(VISIT_LABELS, row.facts.guestScope), row.slug);
    assert.ok(row.sources.guestScope?.some(source =>
      row.sources.guestParticipation?.some(note => note.url === source.url && note.checkedAt === source.checkedAt)), row.slug);
    assert.equal(matchesVisit({ ...row.facts, guestParticipation: undefined }, row.facts.guestScope), false);
    assert.equal(hasVisitOption({ ...row.facts, contactUrl: undefined }), false);
  }
  assert.equal((await search({ guest: '1' })).total, withGuests.length);
  for (const guest of Object.keys(VISIT_LABELS)) {
    const result = await search({ guest });
    assert.equal(result.total, withGuests.filter(row => row.facts.guestScope === guest).length, guest);
    assert.ok(result.clubs.every(item => item.guestInformation && item.guestScope === guest));
  }
  assert.ok((await search({ guest: 'toString' })).error);
});

test('dated invitations and limits stay visible without qualifying as first visit recommendations or local ad inventory', async () => {
  const expired = rows.find(row => row.slug === 'motorcycle-charity-associates-inc-huntington-beach-ca')!;
  assert.equal(expired.facts.guestScope, 'past');
  assert.equal(rideMatch({ ...expired, slug: 'other', facts: { activities: ['road-social'] } },
    [{ ...expired, facts: { ...expired.facts, activities: ['road-social'] } }]), undefined);
  for (const city of ['huntington-beach', 'petaluma']) {
    const $ = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state: 'ca', city }) })));
    assert.equal($('[data-local-ads]').attr('data-local-ads'), 'off');
  }
  const past = load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ guest: 'past' }) })));
  assert.match(past('nav[aria-label="Search pages"] a').attr('href')!, /guest=past.*page=2/);
  assert.match(past('article').first().text(), /Past event/);
});

test('road guest rules cannot become an invitation to members-only dual-sport rides', async () => {
  const options = { guest: 'road', q: 'BSA Owners Club', state: 'ca' };
  assert.equal((await search(options)).total, 1);
  assert.equal((await search({ ...options, activity: 'adventure-dual-sport' })).total, 0);
  const publicMeeting = await search({ guest: 'meeting', q: 'Big Bear Trail Riders' });
  assert.equal(publicMeeting.total, 1);
  assert.equal((await search({ guest: 'road', q: 'Big Bear Trail Riders' })).total, 0);
});
