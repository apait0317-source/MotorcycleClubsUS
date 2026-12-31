import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import SearchPage from '@/app/search/page';
import { metadata } from '@/app/search/layout';
import ClubPage, { generateMetadata as clubMetadata } from '@/app/clubs/[slug]/page';
import StatePage from '@/app/state/[code]/page';
import CityPage, { generateMetadata } from '@/app/city/[state]/[city]/page';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { getClubBySlug, getListableClubsByState } from '@/lib/data';
import { getMarketClubs } from '@/lib/markets';
import { sharedProfileDomains, visitorAudit } from '@/lib/visitor-audit';
import { getGuide } from '@/lib/guides';
import { SITE_URL } from '@/lib/utils';

const search = async (params: Record<string, string | string[]>) =>
  load(renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(params) })));

test('server results support a state alone, normalized queries, paging and recovery', async () => {
  const or = await search({ state: 'OR' });
  assert.equal(or('select[name=state] option[selected]').attr('value'), 'or');
  assert.match(or('article').first().text(), /Source-reviewed summary/);
  const city = await search({ state: 'or', q: [' Portland ', 'ignored'] });
  assert.equal(city('a[href^="/clubs/"]').length, 2);
  assert.match(city('article').first().text(), /Portland/);
  assert.doesNotMatch(city.html(), /reviewNote|factNotes|adsbygoogle/);
  const empty = await search({ state: 'or', q: 'no-match & #x' });
  assert.equal(empty('article').length, 0);
  assert.equal(empty('a[href^="/search?"]').attr('href'), '/search?q=no-match+%26+%23x');
  assert.equal((await search({ state: 'xx', q: 'club' }))('article').length, 0);
  const ca = await search({ state: 'ca' });
  assert.equal(ca('article').length, 24);
  assert.match(ca('nav[aria-label="Search pages"] a').attr('href')!, /state=ca&page=2/);
});

test('noindex can be read and matches sitemap exclusion without losing Portland', async () => {
  assert.deepEqual(metadata.robots, { index: false, follow: true });
  assert.doesNotMatch(JSON.stringify(robots().rules), /search/);
  const urls = new Set(sitemap().map(entry => entry.url));
  assert.ok(![...urls].some(url => url.includes('/search')));
  for (const [state, city, index] of [['or', 'portland', true], ['or', 'clackamas', false], ['ak', 'big-lake', false]] as const) {
    const params = Promise.resolve({ state, city });
    const meta = await generateMetadata({ params });
    const path = `/city/${state}/${city}`;
    assert.equal(meta.alternates?.canonical, index ? path : undefined);
    assert.equal(urls.has(SITE_URL + path), index);
    assert.deepEqual(meta.robots, index ? undefined : { index: false, follow: true });
    if (!index) await assert.rejects(() => CityPage({ params }), (error: unknown) =>
      (error as { digest: string }).digest.includes(`;/state/${state};308`));
  }
});

test('Oregon first visits link directly to sourced profiles, calendar and joining routes', async () => {
  const hub = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'or' }) })));
  const clubs = getListableClubsByState('or');
  const visits = hub('section').filter((_, section) => hub(section).find('h2').first().text() === 'Choose a first visit');
  assert.equal(visits.find('article').length, 6);
  for (const club of clubs.filter(c => c.discovery?.contactUrl)) {
    const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug: club.slug }) })));
    const facts = $('[data-visitor-details]');
    assert.equal(facts.length, 1);
    assert.equal(visits.find(`a[href="/clubs/${club.slug}"]`).length, 1);
    for (const url of [club.discovery!.calendarUrl, club.discovery!.contactUrl].filter(Boolean)) {
      assert.ok(facts.find(`a[href="${url}"]`).length);
      assert.ok(visits.find(`a[href="${url}"]`).length);
    }
    assert.ok(facts.text().includes(club.discovery!.guestParticipation!));
    assert.ok($('p').text().includes(club.discovery!.ridingArea!));
    if (club.name === 'Lobos MC') {
      assert.match($.text(), /Clackamas/);
      assert.doesNotMatch($.html(), /15242|15260|maps\/place\/Lobos/);
    }
    if (club.name === 'Motorcycle Riders Association') assert.doesNotMatch($.html(), /890-0212/);
  }
  assert.ok(getGuide('can-i-ride-as-a-guest')?.sections.some(section => section.references?.length));
});

