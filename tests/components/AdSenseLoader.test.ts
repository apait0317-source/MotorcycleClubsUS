import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AdSenseLoader from '@/components/AdSenseLoader';

beforeEach(() => {
  delete process.env.NEXT_PUBLIC_ADSENSE_ID;
});

test('renders nothing when no publisher id is set', () => {
  assert.equal(renderToStaticMarkup(createElement(AdSenseLoader)), '');
});

test('renders the async AdSense loader with the publisher id', () => {
  process.env.NEXT_PUBLIC_ADSENSE_ID = 'ca-pub-777';
  const html = renderToStaticMarkup(createElement(AdSenseLoader));
  assert.match(html, /^<script /);
  assert.match(html, /async=""/);
  assert.match(html, /src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-777"/);
  assert.match(html, /crossorigin="anonymous"/);
});

test('React cannot hoist a publisher script ahead of denied defaults on a document load', async () => {
  process.env.NEXT_PUBLIC_ADSENSE_ID = 'offline-test';
  const { default: ConsentHead } = await import('@/app/ConsentHead');
  assert.equal(ConsentHead().props.dangerouslySetInnerHTML, ConsentHead().props.dangerouslySetInnerHTML);
  const html = renderToStaticMarkup(createElement('html', null,
    createElement(ConsentHead),
    createElement('body', null, createElement(AdSenseLoader))));
  assert.ok(html.indexOf('ad_storage') >= 0);
  assert.ok(html.indexOf('googlesyndication') > html.indexOf('ad_storage'));
});
