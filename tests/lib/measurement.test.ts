import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext, runInContext } from 'node:vm';
import { googleAnalyticsInitialization, googleConsentDefaults } from '@/lib/consent';
import { emitClubInteraction } from '@/lib/analytics';
import { emitMonetizationInteraction } from '@/lib/monetization-analytics';
import { measurementId, stripParameters } from '@/lib/measurement';

test('empty and invalid GA destinations use Vercel, even with an AdSense queue', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const va: unknown[][] = [];
  const ga: unknown[][] = [];
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    va: (...args: unknown[]) => va.push(args), gtag: (...args: unknown[]) => ga.push(args),
  } });
  try {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = ' ';
    emitMonetizationInteraction({ name: 'affiliate_click', placement: 'guide_inline', category: 'Helmets' });
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'not-a-stream';
    emitClubInteraction({ name: 'club_filter_change', surface: 'comparison', resultCount: 2 });
    assert.equal(ga.length, 0);
    assert.deepEqual(JSON.parse(JSON.stringify(va)), [
      ['event', { name: 'affiliate_click', data: { placement: 'guide_inline', category: 'Helmets', merchant: 'amazon' } }],
      ['event', { name: 'club_filter_change', data: { surface: 'comparison', result_count: 2 } }],
    ]);
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = ' G-TEST123456 ';
    assert.equal(measurementId(), 'G-TEST123456');
    emitClubInteraction({ name: 'club_official_contact', surface: 'profile', clubId: 'test' });
    assert.equal(va.length, 2);
    assert.equal(ga.length, 1);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
    if (id === undefined) delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    else process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = id;
  }
});

test('late configuration preserves consent changes and omits query values', () => {
  const location = new URL('https://example.com/search?q=secret#private');
  const browser = { location, dataLayer: [] as unknown[][] };
  const context = createContext({ window: browser, document: { referrer: location.href } });
  runInContext(googleConsentDefaults(), context);
  for (const state of ['granted', 'denied']) {
    runInContext("window.gtag('consent','update',{analytics_storage:'" + state + "'})", context);
    runInContext(googleAnalyticsInitialization('G-TEST123456'), context);
  }
  const queue = browser.dataLayer.map(command => Array.from(command));
  assert.deepEqual(queue.map(item => item[0]), ['consent', 'consent', 'js', 'set', 'config', 'consent']);
  assert.doesNotMatch(JSON.stringify(queue), /secret|private/);
  assert.equal(stripParameters(location.href), 'https://example.com/search');
  assert.equal(stripParameters('/search#private'), '/search');
});