test('review queue flags stale evidence independently of overall review date', () => {
  const club = structuredClone(getClubBySlug('rose-city-motorcycle-club-portland-or')!);
  const source = club.editorial!.evidence.find(entry => entry.fields.includes('discovery.calendarUrl'))!;
  source.checkedAt = '2026-01-01';
  const [report] = visitorAudit([club], new Date('2026-12-12'));
  assert.equal(report.hasVisitorInformation, true);
  assert.ok(report.due.some(item => item.field === 'calendarUrl' && item.url === source.url));
  assert.doesNotMatch(JSON.stringify(report), /reviewNote|factNotes/);
});

test('activity and guest filters require published facts, preserve paging and do not imply invitations', async () => {
  const trail = await search({ state: 'wa', guest: '1', activity: 'trail-offroad' });
  assert.match(trail('article').text(), /Tacoma Trail Cruisers/);
  assert.doesNotMatch(trail('article').text(), /Vintage Motorcycle Enthusiasts|Basic entry/);
  assert.match(trail('form').text(), /past events.*Confirm a new invitation/);
  const broad = trail('a').filter((_, link) => trail(link).text() === 'Search all states').attr('href')!;
  assert.match(broad, /activity=trail-offroad&guest=1/);
  assert.doesNotMatch(broad, /state=/);
  const nationwide = await search({ guest: '1' });
  assert.equal(nationwide('article').length, 24);
  assert.match(nationwide('nav[aria-label="Search pages"] a').attr('href')!, /guest=1.*page=2/);
  const invalid = await search({ activity: 'unknown', q: 'club' });
  assert.equal(invalid('article').length, 0);
  assert.match(invalid.text(), /Choose a riding activity/);
});

test('Washington distinguishes the meeting city from event sites and retains previous slugs', async () => {
  for (const [slug, city] of [
    ['tacoma-trail-cruisers-tacoma-wa', 'Tacoma'],
    ['vintage-motorcycle-enthusiasts-vashon-wa', 'Seattle'],
    ['washington-motorcycle-road-racing-association-seattle-wa', 'Kent'],
    ['seattle-hog-seattle-wa', 'Tacoma'],
  ]) {
    const club = getClubBySlug(slug)!;
    assert.equal(club.City, city);
    assert.doesNotMatch(club.link, /google\.com\/maps/);
    const $ = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
    assert.ok($('[data-visitor-details] a').toArray().some(a => $(a).attr('href') === club.discovery!.contactUrl));
    assert.ok($('[data-visitor-details]').text().includes(club.discovery!.guestParticipation!));
    if (city === 'Kent') continue; // Single-profile cities redirect to the state.
    const hub = load(renderToStaticMarkup(await CityPage({ params: Promise.resolve({ state: 'wa', city: city.toLowerCase() }) })));
    assert.ok(hub(`a[href="/clubs/${slug}"]`).length);
  }
});

test('sparse cities lead to a state with a direct chapter directory link when a roster exists', async () => {
  const ak = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ak' }) })));
  assert.equal(ak('#chapters a[href$="#cvma-chapter-43-3-big-lake-ak"]').length, 1);
});

test('shared hosts flag possible duplicates without changing either profile', () => {
  const original = getClubBySlug('meriden-motorcycle-club-inc-norwalk-ct')!;
  const sibling = { ...original, slug: 'separate-chapter', website: 'http://meridenmotorcycle.org/chapter' };
  assert.deepEqual(sharedProfileDomains([original, sibling]), [
    { host: 'meridenmotorcycle.org', slugs: [original.slug, sibling.slug] },
  ]);
  assert.equal(sibling.website, 'http://meridenmotorcycle.org/chapter');
});

test('a single club cannot sustain a city comparison under two names', async () => {
  const results = await search({ q: 'Meriden Motorcycle Club', state: 'ct' });
  assert.equal(results('article').length, 1);
  assert.equal(getClubBySlug('meriden-motorcycle-club-madison-ct')?.slug, 'meriden-motorcycle-club-inc-norwalk-ct');
  assert.ok(!sitemap().some(entry => entry.url.endsWith('/city/ct/middletown')));
  await assert.rejects(() => CityPage({ params: Promise.resolve({ state: 'ct', city: 'middletown' }) }),
    (error: unknown) => (error as { digest: string }).digest.includes(';/state/ct;308'));
  for (const code of ['ct', 'id']) {
    const hub = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code }) })));
    assert.equal(hub('section').filter((_, el) => hub(el).find('h2').first().text() === 'Choose a first visit').find('article').length, 2);
  }
});

