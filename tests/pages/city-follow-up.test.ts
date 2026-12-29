import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import CityPage from '@/app/city/[state]/[city]/page';
import { getClubBySlug } from '@/lib/data';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { UNKNOWN_FACT } from '@/lib/market-discovery';

test('remaining city gaps include questions, never invented riding or joining terms', async () => {
  const paths = [
    'fl/orlando', 'in/indianapolis', 'ca/huntington-beach', 'ca/petaluma',
    'tx/dallas', 'az/phoenix', 'ca/cypress', 'ca/sacramento', 'ca/san-luis-obispo',
    'ca/anaheim', 'ca/modesto', 'co/colorado-springs', 'ca/stockton', 'nm/albuquerque',
  ];
  let gaps = 0;
  for (const path of paths) {
    const [state, city] = path.split('/');
    const $ = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state, city }) })));
    assert.ok($('tbody tr').length >= 2, path);
    assert.ok($('tbody').text().includes(path === 'nm/albuquerque' ? '2026-12-29' : '2026-12-18'), path);
    for (const cell of $('tbody td').toArray()) {
      const content = $(cell).text();
      if (content.includes(UNKNOWN_FACT)) {
        gaps++;
        assert.match(content, /Ask “.+\?”/, path);
      }
    }
  }
  assert.ok(gaps <= 9);
});

test('the new comparison facts retain source scope and separate event and club requirements', () => {
  const row = (slug: string) => toPublicComparisonRow(getClubBySlug(slug)!)!;
  const chapter = row('turquoise-trail-hog-albuquerque-nm');
  assert.match(chapter.facts.membershipEligibility!, /national H.O.G./);
  assert.deepEqual(chapter.sources.membershipEligibility, [
    { url: 'https://2015.hogscan.com/sign', checkedAt: '2026-12-29' },
  ]);
  assert.match(row('prairie-dogs-mc-anaheim-ca').facts.membershipEligibility!, /Race registration is separate from joining Prairie Dogs MC/);
  assert.equal(row('midwest-mc-indianapolis-in').facts.activities, undefined);
  assert.equal(row('patriot-guard-riders-texas-north-dallas-tx').facts.activities, undefined);
});
