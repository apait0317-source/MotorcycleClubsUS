import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyApprovedEnrichments, validateEnrichments } from '@/lib/enrichment';
import { getAllClubs, getIndexableClubs, clubContentScore, isMotorcycleClub, isListableClub, getSiteStats } from '@/lib/data';
import type { Club, ClubEnrichment } from '@/lib/types';
import rawClubs from '@/data/clubs.json';
import { canonicalClubRecords } from '@/lib/canonical-clubs';
const club = getIndexableClubs()[0];
const entry = (): ClubEnrichment => ({ placeId: club.place_id, expectedName: club.name, listingStatus: 'confirmed-club', changes: { phone: '123' }, evidence: [{ url: 'https://example.com', checkedAt: '2026-01-01', fields: ['phone', 'listingStatus'], factNotes: ['Published phone'] }], verifiedAt: '2026-01-02', reviewNote: 'Reviewed official source' });
const errors = (value: unknown) => validateEnrichments([club], value as ClubEnrichment[]);
test('empty approved overlay preserves raw canonical eligibility and scores', () => {
  const raw = canonicalClubRecords(rawClubs as Club[]);
  const result = applyApprovedEnrichments(raw, []);
  assert.deepEqual(result, raw);
  assert.deepEqual(result.map(c => [c.place_id, isListableClub(c), clubContentScore(c)]),
    raw.map(c => [c.place_id, isListableClub(c), clubContentScore(c)]));
  assert.equal(result.filter(isListableClub).length, raw.filter(isListableClub).length);
  assert.equal(result.filter(c => isListableClub(c) && clubContentScore(c) >= 5).length,
    raw.filter(c => isListableClub(c) && clubContentScore(c) >= 5).length);
});
test('requires exact identity, unique IDs and existing runtime records', () => {
  assert.deepEqual(errors([entry()]), []);
  for (const e of [{ ...entry(), expectedName: club.name.toLowerCase() }, { ...entry(), placeId: 'orphan' }]) assert.ok(errors([e]).length);
  assert.ok(errors([entry(), entry()]).length);
});
test('rejects invalid dates, future dates and evidence newer than verification', () => {
  for (const date of ['2026-02-30', '2099-01-01', 'yesterday', '2026-1-01']) assert.ok(errors([{ ...entry(), verifiedAt: date }]).length);
  const e = entry(); e.evidence[0].checkedAt = '2026-02-01'; assert.ok(errors([e]).length);
});
test('requires attributed evidence and three distinct factual notes for descriptions', () => {
  const e = entry(); e.changes.description = 'An original description.';
  assert.ok(errors([e]).length);
  e.evidence[0].fields.push('description'); e.evidence[0].factNotes = ['one', 'two', 'three']; assert.deepEqual(errors([e]), []);
  e.evidence[0].factNotes = ['one', 'one', 'one']; assert.ok(errors([e]).length);
});
test('rejects unsupported URLs and credentials', () => {
  for (const url of ['javascript:alert(1)', 'ftp://example.com', 'https://user:pass@example.com', 'bad']) {
    const e = entry(); e.evidence[0].url = url; assert.ok(errors([e]).length);
    const f = entry(); f.changes.website = url; f.evidence[0].fields.push('website'); assert.ok(errors([f]).length);
  }
});

test('an evidenced website removal clears only the approved contact field', () => {
  const e = entry();
  e.changes = { website: '' };
  e.evidence[0].fields.push('website');
  assert.deepEqual(errors([e]), []);
  const result = applyApprovedEnrichments([club], [e])[0];
  assert.equal(result.website, '');
  assert.equal(result.phone, club.phone);
  assert.equal(result.slug, club.slug);
  assert.equal(result.address, club.address);
});

