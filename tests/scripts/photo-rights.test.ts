import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { photoManifest, type PhotoPermission } from '@/lib/club-photo-rights';
import { checkClubPhotos } from '@/scripts/check-club-photos';
import { photoInventory, profilePhotoReport } from '@/scripts/photo-inventory';

const content = 'test image bytes';
const permission: PhotoPermission = {
  slug: 'fixture', placeId: 'fixture-id', filename: 'fixture.webp',
  sha256: createHash('sha256').update(content).digest('hex'),
  sourceUrl: 'https://example.org/fixture', permissionRef: 'test-only',
  checkedAt: '2025-01-02', perpetualCommercialWebAndSocialWithoutCredit: true,
};

test('a photo needs a safe filename, traceable permission, scope and real review date', () => {
  for (const invalid of [{ checkedAt: '2099-12-31' }, { checkedAt: '2025-02-29' },
    { permissionRef: ' ' }, { sha256: 'fake' }, { filename: '../fixture.webp' },
    { sourceUrl: 'https://lh3.ggpht.com/photo' }, { sourceUrl: 'https://streetviewpixels-pa.googleapis.com/local' },
    { sourceUrl: 'https://user:pass@example.org/' }, { perpetualCommercialWebAndSocialWithoutCredit: false }]) {
    assert.throws(() => photoManifest([{ ...permission, ...invalid } as PhotoPermission]));
  }
  assert.throws(() => photoManifest([permission, { ...permission, filename: 'FIXTURE.webp' }]));
});

test('public directory and approved bytes must agree for a single exact club', t => {
  const root = mkdtempSync(join(tmpdir(), 'photo-clearance-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'public', 'images', 'clubs');
  mkdirSync(join(root, 'data'));
  mkdirSync(dir, { recursive: true });
  const data = (name: string, rows: unknown[]) => writeFileSync(join(root, 'data', name + '.json'), JSON.stringify(rows));
  const club = { place_id: permission.placeId, slug: permission.slug };
  data('clubs', [club]);
  data('images', []);
  assert.equal(checkClubPhotos(root).size, 0);
  const file = join(dir, permission.filename);
  writeFileSync(file, content);
  assert.throws(() => checkClubPhotos(root), /without a permission/);
  data('images', [permission]);
  assert.deepEqual(checkClubPhotos(root).get(club.place_id), [permission.filename]);
  data('clubs', [club, { ...club, slug: 'other' }]);
  assert.throws(() => checkClubPhotos(root), /Ambiguous club/);
  data('clubs', [{ ...club, slug: 'different' }]);
  assert.throws(() => checkClubPhotos(root), /Ambiguous club/);
  data('clubs', [club]);
  writeFileSync(file, 'different bytes');
  assert.throws(() => checkClubPhotos(root), /Changed club photo/);
  rmSync(file);
  assert.throws(() => checkClubPhotos(root), /Missing club photo/);
});

test('all 99 reviewed rows preserve a reproducible archive trail independent of the live manifest', () => {
  const rows = photoInventory();
  const snapshot = readFileSync('docs/reports/2026-12-18-photo-decisions.tsv', 'utf8');
  const ids = new Set(snapshot.trimEnd().split('\n').slice(1).map(r => r.split('\t')[1]));
  const cohort = rows.filter(r => ids.has(r.placeId)).map(r => ({ ...r, profile: true, published: [] }));
  assert.equal(cohort.length, 99);
  assert.equal(cohort.filter(r => r.legacyDecision === 'reference only').length, 45);
  assert.equal(cohort.flatMap(r => r.files).length, 156);
  assert.equal(profilePhotoReport(cohort), snapshot);
});
