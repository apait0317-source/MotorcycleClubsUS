import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getStateName, joinNames, lowerFirst } from '@/lib/utils';

test('every state code in states.json has a written-out name', async () => {
  const states = (await import('@/data/states.json')).default as { code: string; name: string }[];
  for (const s of states) assert.equal(getStateName(s.code), s.name, s.code);
});

test('joinNames reads naturally for one, two, and many items', () => {
  assert.equal(joinNames([]), '');
  assert.equal(joinNames(['Bangor']), 'Bangor');
  assert.equal(joinNames(['Bangor', 'Portland']), 'Bangor and Portland');
  assert.equal(joinNames(['Bangor', 'Gray', 'Portland']), 'Bangor, Gray, and Portland');
});

test('lowerFirst lowercases an initial capital but keeps acronyms and later capitals', () => {
  assert.equal(lowerFirst('Traditional MCs and riding clubs'), 'traditional MCs and riding clubs');
  assert.equal(lowerFirst("Women's clubs"), "women's clubs");
  assert.equal(lowerFirst('MC clubs'), 'MC clubs');
  assert.equal(lowerFirst(''), '');
});
