import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canOfferLink, withheldUrls } from '@/lib/link-review';

test('link holds cover browser-normalized destinations and fragments', () => {
  for (const url of withheldUrls) {
    assert.equal(canOfferLink(url), false, url);
    assert.equal(canOfferLink(new URL(url).href + '#section'), false, url);
  }
  assert.equal(canOfferLink('http://www.combatvetmaryland.org'), false);
  assert.equal(canOfferLink('https://WWW.VAGOSMC.COM./about-us/charters'), false);
  assert.equal(canOfferLink('https://marineridersmichiana.org/contact.html'), false);
  assert.equal(canOfferLink('https://example.org/vagosmc.com'), true);
  assert.equal(canOfferLink('https://www.combatvet.us/chapters'), true);
});
