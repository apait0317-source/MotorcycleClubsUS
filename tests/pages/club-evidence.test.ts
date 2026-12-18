import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import ClubPage, { generateMetadata } from '@/app/clubs/[slug]/page';
import { getAllClubs, isIndexableClub } from '@/lib/data';
import type { ClubEnrichment } from '@/lib/types';

const club = getAllClubs().find(isIndexableClub)!;
const editorial: ClubEnrichment = {
  placeId: club.place_id, expectedName: club.name, listingStatus: 'confirmed-club',
  // The approved summary keeps the profile publishable; a profile page exists only for those.
  changes: { description: club.description }, verifiedAt: '2026-10-28', reviewNote: 'PRIVATE REVIEW NOTE',
  evidence: [
    { url: 'https://example.org/?a=1&b=%22%3E%3Cscript%3E', checkedAt: '2026-10-27', fields: ['description'], factNotes: ['PRIVATE FACT NOTE'] },
    { url: 'https://example.org/?a=1&b=%22%3E%3Cscript%3E', checkedAt: '2026-10-28', fields: ['website'], factNotes: [] },
  ],
};

// A redirect thrown during render carries its destination and status in the digest.
function redirectsTo(href: string) {
  return (error: unknown) => {
    const digest = (error as { digest?: string }).digest ?? '';
    return digest.includes(`;${href};`) && digest.includes('308');
  };
}

async function renderProfile(review?: ClubEnrichment) {
  const original = club.editorial;
  try {
    club.editorial = review;
    const params = Promise.resolve({ slug: club.slug });
    return { html: renderToStaticMarkup(await ClubPage({ params })), metadata: await generateMetadata({ params }) };
  } finally {
    club.editorial = original;
  }
}

test('reviewed profile renders the actual checked date and unique external sources', async () => {
  const { html } = await renderProfile(editorial);
  const $ = load(html);
  const block = $('section[aria-label="Information checked"]');
  assert.equal(block.length, 1);
  assert.equal(block.find('time').attr('datetime'), editorial.verifiedAt);
  assert.match(block.text(), /October 28, 2026/);
  assert.equal(block.find('a').length, 1);
  assert.equal(block.find('a').attr('href'), editorial.evidence[0].url);
  assert.equal(block.find('a').attr('target'), '_blank');
  assert.equal(block.find('a').attr('rel'), 'noopener noreferrer nofollow external');
});

test('evidence is escaped and internal notes and inferred status badges are absent', async () => {
  const { html } = await renderProfile(editorial);
  const $ = load(html);
  const block = $('section[aria-label="Information checked"]');
  assert.equal(block.find('a').text(), editorial.evidence[0].url);
  assert.match(html, /example\.org\/\?a=1&amp;b=/);
  assert.doesNotMatch(html, /PRIVATE REVIEW NOTE|PRIVATE FACT NOTE/);
  assert.doesNotMatch(block.text(), /club-confirmed|confirmed-club|active|endorsed/i);
  assert.equal(block.find('script').length, 0);
});

test('a profile without an approved, attributed summary redirects to its state entry', async () => {
  const entry = `/search?state=${club.State}&basic=1#${club.slug}`;
  await assert.rejects(() => renderProfile(), redirectsTo(entry));
  // Identity review alone, or a summary without attributed evidence, is not enough for a page.
  await assert.rejects(() => renderProfile({ ...editorial, changes: {} }), redirectsTo(entry));
  await assert.rejects(() => renderProfile({ ...editorial, evidence: [{ ...editorial.evidence[0], fields: ['listingStatus'] }] }), redirectsTo(entry));
});

test('reviewed exclusion remains noindex without advertising or a confirmation badge', async () => {
  const { html, metadata } = await renderProfile({ ...editorial, listingStatus: 'excluded' });
  assert.deepEqual(metadata.robots, { index: false, follow: true });
  assert.doesNotMatch(html, /adsbygoogle|club-confirmed|confirmed-club/);
});

test('a removed unrelated website is not offered again through the source links', async () => {
  const review: ClubEnrichment = {
    ...editorial,
    changes: { description: club.description, website: '' },
    evidence: [
      { url: 'https://example.org/official-newsletter', checkedAt: '2026-10-28', fields: ['listingStatus', 'description'], factNotes: ['Official club identity'] },
      { url: 'https://unrelated.example/', checkedAt: '2026-10-28', fields: ['website'], factNotes: ['Former club domain now serves an unrelated business'] },
    ],
  };
  const { html } = await renderProfile(review);
  const $ = load(html);
  const sources = $('section[aria-label="Information checked"]');
  assert.equal(sources.find('a').length, 1);
  assert.equal(sources.find('a').attr('href'), review.evidence[0].url);
  assert.doesNotMatch(sources.text(), /unrelated\.example/);
  assert.match(sources.text(), /listing classification, description, website/);
});

// Evidence alone must not label unchanged legacy fields as reviewed.
for (const { name, changes, expected } of [
  { name: 'description only', changes: { description: club.description }, expected: 'Reviewed: organization identity, listing classification, description' },
  { name: 'description and website', changes: { description: club.description, website: 'https://example.org/' }, expected: 'Reviewed: organization identity, listing classification, description, website' },
  { name: 'description and phone', changes: { description: club.description, phone: '555-0100' }, expected: 'Reviewed: organization identity, listing classification, description, phone' },
  { name: 'all approved fields', changes: { description: club.description, website: 'https://example.org/', phone: '555-0100' }, expected: 'Reviewed: organization identity, listing classification, description, website, phone' },
]) {
  test(`checked scope reflects approved changes: ${name}`, async () => {
    const { html } = await renderProfile({ ...editorial, changes });
    const $ = load(html);
    const block = $('section[aria-label="Information checked"]');
    const scope = block.find('p').eq(1).text();
    assert.equal(block.find('p').eq(2).text(), 'Sources');
    assert.equal(scope, expected);
    assert.doesNotMatch(scope, /address|hours|expectedName|listingStatus|verifiedAt|PRIVATE/i);
    if (!Object.hasOwn(changes, 'phone')) assert.doesNotMatch(scope, /phone/i);
    if (!Object.hasOwn(changes, 'website')) assert.doesNotMatch(scope, /website/i);
    if (!Object.hasOwn(changes, 'description')) assert.doesNotMatch(scope, /description/i);
  });
}

test('the newest visitor check advances the page date without redating earlier profile details', async () => {
  const { reviewedFieldsCheckedAt } = await import('@/lib/enrichment');
  const { toPublicComparisonRow } = await import('@/lib/market-projection');
  const item = getAllClubs().filter(isIndexableClub).find(entry =>
    Object.values(toPublicComparisonRow(entry)?.sources ?? {}).flat()
      .some(source => source.checkedAt > reviewedFieldsCheckedAt(entry.editorial!)))!;
  const coreDate = reviewedFieldsCheckedAt(item.editorial!);
  const latest = Object.values(toPublicComparisonRow(item)!.sources).flat().map(s => s.checkedAt).sort().at(-1);
  const html = renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: item.slug }) }));
  const dates = load(html)('section[aria-label="Information checked"] p:first-child time');
  assert.equal(dates.first().attr('datetime'), latest);
  assert.equal(dates.last().attr('datetime'), coreDate);
  assert.doesNotMatch(html, /latest profile review|Google reviews?|out of 5 stars/i);
});
