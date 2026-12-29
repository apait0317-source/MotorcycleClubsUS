import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import StatesPage from '@/app/states/page';
import SearchPage from '@/app/search/page';
import CityPage from '@/app/city/[state]/[city]/page';
import sitemap from '@/app/sitemap';
import { getAllStates, getListableClubsByState } from '@/lib/data';
import { coverageByState } from '@/lib/state-coverage';

test('the map renders one tile per state or territory and counts only reviewed profiles', async () => {
  const $ = load(renderToStaticMarkup(await StatesPage()));
  const cells = $('#map [data-region]');
  assert.equal(cells.length, getAllStates().length);
  assert.equal(new Set(cells.map((_, el) => $(el).attr('style')).get()).size, cells.length);
  for (const { code, name } of getAllStates()) {
    const cell = cells.filter('[data-region="' + code + '"]');
    const list = getListableClubsByState(code);
    assert.equal(cell.length, 1, code);
    assert.ok(cell.attr('aria-label')?.includes(name), name);
    assert.equal(cell.find('span:last-child').text(), String(list.length));
    assert.equal(cell.attr('href'), list.length > 1 ? '/state/' + code :
      list.length ? '#coverage-' + code : undefined);
  }
});

test('every filtered state count agrees with reviewed search results', async () => {
  for (const { code, counts } of coverageByState()) {
    for (const [key, count] of Object.entries(counts)) {
      if (key === 'all') continue;
      const params = Object.fromEntries(new URLSearchParams(key));
      const result = await SearchPage({ searchParams: Promise.resolve({ state: code, ...params }) });
      assert.equal(result.props.total, count, code + ' ' + key);
    }
  }
});

test('corrected locations determine local comparisons, redirects and sitemap entries together', async () => {
  const urls = sitemap().map(entry => new URL(entry.url).pathname);
  await assert.rejects(CityPage({ params: Promise.resolve({ state: 'ct', city: 'hartford' }) }),
    (e: { digest: string }) => e.digest.includes('/state/ct;308;'));
  assert.ok(!urls.includes('/city/ct/hartford'));
  for (const [state, city] of [['ca', 'oakland'], ['de', 'newark']]) {
    assert.ok(urls.includes('/city/' + state + '/' + city));
    const $ = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state, city }) })));
    assert.ok($('tbody tr').length >= 2);
    assert.match($('tbody').text(), /2026-12-29/);
  }
});
