import { test } from 'node:test';
import assert from 'node:assert/strict';
import sitemap from '@/app/sitemap';
import { getAllClubs, getIndexableStates } from '@/lib/data';

const SITE = 'https://www.usmotorcycleclubs.com';

test('sitemap lists exactly the indexable state pages', () => {
  const urls = new Set(sitemap().map((entry) => entry.url));
  for (const state of getIndexableStates()) assert.ok(urls.has(`${SITE}/state/${state.code}`), state.code);
  assert.equal(urls.has(`${SITE}/state/dc`), true);
  assert.equal(urls.has(`${SITE}/city/dc/washington`), false);
  assert.equal([...urls].filter(url => url.startsWith(SITE + '/state/')).length, getIndexableStates().length);
});

test('a state page with no listable club is noindex and an indexable one is not', async () => {
  const page = await import('@/app/state/[code]/page');
  const metadata = () => page.generateMetadata({ params: Promise.resolve({ code: 'dc' }) });
  const records = getAllClubs();
  const original = records.slice();
  assert.equal((await metadata()).robots, undefined);
  try {
    records.splice(0, records.length, ...original.filter(club => club.State !== 'dc'));
    assert.deepEqual((await metadata()).robots, { index: false, follow: true });
    assert.ok(!sitemap().some(row => row.url === SITE + '/state/dc'));
    const ca = await page.generateMetadata({ params: Promise.resolve({ code: 'ca' }) });
    assert.equal(ca.robots, undefined);
  } finally {
    records.splice(0, records.length, ...original);
  }
});

test('Washington shares the district directory without creating a duplicate city page', async () => {
  const city = await import('@/app/city/[state]/[city]/page');
  const params = Promise.resolve({ state: 'dc', city: 'washington' });
  assert.equal((await city.generateMetadata({ params })).alternates?.canonical, undefined);
  await assert.rejects(city.default({ params }), (err: { digest?: string }) =>
    Boolean(err.digest?.includes(';/state/dc;308')));
});

test('Maine has a state page route', async () => {
  const page = await import('@/app/state/[code]/page');
  const params = await page.generateStaticParams();
  assert.ok(params.some((p: { code: string }) => p.code === 'me'));
});
