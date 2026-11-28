import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clubRoute, getAllClubs, getClubBySlug, getIndexableClubs } from '@/lib/data';

test('every club URL with a destination is prerendered and other slugs 404', async () => {
  const page = await import('@/app/clubs/[slug]/page');
  const params = await page.generateStaticParams();
  const slugs = new Set(params.map((entry: { slug: string }) => entry.slug));
  const expected = getAllClubs().filter((club) => {
    const resolved = getClubBySlug(club.slug);
    return resolved !== undefined && clubRoute(resolved).kind !== 'not-found';
  });
  assert.equal(slugs.size, expected.length);
  for (const club of getIndexableClubs()) assert.ok(slugs.has(club.slug), club.slug);
  assert.ok(slugs.size < getAllClubs().length, 'non-club rows must not get a page');
  assert.equal(page.dynamicParams, false);
  assert.equal('revalidate' in page, false);
});
