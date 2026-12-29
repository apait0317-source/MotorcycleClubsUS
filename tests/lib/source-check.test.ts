import test from 'node:test';
import assert from 'node:assert/strict';
import { compareSource, hashSourceHtml, observeSource } from '../../lib/source-check';
const baseline = { url: 'https://example.org/', reviewedAt: '2026-10-01', contentHash: 'a' };
test('compares observations without mutating approved inputs', () => {
  const before = JSON.stringify(baseline);
  for (const [observation, state] of [
    [{ status: 200, contentHash: 'a' }, 'unchanged'],
    [{ status: 200, contentHash: 'b' }, 'changed'],
    [{ status: 200, contentHash: 'a', finalUrl: 'https://example.org/new' }, 'redirected'],
    [{ status: null, error: 'timeout' }, 'unavailable'],
    [{ status: 403 }, 'unavailable'], [{ status: 404 }, 'unavailable'],
  ] as const) assert.equal(compareSource(baseline, { url: baseline.url, checkedAt: '2026-11-01', ...observation }).state, state);
  assert.equal(JSON.stringify(baseline), before);
});
test('normalization ignores scripts and navigation and prefers main', () => {
  assert.equal(hashSourceHtml('<body>outside<main>Hello <b>world</b></main><nav>one</nav></body>'), hashSourceHtml('<main>Hello world<script>new</script></main><nav>two</nav>'));
});
test('observation captures access errors without hashes', async () => {
  const observed = await observeSource(baseline.url, { fetcher: async () => new Response('forbidden', { status: 403 }) });
  assert.equal(observed.status, 403); assert.equal(observed.contentHash, undefined);
});
test('streamed body enforces limit and body deadline', async () => {
  const large = await observeSource(baseline.url, { maxBytes: 2, fetcher: async () => new Response('large') });
  assert.match(large.error!, /limit/); assert.equal(large.contentHash, undefined);
  const stalled = await observeSource(baseline.url, { timeoutMs: 10, fetcher: async () => new Response(new ReadableStream({ start() {} })) });
  assert.match(stalled.error!, /timeout/);
});

test('empty text and access challenges never produce a hash', () => {
  assert.throws(() => hashSourceHtml('<main><script>code</script></main>'), /No normalized/);
  assert.throws(() => hashSourceHtml('<main>Just a moment... Verify you are human</main>'), /challenge/);
});

test('first failed capture is unavailable and separately flags missing baseline', async () => {
  const { sourceReportEntry } = await import('../../lib/source-check');
  const observation = await observeSource(baseline.url, { fetcher: async () => new Response('missing', { status: 404 }) });
  const entry = sourceReportEntry(undefined, observation);
  assert.equal(entry.state, 'unavailable');
  assert.equal(entry.baselineMissing, true);
  assert.equal(entry.status, 404);
  assert.equal(entry.proposedBaseline, undefined);
  assert.equal(sourceReportEntry(undefined, { url: baseline.url, checkedAt: '2026-11-01', status: 200, contentHash: 'hash' }).state, 'needs-baseline');
});
test('monitoring includes sorted unique alias and enrichment sources without mutating approvals', async () => {
  const api = await import('@/lib/source-check');
  assert.equal(typeof api.collectReviewedSourceUrls, 'function');
  const { makeReviewedClub } = await import('../fixtures/market-clubs');
  const review = makeReviewedClub().editorial!;
  const aliases = [{ aliasSlug: 'old', canonicalSlug: 'new', sources: [{ url: 'https://example.org/alias', checkedAt: '2026-01-01' }], reviewNote: 'Private' }];
  const before = structuredClone([review, aliases]);
  assert.deepEqual(api.collectReviewedSourceUrls([review], aliases), ['https://example.org/about', 'https://example.org/alias']);
  assert.deepEqual([review, aliases], before);
});

test('monitoring also checks distinct website, contact and calendar destinations', async () => {
  const { collectReviewedSourceUrls } = await import('@/lib/source-check');
  const { makeReviewedClub } = await import('../fixtures/market-clubs');
  const review = structuredClone(makeReviewedClub().editorial!);
  review.changes.website = 'https://example.org/';
  review.changes.discovery = { contactUrl: 'https://example.org/join', calendarUrl: 'https://example.org/calendar', eventContactUrl: 'https://example.org/event' };
  assert.deepEqual(collectReviewedSourceUrls([review], []), [
    'https://example.org/', 'https://example.org/about', 'https://example.org/calendar', 'https://example.org/event', 'https://example.org/join',
  ]);
});

test('source workers preserve order and never overlap www and bare host requests', async () => {
  const { observeByHost } = await import('@/lib/source-check');
  const urls = ['https://example.org/', 'http://www.example.org/help', 'https://example.net/'];
  const active = new Set<string>();
  let peak = 0;
  const result = await observeByHost(urls, async url => {
    const host = new URL(url).hostname.replace(/^www\./, '');
    assert.ok(!active.has(host));
    active.add(host);
    peak = Math.max(peak, active.size);
    await Promise.resolve();
    active.delete(host);
    return { url, checkedAt: '2026-11-01', status: 200 };
  });
  assert.equal(peak, 2);
  assert.deepEqual(result.map(item => item.url), urls);
});

test('review covers guide-level sources, inline citations, chapter pages and directory links once', async () => {
  const { collectPublicationSources } = await import('@/lib/source-check');
  const { reviewedOrg } = await import('../fixtures/verified-chapters');
  const org = reviewedOrg();
  org.chapters[0].website = 'https://example.org/visit';
  const urls = collectPublicationSources([{
    slug: 'test', title: 'Test', shortTitle: 'Test', description: 'Fixture', readingMinutes: 1,
    published: '2026-12-01', updated: '2026-12-02',
    sources: [{ title: 'Guide source', url: 'https://example.org/policy' }],
    sections: [{ references: [
      { title: 'Local', url: '/search?guest=road' },
      { title: 'Details', url: 'https://example.org/details' },
      { title: 'Duplicate', url: 'https://example.org/policy' },
    ] }],
  }], [org], ['https://example.org/directory', 'javascript:alert(1)', 'https://pass@example.org', undefined]);
  for (const path of ['policy', 'visit', 'chapters', 'directory', 'details']) {
    assert.equal(urls.filter(url => url === 'https://example.org/' + path).length, 1);
  }
  assert.ok(urls.every(url => /^https?:/.test(url) && !url.includes('@')));
});