test('search uses approved riding areas even when a postal address is elsewhere', async () => {
  const match = await search({ state: 'ca', q: 'San Bernardino National Forest', guest: '1' });
  assert.equal(match('a[href="/clubs/big-bear-trail-riders-inc-south-el-monte-ca"]').length, 1);
  assert.equal((await search({ state: 'ga', q: 'San Bernardino National Forest' }))('article').length, 0);
  assert.equal((await search({ q: 'Big Bear' }))('a[href="/clubs/big-bear-trail-riders-inc-south-el-monte-ca"]').length, 1);
});

test('directions use the corrected town and a closed trip cannot be a contact action', () => {
  for (const [slug, city] of [
    ['waco-eagles-mx-copperas-cove-tx', 'Riesel'],
    ['flying-dutchmen-cycle-club-brooklyn-park-mn', 'New Ulm'],
    ['south-shore-motorcycle-club-new-rochelle-ny', 'Amityville'],
  ]) {
    const club = getClubBySlug(slug)!;
    assert.equal(club.City, city);
    assert.doesNotMatch(club.link, /google\.com\/maps/);
  }
  const club = getListableClubsByState('co').find(club => club.name.includes('Pikes Peak IMRG'))!;
  assert.equal(club.discovery?.contactUrl, 'https://www.ppimrg.com/');
  assert.match(club.discovery?.contactGuidance ?? '', /Facebook group/);
  assert.doesNotMatch(club.discovery?.contactUrl ?? '', /event-details/);
});

test('unreachable sites stay in the audit trail and out of links and organization markup', async () => {
  const slug = 'one-blood-mc-jacksonville-fl';
  assert.ok(getClubBySlug(slug)!.editorial?.evidence.length);
  const html = renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) }));
  assert.match(html, /withheld the website link/);
  assert.doesNotMatch(html, /Sports club/);
  assert.doesNotMatch(html, /onebloodmc35\.com/);
});

test('restored Port Stockton source supports bike eligibility without merging the two Stockton clubs', async () => {
  const slug = 'port-stockton-motorcycle-club-stockton-ca';
  const page = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
  assert.ok(page('section[data-visitor-details] a[href="https://www.portstocktonmc.com/"]').length);
  assert.match(page('body').text(), /welcomes all kinds of bikes/);
  assert.doesNotMatch(page('body').text(), /withheld the website link/);
  // The related San Jose Dons card has its own verified time. It cannot become a Stockton rule.
  assert.doesNotMatch(page('[data-visitor-details]').text(), /7:30 p.m./);
  assert.match(page('body').text(), /1924 Stockton club is a separate organization/);
});

test('a published restriction is visible alongside the guest filter contact', async () => {
  const slug = 'blue-knights-staten-island-ny';
  const searchResult = await search({ q: 'Blue Knights', state: 'ny', guest: '1' });
  assert.equal(searchResult(`a[href="/clubs/${slug}"]`).length, 1);
  const page = load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));
  assert.match(page('[data-visitor-details]').text(), /closed to the general public/);
  assert.equal(page('[data-visitor-details] a').first().attr('href'), 'https://bkny7.com/contact-us');
});

// Exercise the fallback even when the live directory has no outstanding gaps.
async function withoutVisitorEvidence(slug: string, missing: 'participation' | 'contact') {
  const review = getClubBySlug(slug)!.editorial!;
  const evidence = review.evidence;
  const fields = missing === 'contact' ? ['discovery.contactUrl']
    : ['discovery.guestParticipation', 'discovery.membershipEligibility', 'discovery.bikeRequirements'];
  try {
    review.evidence = evidence.filter(source => !source.fields.some(field => fields.includes(field)));
    const $ = await profile(slug);
    assert.equal($('[data-visitor-details], ins.adsbygoogle, script[src*="/pagead/js/adsbygoogle.js"]').length, 0);
    return $;
  } finally {
    review.evidence = evidence;
  }
}

