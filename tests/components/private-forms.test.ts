import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import Contact from '@/app/contact/page';
import Submit from '@/app/submit/page';

for (const [path, Page] of [['contact', Contact], ['submit', Submit]] as const) {
  test(path + ' renders a private form that cannot submit as a URL while scripts load', () => {
    const $ = load(renderToStaticMarkup(createElement(Page)));
    const form = $('form');
    assert.equal(form.length, 1);
    assert.equal(form.attr('method')?.toLowerCase(), 'post');
    assert.equal(form.attr('action'), '/api/contact');
    assert.equal(form.find('fieldset[disabled] input[name="email"]').length, 1);
    assert.equal(form.find('fieldset[disabled] button[type="submit"]').length, 1);
    assert.match(form.text(), /JavaScript/);
    assert.equal($('#public-report a[href^="https://github.com/"]').length, 1);
    assert.match($.text(), /personal contact details/i);
    assert.doesNotMatch($.text(), /quick review|add the club to our directory soon/i);
  });
}
