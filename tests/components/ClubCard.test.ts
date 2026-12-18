import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ClubCard from '@/components/ClubCard';
import type { Club } from '@/lib/types';

function club(overrides: Partial<Club> = {}): Club {
  return {
    place_id: 'x', name: 'Iron Riders MC', description: '', reviews: 0, rating: 0, website: '', phone: '',
    featured_image: '', main_category: 'Motorcycle club', categories: '', closed_on: '', address: '', link: '',
    query: '', 'query-02': '', City: 'austin', State: 'tx', stateName: 'Texas', citySlug: 'austin', slug: 'iron-riders-mc-austin-tx',
    ...overrides,
  };
}

test('cards omit imported ratings and empty review placeholders', () => {
  const html = renderToStaticMarkup(createElement(ClubCard, { club: club({ rating: 4.5, reviews: 12 }) }));
  assert.equal(html, renderToStaticMarkup(createElement(ClubCard, { club: club() })));
  assert.doesNotMatch(html, /reviews?|Rating:|4\.5/i);
  assert.doesNotMatch(html, /0\.0/);
  assert.doesNotMatch(html, /out of 5 stars/);
});

test('basic search cards lead to their state entry rather than promoting a thin profile', () => {
  const html = renderToStaticMarkup(createElement(ClubCard, { club: club() }));
  assert.ok(html.includes('href="/search?state=tx&amp;basic=1#iron-riders-mc-austin-tx"'));
  assert.doesNotMatch(html, /href="\/clubs\//);
});

test('a card without a photo shows its category as text and no empty image box', () => {
  const html = renderToStaticMarkup(createElement(ClubCard, { club: club() }));
  assert.match(html, /Motorcycle club/);
  assert.doesNotMatch(html, /<svg[^>]*w-16/);
  assert.doesNotMatch(html, /h-48/);
});