const profile = async (slug: string) => load(renderToStaticMarkup(await ClubPage({ params: Promise.resolve({ slug }) })));

test('show the whole guest rule in filtered results and keep general contact advice separate', async () => {
  const guest = await search({ state: 'ma', guest: '1', q: 'Springfield' });
  assert.match(guest('article').text(), /NETA day pass.*everyone entering the property had to sign a waiver/);
  assert.doesNotMatch(guest('article').html()!, /line-clamp|reviewNote|factNotes/);
  const club = await profile('iron-order-mc-asheville-asheville-nc');
  assert.match(club.text(), /introductions on the road/);
  assert.match(club('[data-visitor-details]').text(), /cruiser over 650 cc/);
  assert.ok(club('a[href="https://ironordermc.net/about-us-iron-order-mc/faqs/"]').length);
  const adviceOnly = await withoutVisitorEvidence('old-school-dirt-riders-inc-nokomis-fl', 'participation');
  assert.match(adviceOnly.text(), /Use the AMA charter contact/);
  assert.equal(adviceOnly('[data-visitor-details]').length, 0);
  const filtered = await search({ state: 'nc', q: 'Iron Order', guest: '1' });
  assert.equal(filtered('article').length, 0);
  const historical = await profile('lucky-thumb-motorcycle-club-inc-snover-mi');
  assert.match(historical.text(), /Deford/);
  assert.doesNotMatch(historical.text(), /Club calendar/);
});

test('riding-area search explains an out-of-state result and preserves the organizer filter', async () => {
  const selector = 'a[href="/clubs/upper-cumberland-trail-riders-franklin-oh"] article';
  const result = await search({ q: 'Crawford', activity: 'adventure-dual-sport' });
  assert.match(result(selector).text(), /Crawford, Tennessee.*Franklin, Ohio/);
  const local = await search({ q: 'Crawford', state: 'tn' });
  assert.equal(local(selector).length, 0);
  assert.match(local.text(), /based across a state line/);
});

test('the on-file site can be withheld while an independently verified AMA contact stays available', async () => {
  const $ = await profile('south-jersey-enduro-riders-inc-southampton-nj');
  assert.doesNotMatch($.html(), /sjer\.org/);
  const contact = $('a').filter((_, link) => $(link).text().includes('Club contact via AMA'));
  assert.match(contact.attr('href')!, /^https:\/\/services\.americanmotorcyclist\.com\/CharterAndEventSearch\/Charter\/Details\//);
  assert.match($.text(), /Guest access is unconfirmed/);
  assert.match($('[data-visitor-details]').text(), /March 2026 Curly Fern Enduro/);
  assert.equal((await search({ q: 'South Jersey Enduro Riders', guest: '1' }))('article').length, 0);
});

test('Cessna shows both issues and keeps the uncertain Wednesday schedule out of guest results', async () => {
  const $ = await profile('cessna-motorcycle-club-derby-ks');
  for (const month of ['11', '12']) {
    assert.ok($('a[href$="2026-' + month + '-motorcycle-club.pdf"]').length > 0);
  }
  assert.match($.text(), /January 1, 2027 Frostbite Ride.*11 a.m.*February 6, 2027 Groundhog Ride.*10 a.m./);
  assert.match($.text(), /regular Wednesday rides had stopped.*possible return in April/);
  assert.equal((await search({ state: 'ks', guest: '1', q: 'Cessna' }))('article').length, 0);
});

test('Maryland distinguishes an old event from a visit option and North Dakota offers two options', async () => {
  for (const [code, expected] of [['md', /pit pass.*one-day MAMA membership/], ['nd', /health insurance.*bike application/]] as const) {
    const $ = load(renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code }) })));
    const title = code === 'md' ? 'What to check before visiting' : 'Choose a first visit';
    const visits = $('section').filter((_, el) => $(el).find('h2').first().text() === title);
    assert.equal(visits.find('article').length, 2);
    assert.match(visits.text(), expected);
    assert.ok(visits.find('article time').length >= 2);
  }
});