test('contact removal still needs evidence and does not accept whitespace or blank prose', () => {
  const e = entry();
  e.changes = { website: '' };
  assert.ok(errors([e]).some(error => error.includes('missing attributed evidence for website')));
  e.evidence[0].fields.push('website', 'description');
  e.evidence[0].factNotes = ['one', 'two', 'three'];
  for (const changes of [{ website: ' ' }, { phone: '' }, { description: '' }]) {
    assert.ok(errors([{ ...e, changes }]).length);
  }
});
test('malformed JSON and forbidden overrides produce validation errors', () => {
  for (const value of [null, {}, [null], [3], [{ ...entry(), evidence: null }], [{ ...entry(), evidence: [null] }], [{ ...entry(), changes: null }], [{ ...entry(), changes: { slug: 'other' } }], [{ ...entry(), changes: { reviews: 100 } }], [{ ...entry(), slug: 'other' }], [{ ...entry(), evidence: [{ url: 1, checkedAt: null, fields: {}, factNotes: [3] }] }]]) {
    assert.ok(errors(value).length);
    assert.throws(() => applyApprovedEnrichments([club], value as ClubEnrichment[]), /Invalid approved enrichments/);
  }
});
test('pure application preserves unknown fields and deep isolates inputs', () => {
  const raw = { ...club, phone: 'new scraper phone', extra: { value: 'retained' } };
  const e = entry(); const before = structuredClone([raw, e]);
  const result = applyApprovedEnrichments([raw], [e]);
  assert.equal(result[0].phone, '123'); assert.equal(result[0].slug, raw.slug);
  assert.deepEqual((result[0] as typeof raw).extra, raw.extra);
  result[0].editorial!.evidence[0].factNotes.push('changed');
  (result[0] as typeof raw).extra.value = 'changed';
  assert.deepEqual([raw, e], before);
});
test('exclusion retains raw row while removing it from listing and statistics helpers', () => {
  const e = entry(); e.listingStatus = 'excluded'; assert.ok(errors([e]).length);
  e.changes = {}; const excluded = applyApprovedEnrichments([club], [e])[0];
  assert.equal(isMotorcycleClub(excluded), false); assert.equal(isListableClub(excluded), false);
  const all = getAllClubs(); const index = all.indexOf(club); const count = getSiteStats().clubCount;
  try { all[index] = excluded; assert.equal(getSiteStats().clubCount, count - 1); assert.ok(getAllClubs().includes(excluded)); }
  finally { all[index] = club; }
});
test('confirmed status cannot bypass category or chapter rules', () => {
  const enriched = applyApprovedEnrichments([club], [entry()])[0];
  assert.equal(isMotorcycleClub({ ...enriched, main_category: 'Bar' }), false);
  assert.equal(isListableClub({ ...enriched, place_id: 'cvma_test' }), false);
});
test('a venue category correction requires an exact, documented club review', () => {
  const slug = 'sheboygan-hog-chapter-sheboygan-wi';
  const raw = rawClubs.find(row => row.slug === slug)! as Club;
  const review = getIndexableClubs().find(row => row.slug === slug)!.editorial!;
  const [corrected] = applyApprovedEnrichments([raw], [review]);
  assert.equal(raw.main_category, 'Adventure sports center');
  assert.equal(isMotorcycleClub(raw), false);
  assert.equal(corrected.main_category, 'Motorcycle club');
  assert.equal(isListableClub(corrected), true);
  const missingCategory = review.evidence.map(e => ({ ...e, fields: e.fields.filter(f => f !== 'category') }));
  for (const invalid of [
    { ...review, evidence: missingCategory },
    { ...review, changes: { ...review.changes, category: 'Bar' } },
    { ...review, changes: { ...review.changes, description: undefined } },
    { ...review, expectedSlug: undefined },
  ]) assert.ok(validateEnrichments([raw], [invalid]).length);
});
test('nonempty JSON-shaped approved data crosses the validated integration boundary', () => {
  // Mutable object literals, like imported JSON, infer string rather than literal unions.
  const jsonEntries = [{
    placeId: club.place_id,
    expectedName: club.name,
    listingStatus: 'confirmed-club',
    changes: { phone: '456' },
    evidence: [{ url: 'https://example.com', checkedAt: '2026-01-01', fields: ['phone', 'listingStatus'], factNotes: ['Published phone'] }],
    verifiedAt: '2026-01-02',
    reviewNote: 'Reviewed official source',
  }];
  assert.deepEqual(validateEnrichments([club], jsonEntries), []);
  assert.equal(applyApprovedEnrichments([club], jsonEntries)[0].phone, '456');
  jsonEntries[0].listingStatus = 'pending';
  assert.throws(() => applyApprovedEnrichments([club], jsonEntries), /invalid listingStatus/);
});

test('monitoring and app share canonical slug cohort before approval validation', async () => {
  const { canonicalClubRecords } = await import('../../lib/canonical-clubs');
  const raw = [club, { ...club }, { ...club, place_id: 'discarded-id' }];
  const canonical = canonicalClubRecords(raw);
  assert.equal(canonical.length, 1);
  assert.deepEqual(validateEnrichments(canonical, [entry()]), []);
  assert.equal(applyApprovedEnrichments(canonical, [entry()]).length, 1);
  assert.ok(validateEnrichments(canonical, [{ ...entry(), placeId: 'discarded-id' }]).some(error => error.includes('orphan')));
  assert.ok(validateEnrichments(canonicalClubRecords([club, { ...club, slug: 'different-slug' }]), [entry()]).some(error => error.includes('ambiguous')));
  assert.equal(raw.length, 3);
});

test('exact namespace, slug and state selectors approve colliding IDs independently', () => {
  const first = { ...club, place_id: 'shared-id', name: 'First Chapter', slug: 'first-chapter-ca', State: 'ca' };
  const second = { ...club, place_id: 'shared-id', name: 'Second Chapter', slug: 'second-chapter-tx', State: 'tx' };
  const approval = (record: Club, phone: string) => ({ ...entry(),
    recordNamespace: 'clubs.json', placeId: record.place_id, expectedName: record.name,
    expectedSlug: record.slug, expectedState: record.State, changes: { phone },
  });
  const entries = [approval(first, '111'), approval(second, '222')];
  assert.deepEqual(validateEnrichments([first, second], entries), []);
  const result = applyApprovedEnrichments([first, second], entries);
  assert.deepEqual(result.map(record => [record.place_id, record.slug, record.phone]),
    [['shared-id', 'first-chapter-ca', '111'], ['shared-id', 'second-chapter-tx', '222']]);
  assert.equal(first.phone, club.phone);
  assert.equal(second.phone, club.phone);
  assert.ok(validateEnrichments([first, second], [{ ...entries[0],
    recordNamespace: undefined, expectedSlug: undefined, expectedState: undefined }]).length);
});

test('guarded targets reject partial selectors and every mismatched identity component', () => {
  const guarded = { ...entry(), recordNamespace: 'clubs.json', expectedSlug: club.slug, expectedState: club.State };
  assert.deepEqual(validateEnrichments([club], [guarded]), []);
  for (const invalid of [
    { ...guarded, recordNamespace: 'verified-chapters.json/example' },
    { ...guarded, expectedSlug: 'different-route' },
    { ...guarded, expectedState: 'xx' },
    { ...guarded, expectedName: 'Different Chapter' },
    { ...guarded, placeId: 'different-id' },
    ...['recordNamespace', 'expectedSlug', 'expectedState'].map(key => {
      const partial: Record<string, unknown> = { ...guarded }; delete partial[key]; return partial;
    }),
  ]) {
    assert.ok(validateEnrichments([club], [invalid]).length, JSON.stringify(invalid));
    assert.throws(() => applyApprovedEnrichments([club], [invalid]), /Invalid approved enrichments/);
  }
});

test('one target cannot receive duplicate legacy and guarded approvals', () => {
  const guarded = { ...entry(), recordNamespace: 'clubs.json', expectedSlug: club.slug, expectedState: club.State };
  assert.ok(validateEnrichments([club], [entry(), guarded]).length);
  assert.ok(validateEnrichments([club], [guarded, guarded]).length);
  assert.deepEqual(validateEnrichments([club], [entry()]), []);
});

test('a discarded raw row cannot approve the first row sharing its route', () => {
  const secondary = { ...club, place_id: 'second-raw-id' };
  const guarded = { ...entry(), placeId: secondary.place_id,
    recordNamespace: 'clubs.json', expectedSlug: club.slug, expectedState: club.State };
  assert.ok(validateEnrichments(canonicalClubRecords([club, secondary]), [guarded]).length);
});

test('a later riding-and-membership follow-up does not move the date shown for the reviewed fields', async () => {
  const { reviewedFieldsCheckedAt } = await import('../../lib/enrichment');
  const base = {
    placeId: 'x', expectedName: 'X', listingStatus: 'confirmed-club' as const, changes: {}, reviewNote: 'note',
    verifiedAt: '2026-11-02',
    evidence: [{ url: 'https://example.org/about', checkedAt: '2026-11-01', fields: ['description' as const, 'listingStatus' as const], factNotes: ['a'] }],
  };
  // Without a follow-up the editorial review date stands.
  assert.equal(reviewedFieldsCheckedAt(base), '2026-11-02');
  const followedUp = { ...base, verifiedAt: '2026-11-28', evidence: [...base.evidence,
    { url: 'https://example.org/join', checkedAt: '2026-11-28', fields: ['discovery.guestParticipation' as const, 'discovery.contactUrl' as const], factNotes: ['b'] }] };
  assert.equal(reviewedFieldsCheckedAt(followedUp), '2026-11-01');
  // A follow-up that also re-checks a reviewed field does move the date.
  const rechecked = { ...followedUp, evidence: [...followedUp.evidence,
    { url: 'https://example.org/', checkedAt: '2026-11-28', fields: ['website' as const, 'discovery.kind' as const], factNotes: ['c'] }] };
  assert.equal(reviewedFieldsCheckedAt(rechecked), '2026-11-28');
});