test('a broken remote photo cannot collapse the Modesto result or leak into its preview', async () => {
  const slug = 'soldiers-of-the-cross-motorcycle-ministry-modesto-ca';
  const results = await search({ state: 'ca', q: 'Modesto', guest: '1' });
  const card = results('a[href="/clubs/' + slug + '"] article');
  assert.equal(card.length, 1);
  assert.equal(card.find('img, .h-48').length, 0);
  assert.equal(results('article img, article .h-48').length, 0, 'held galleries leave no empty frames');
  const metadata = await clubMetadata({ params: Promise.resolve({ slug }) });
  assert.equal(metadata.openGraph?.images, undefined);
  const $ = await profile(slug);
  assert.doesNotMatch($.html(), /lh3\.ggpht\.com/);
});

test('the stray Bay Area import stays outside comparisons while Modesto has its own evidence', async () => {
  const slug = 'soldiers-of-the-cross-motorcycle-ministry-modesto-ca';
  const club = getClubBySlug(slug)!;
  assert.equal(getClubBySlug('unlike-a-motorcycle-club-san-francisco-ca')?.slug, slug);
  assert.ok(!getMarketClubs('sf-bay-area').some(item => item.slug === slug));
  const $ = await profile(slug);
  assert.match($('[data-visitor-details]').text(), /Thursday Bible study.*motorcycle endorsement/);
  assert.equal($('[data-visitor-details] a').first().attr('href'), 'https://sotc.faith/become-a-member');
  const results = await search({ q: 'Modesto', state: 'ca', guest: '1' });
  assert.ok(results('a[href="/clubs/' + slug + '"]').length);
  assert.equal(visitorAudit([club], new Date())[0].held, false);
});

test('partner details help with an event but cannot qualify a club for guest search', async () => {
  for (const [slug, label] of [
    ['asgard-mc-gulfport-ms', 'Contact the event venue'],
    ['association-motorcycle-club-jonesboro-ar', 'Event partner contacts (PDF)'],
  ] as const) {
    const club = getClubBySlug(slug)!;
    const $ = await profile(slug);
    const button = $('a').filter((_, el) => $(el).text().includes(label));
    assert.equal(button.attr('href'), club.discovery?.eventContactUrl);
    assert.notEqual(button.attr('href'), club.discovery?.contactUrl);
    assert.equal($('a[href^="tel:"], a[href*="google.com/maps"]').length, 0);
    // If the direct evidence goes away, the partner link must not take its place.
    const partnerOnly = structuredClone(club);
    partnerOnly.editorial!.evidence = partnerOnly.editorial!.evidence.filter(source =>
      !source.fields.includes('discovery.contactUrl'));
    const [audit] = visitorAudit([partnerOnly], new Date());
    assert.equal(audit.nextCheck, 'verify-club-beyond-event');
    assert.equal(audit.hasVisitorInformation, false);
    assert.equal(audit.guestSearchEligible, false);
  }
});

test('unconfirmed profiles have working recovery paths with real guest results or a guide', async () => {
  for (const slug of ['gideons-motorcycle-club-miami-fl', 'old-school-dirt-riders-inc-nokomis-fl', 'midwest-mc-indianapolis-in']) {
    const club = getClubBySlug(slug)!;
    const $ = await withoutVisitorEvidence(slug, slug.startsWith('old-school') ? 'participation' : 'contact');
    const more = $('a[href^="/search?state="][href$="guest=1"]');
    if (more.length) {
      const query = Object.fromEntries(new URL(more.attr('href')!, SITE_URL).searchParams);
      assert.equal(query.state, club.State);
      assert.ok((await search(query))('article').length > 0);
    } else {
      assert.ok($('a[href="/guides/can-i-ride-as-a-guest"]').length);
    }
    assert.ok($('a[href^="/contact?"]').toArray().some(a => $(a).attr('href')?.includes(slug)));
  }
});

test('historical flyers retain the entry terms, date caveat and sign-in warning', async () => {
  for (const [slug, expected] of [
    ['port-city-wheelers-motorcycle-club-wilmington-nc', /January 2026.*21 and up.*\$20/],
    ['viper-unit-motorcycle-club-albany-ga', /\$20 Saturday.*leaves out the year/],
    ['riders-for-life-motorcycle-awareness-center-cincinnati-oh', /March 28, 2026.*safety briefing/],
  ] as const) {
    const $ = await profile(slug);
    const facts = $('[data-visitor-details]');
    assert.match(facts.text(), expected);
    assert.match(facts.find('a').first().text(), /sign-in may be required/);
    assert.equal(facts.find('a[href^="tel:"], a[href^="mailto:"]').length, 0);
    assert.equal(facts.find('a').filter((_, a) => /Club calendar/.test($(a).text())).length, 0);
    assert.ok(facts.find('time[datetime="2026-12-13"]').length);
  }
});

test('eight visitor follow-ups show dated terms and the scope of each inquiry route', async () => {
  for (const [slug, label, expected] of [
    ['asgard-mc-gulfport-ms', /Asgard information line/, /Kiln to Bay St. Louis.*\$10 per motorcycle.*\$50 for the weekend/],
    ['association-motorcycle-club-jonesboro-ar', /Joint Toy Run inquiry line/, /42nd Toy Run.*unwrapped toy or \$10.*21\+.*concert/],
    ['bull-city-riders-durhamnc-durham-nc', /Anniversary discussion/, /Comments are public.*July 17–18, 2026.*\$25 at the door/],
    ['motorcycle-charity-associates-inc-huntington-beach-ca', /charity email/, /beneficiary.*October 2010.*invitation has expired/],
    ['one-blood-mc-jacksonville-fl', /Club on Facebook/, /OneBloodMC Jax.*any bike.*November 27, 2026.*prospective members needed a Harley-Davidson/],
    ['scorpions-mc-oakland-county-south-lyon-mi', /Club event discussion/, /Comments are public.*September 2025 pig roast.*November 2026.*raffle tickets/],
    ['stnmc-anchorage-ak', /Club event discussion/, /personal recovery information.*August 15, 2026/],
    ['tru-ryderz-motorcycle-club-columbus-ga', /Columbus event contact/, /POC.*hotel.*2021 blessing.*September 2026 anniversary/],
  ] as const) {
    const club = getClubBySlug(slug)!;
    const [audit] = visitorAudit([club], new Date());
    assert.equal(audit.nextCheck, 'monitor', slug);
    assert.ok(audit.guestSearchEligible && audit.hasVisitorInformation, slug);
    const $ = await profile(slug);
    const facts = $('[data-visitor-details]');
    const button = facts.find('a').first();
    assert.match(button.text(), label, slug);
    assert.equal(button.attr('href'), club.discovery!.contactUrl, slug);
    assert.match(facts.text(), /Contact page checked 2026-12-19/, slug);
    assert.match($.text(), expected, slug);
    const latest = audit.sources.filter(source => source.checkedAt === '2026-12-19');
    assert.ok(latest.some(source => source.field === 'contactUrl' && source.url === button.attr('href')), slug);
    for (const source of latest) assert.ok(facts.find('a').toArray().some(a => $(a).attr('href') === source.url), source.url);
    assert.doesNotMatch($.html(), /reviewNote|factNotes|onebloodmc35\.com|eccuma\.com|href="tel:/);
    const results = await search({ state: club.State, q: club.name, guest: '1' });
    const card = results('a[href="/clubs/' + slug + '"] article');
    assert.ok(card.text().includes(club.discovery!.guestParticipation!), slug);
  }
});

test('visitor follow-ups distinguish applications, public discussions and dated event terms', async () => {
  for (const [slug, label, expected, guest] of [
    ['american-gold-wing-association-winter-haven-fl', /via AMA/, /June 2024.*\$55 for nonmembers.*required to join the rides/, true],
    ['american-voyager-association-pembroke-pnes-fl', /application or renewal/, /board page.*motorcycle of any make/, false],
    ['central-florida-motorcycle-riders-headquarters-orlando-fl', /free Rider account/, /RSVP for public events.*require confirmation/, true],
    ['gideons-motorcycle-club-miami-fl', /on mobile/, /narrow the browser window.*Margate/, false],
    ['grand-kankakee-trail-riders-la-porte-in', /via AMA/, /April 18, 2026.*AMA releases.*optional that Saturday/, true],
    ['marine-riders-michiana-elkhart-in', /email on Facebook/, /October 10, 2026.*\$5 more for a passenger/, true],
    ['midwest-mc-indianapolis-in', /Rally signup discussion/, /Comments are public.*January 1, 2026.*dart run.*timed run/, true],
    ['old-school-dirt-riders-inc-nokomis-fl', /via AMA/, /single-weekend membership.*April 2026.*\$80 on race day/, true],
    ['sarasota-area-dirt-riders-association-arcadia-fl', /via AMA/, /October 2025.*Peewee.*parent had to sign/, true],
    ['suncoast-brotherhood-tampa-fl', /mail app/, /December 2025.*gift card.*18 for membership/, true],
    ['treasure-coast-trail-riders-inc-fort-pierce-fl', /via AMA/, /2026 Showdown.*weekend gate access.*race wristbands/, true],
  ] as const) {
    const club = getClubBySlug(slug)!;
    const [audit] = visitorAudit([club], new Date());
    assert.equal(audit.nextCheck, 'monitor', slug);
    assert.equal(audit.guestSearchEligible, guest, slug);
    const $ = await profile(slug);
    const facts = $('[data-visitor-details]');
    const button = facts.find('a').first();
    assert.match(button.text(), label, slug);
    assert.match(facts.text(), expected, slug);
    assert.ok(audit.sources.some(s => s.field === 'contactUrl' && s.url === button.attr('href')), slug);
    const added = audit.sources.filter(s => s.checkedAt === '2026-12-21');
    assert.ok(added.length, slug);
    for (const source of added) assert.ok($('a').toArray().some(a => $(a).attr('href') === source.url), source.url);
    assert.doesNotMatch($.html(), /marineridersmichiana\.org|midwestmc\.com|gktrailriders\.com|factNotes|reviewNote/);
    const results = await search({ state: club.State, q: club.name, guest: '1' });
    const card = results('a[href="/clubs/' + slug + '"] article');
    assert.equal(card.length, Number(guest), slug);
    if (guest) assert.ok(card.text().includes(club.discovery!.guestParticipation!), slug);
  }
});

test('service profiles distinguish volunteer registration, mailing locations and event entry', async () => {
  const indiana = 'baca-indiana-indianapolis-in';
  const texas = 'patriot-guard-riders-texas-north-dallas-tx';
  const $ = await profile(indiana);
  assert.equal(getClubBySlug(indiana)?.City, 'Ferdinand');
  assert.match($.text(), /Ferdinand is the state mailing city.*Boonville/);
  assert.match($('[data-visitor-details]').text(), /second Saturday.*18 or older.*background checks.*unanimous/);
  assert.equal($('[data-visitor-details] a').first().attr('href'), 'https://bacaworld.org/indiana/contact-indiana-state-president/');
  assert.equal($('a[href*="google.com/maps"], a[href^="tel:"]').length, 0);
  const tx = await profile(texas);
  assert.match(tx('[data-visitor-details]').text(), /family permission.*staging time.*red or maroon.*national Patriot Guard Riders first.*arrive by car/);
  assert.equal(tx('[data-visitor-details] a').first().attr('href'), 'https://northtxpgr.org/contact-us/');
  assert.match(tx('[data-visitor-details] a[href="https://northtxpgr.org/event/"]').text(), /Mission calendar/);
  assert.match(tx('a[href="https://northtxpgr.org/event/"]').text(), /northtxpgr.org/);
  assert.match(tx('a[href*="wfaa.com"]').text(), /wfaa.com/);
  for (const slug of [indiana, texas]) {
    const club = getClubBySlug(slug)!;
    const guest = await search({ q: club.name, state: club.State, guest: '1' });
    assert.match(guest('a[href="/clubs/' + slug + '"]').text(), /Volunteer organization/);
  }
});

test('an archived Alaska gallery is absent from the page, preview, schema, search and state cards', async () => {
  const slug = 'stnmc-anchorage-ak';
  const $ = await profile(slug);
  const metadata = await clubMetadata({ params: Promise.resolve({ slug }) });
  const results = await search({ state: 'ak', q: 'STNMC' });
  const state = renderToStaticMarkup(await StatePage({ params: Promise.resolve({ code: 'ak' }) }));
  assert.equal($('h1').text(), 'Second to None MC (STNMC)');
  const byName = await search({ state: 'ak', q: 'Second to None' });
  assert.ok(byName('a[href="/clubs/' + slug + '"]').length);
  assert.ok(results('a[href="/clubs/' + slug + '"]').length);
  assert.equal(metadata.openGraph?.images, undefined);
  assert.doesNotMatch($.html() + results.html() + state, /stnmc_wB1q0xVw|streetviewpixels|ggpht\.com|permissionRef|archive\/club-images/);
});
