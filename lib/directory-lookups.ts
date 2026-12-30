import connecticutResources from '@/data/connecticut-resources.json';
import basicReview from '@/data/basic-review.json';
import { basicLookup, cityKey, matchesName } from './public-clubs';
import floridaReviews from '@/data/florida-lookup.json';
import floridaResources from '@/data/florida-resources.json';
import californiaReviews from '@/data/california-lookup.json';
import groups from '@/data/chapter-lookups.json';
import californiaResources from '@/data/california-resources.json';
import registry from '@/data/verified-chapters.json';
import { CHAPTER_ORGS, chapterOrgForId } from './chapter-orgs';
import { canOfferLink } from './link-review';
import type { Club } from './types';

export const resourceGroups = [
  { state: 'ca', resources: californiaResources },
  { state: 'ct', resources: connecticutResources },
  { state: 'fl', resources: floridaResources },
];

const normalize = (value: string) => value.toLowerCase().replace(/[.’']/g, '').trim();
const organizationName = (name: string) => normalize(name).replace(/ (?:mc|motorcycle club)$/, '');
const rosterTerm = (query: string) => organizationName(normalize(query)
  .replace(/ (?:chapter(?:s| locations?)?|chapters locations?|locations?)$/, ''));
const organizationNames = new Set([...CHAPTER_ORGS, ...registry.organizations]
  .flatMap(org => [organizationName(org.name), organizationName(org.short)]));

export function isOrganizationQuery(query: string) {
  return organizationNames.has(rosterTerm(query));
}

// Only pair an organization with a city its own reviewed roster supports.
// A state reference, a nearby chapter, or a legacy import is insufficient.
type ChapterPlace = { slug: string; city: string; state: string };
const chapterPlaces = new Map<string, ChapterPlace[]>();
for (const org of registry.organizations) {
  const short = organizationName(org.short);
  const aliases = new Set([short, normalize(org.name), normalize(org.short)]);
  if (org.name.endsWith(' Motorcycle Club')) aliases.add(short + ' mc');
  for (const { state, city } of org.chapters) {
    const place = normalize(city);
    for (const name of aliases) {
      for (const key of [name + ' ' + place, place + ' ' + name]) {
        const rows = chapterPlaces.get(key) ?? [];
        rows.push({ slug: org.slug, city, state });
        chapterPlaces.set(key, rows);
      }
    }
  }
}

export function chapterPlacesFor(query: string) {
  const key = normalize(query).replace(/ (?:chapters? )?(?:in|near) /, ' ').replace(/ chapters?$/, '');
  return chapterPlaces.get(key) ?? [];
}

// An imported name can lead to coverage at a broader level. The imported
// city never establishes a new chapter, meeting place or profile.
export function directoryLookups(clubs: Club[]) {
  const bySlug = new Map(clubs.map(club => [club.slug, club]));
  const destinations = new Map<string, string>();
  const lookups: { state: string; label: string; href: string; names: string[]; exactNames: string[] }[] = [];

  function add(slugs: string[], state: string, label: string, href: string, prefix = '', historical = false) {
    const names = [label];
    const exactNames: string[] = [];
    for (const slug of slugs) {
      const club = bySlug.get(slug);
      const contact = club?.editorial?.changes.discovery?.contactUrl;
      const archived = historical && contact && !canOfferLink(contact);
      if (!club || club.State !== state || !club.name.startsWith(prefix)
        || destinations.has(slug) || (club.editorial?.changes.description && !archived) || club.editorial?.listingStatus === 'excluded') {
        throw new Error('Invalid or already reviewed directory lookup ' + slug);
      }
      destinations.set(slug, href);
      // Old CSV city labels can recover an exact request for that old entry.
      // Only the sourced registry below may establish a current city match.
      if (club.place_id.startsWith('csv_')) exactNames.push(normalize(club.name));
      else names.push(club.name);
    }
    lookups.push({ state, label, href, names, exactNames });
  }
  for (const group of groups) {
    const org = registry.organizations.find(item => item.slug === group.org);
    if (!org || !(org.chapters.some(item => item.state === group.state)
      || org.stateCoverage?.some(item => item.state === group.state))) {
      throw new Error('Missing chapter coverage for ' + group.org);
    }
    add(group.slugs, group.state, org.name, `/chapters/${org.slug}#state-${group.state}`, org.short);
  }
  for (const { state, resources } of resourceGroups) {
    for (const resource of resources) {
      add(resource.slugs, state, resource.name, `/state/${state}#resource-${resource.id}`, '',
        'historical' in resource && resource.historical === true);
    }
  }

  // A duplicate of a chapter goes directly to its hub. Profile aliases
  // require an indexed target and would create an extra redirect here.
  for (const [state, original, target, prefix] of [
    ['ca', 'combat-veterans-motorcycle-association-33-2-manteca-ca', 'cvma-chapter-33-2-stockton-ca', 'Combat Veterans Motorcycle Association 33-2'],
    ['fl', 'cvmar-20-1-palm-bay-fl', 'cvma-chapter-20-1-rockledge-fl', 'CVMA(r) 20-1'],
  ]) {
    const duplicate = bySlug.get(original);
    const chapter = bySlug.get(target);
    if (!duplicate || !chapter || chapter.State !== state || chapterOrgForId(chapter.place_id)?.slug !== 'cvma'
      || !chapter.editorial?.changes.description || !chapter.website
      || new URL(duplicate.website).hostname !== new URL(chapter.website).hostname) {
      throw new Error('Check the identity of ' + target);
    }
    add([original], state, chapter.name, `/chapters/cvma#${target}`, prefix);
  }

  // A historic CSV label is not a current chapter source. Send old links
  // to the coverage we can substantiate. Keep the specific Florida and
  // California correction questions where an editor has already supplied one.
  const csvRosters = new Map([
    ['Bandidos MC', 'bandidos-mc'], ['Pagans MC', 'pagans-mc'],
    ['Hells Angels MC', 'hells-angels-mc'], ['Outlaws MC', 'outlaws-mc'],
    ['Vagos MC', 'vagos-mc'], ['Mongols MC', 'mongols-mc'],
  ]);
  for (const club of clubs) {
    if (!club.place_id.startsWith('csv_') || destinations.has(club.slug) || basicReviews.has(club.slug)
      || club.editorial?.changes.description || club.editorial?.listingStatus === 'excluded') continue;
    const slug = csvRosters.get(club.name.split(' - ')[0]);
    const org = slug && registry.organizations.find(item => item.slug === slug);
    if (!org) continue;
    const here = org.chapters.some(entry => entry.state === club.State)
      || org.stateCoverage?.some(entry => entry.state === club.State);
    const label = org.name + (here ? ' · ' + club.State.toUpperCase() : '');
    add([club.slug], club.State, label, '/chapters/' + org.slug + (here ? '#state-' + club.State : ''));
  }
  add(['combat-veteran-motercycle-association-mn-48-3-chapter-blaine-mn'], 'mn',
    'CVMA Chapter 48-3 · St. Cloud', '/chapters/cvma#cvma-48-3');
  add(['combat-veterans-motorcycle-association-cvma-21-21-montgomery-al'], 'al',
    'CVMA Alabama directory · imported number 21-21 unconfirmed', '/chapters/cvma#state-al');

  const duplicateNames = new Map<string, string[]>();
  for (const { slug, target } of basicReview.duplicates) {
    const from = bySlug.get(slug);
    const to = bySlug.get(target);
    if (!from || !to || from.editorial?.changes.description || destinations.has(slug)
      || basicReview.duplicates.some(item => item.slug === target) || held.has(target)
      || to.editorial?.listingStatus === 'excluded' || destinations.has(target)) {
      throw new Error('Invalid lookup consolidation ' + slug);
    }
    destinations.set(slug, to.editorial?.changes.description ? '/clubs/' + target : basicLookup(to.State, target));
    duplicateNames.set(target, [...duplicateNames.get(target) ?? [], from.name]);
  }

  function search(query: string, state: string) {
    if (!query && !state) return [];
    let matches = lookups.filter(group => query && (!state || group.state === state)
      && (group.exactNames.includes(normalize(query)) || group.names.some(name => matchesName(name, query))))
      .map(({ label, href }) => ({ label, href }));
    // The reviewed chapter registry also includes organizations with no
    // legacy redirect. Link to their actual coverage without manufacturing
    // a local profile or turning a state mention into a city match.
    const term = rosterTerm(query);
    if (query && !term) return matches;
    const places = chapterPlacesFor(query);
    // These legacy directories also expose state anchors, although their
    // individual entries are not standalone profiles in the city registry.
    for (const org of CHAPTER_ORGS) {
      if (![org.short, org.name].some(name => organizationName(name) === term)) continue;
      const base = '/chapters/' + org.slug;
      if (state && !clubs.some(club => club.State === state && club.place_id.startsWith(org.idPrefix)
        && club.editorial?.listingStatus !== 'excluded' && !destinations.has(club.slug))) continue;
      matches = matches.filter(item => item.href.split('#')[0] !== base);
      matches.push({ label: org.name + (state ? ' · ' + state.toUpperCase() : ''),
        href: state ? base + '#state-' + state : base });
    }
    for (const org of registry.organizations) {
      const base = '/chapters/' + org.slug;
      const named = !query || [org.name, org.short].some(name =>
        organizationName(name) === term || (term.length >= 4 && normalize(name).includes(term)));
      // Prefer a national roster to a duplicate local import when the
      // rider asks for the organization as a whole.
      if (named && !state) matches = matches.filter(link => link.href.split('#')[0] !== base);
      const local = org.chapters.filter(chapter => !state || state === chapter.state);
      const coverage = local.length || org.stateCoverage?.some(entry => entry.state === state);
      if (state && !coverage) {
        if (named) matches = matches.filter(match => match.href !== base);
        continue;
      }
      // Preserve a complete name like "Atlanta Motorcycle Club". Treating
      // "Atlanta" alone as the query would associate unrelated chapters.
      const cities = places.filter(place => place.slug === org.slug && (!state || place.state === state));
      const codes = named ? [state] : [...new Set([
        ...cities.map(place => place.state),
        ...local.filter(chapter => cityKey(chapter.city) === cityKey(query)
          || normalize(chapter.name) === normalize(query)).map(chapter => chapter.state),
      ])];
      for (const code of codes) {
        const href = base + (code ? '#state-' + code : '');
        if (!matches.some(match => match.href === href)) {
          const city = cities.find(place => place.state === code)?.city;
          const location = (city ? city + ', ' : '') + code.toUpperCase();
          matches.push({ label: org.name + (code ? ' · ' + location : ''), href });
        }
      }
    }
    const distinct = new Map(matches.map(item => [item.href, item]));
    return [...distinct.values()].map(match => {
      const org = registry.organizations.find(item => match.href.split('#')[0] === '/chapters/' + item.slug);
      if (!org) return match;
      const detail = chapterCoverageLabel(org, match.href.split('#state-')[1]);
      return detail ? { ...match, label: match.label + ' · ' + detail } : match;
    });
  }
  return { destinations, search, duplicateNames };
}

export function chapterCoverageLabel(org: { chapters: { state: string }[]; sources: { url: string }[]; stateCoverage?: { state: string }[] }, state?: string) {
  if (!org.sources.some(source => canOfferLink(source.url))) return 'Historical listings · source unavailable';
  if (!org.chapters.length && !org.stateCoverage?.length) return 'Background only · no current roster';
  if (!org.chapters.length || (state && !org.chapters.some(chapter => chapter.state === state))) return 'State only · no city listed';
  return '';
}

export function chapterCoverageNote(org: string, state: string) {
  return groups.find(group => group.org === org && group.state === state)?.note;
}

function usableSource(source: { url: string; checkedAt: string }) {
  if (!URL.canParse(source.url) || !canOfferLink(source.url)) return false;
  const url = new URL(source.url);
  return url.protocol === 'https:' && !url.username && !url.password
    && Number.isFinite(Date.parse(source.checkedAt)) && Date.parse(source.checkedAt) <= Date.now();
}

export function regionalResources(state: string) {
  const resources = resourceGroups.find(group => group.state === state)?.resources ?? [];
  return resources.map(({ id, name, body, sources }) => ({
    id, name, body: sources.every(usableSource) ? body : 'Some sources need another check. Confirm details with the organizer.',
    sources: sources.filter(usableSource),
  }));
}

// Only specific, cited public instructions cross the client boundary.
// Neither contact fields from the import nor internal review notes are used.
const basicReviews = new Map([...californiaReviews, ...floridaReviews].map(review => [review.slug, review]));
const held = new Set(basicReview.withheld.map(row => row.slug));

// A scrape query can name a different town from the actual address.
// Never publish the private address, or turn it into a new meeting venue.
function conflictingCity(club: Club) {
  if (club.editorial?.changes.location || club.editorial?.changes.description || !club.address) return false;
  const match = club.address.match(/(?:^|, )([^,]+), ([A-Z]{2}) \d{5}(?:-\d{4})?, United States$/);
  if (!match) return false;
  const normalize = (s: string) => s.toLowerCase().replace(/\bst\./g, 'saint').replace(/\bft\./g, 'fort').replace(/[^a-z]/g, '');
  return match[2].toLowerCase() !== club.State || normalize(match[1]) !== normalize(club.City);
}

// This importer extracted names from sentences on regional result pages.
// Keep the raw records for corrections. An unreviewed string may name a
// different club or a different state, or just be a fragment of prose.
export function isUnconfirmedResult(club: Club) {
  if (held.has(club.slug) && !club.editorial?.changes.description) return true;
  return club.place_id.startsWith('rc_') && !club.editorial?.changes.description
    && !club.editorial?.changes.name && !basicReviews.has(club.slug);
}

export function lookupCity(club: Club) {
  if (conflictingCity(club)) return '';
  if (!club.editorial?.changes.location && !club.editorial?.changes.description &&
    ['tommy-chan-woodbridge-va', 'garden-spot-motorcycle-club-lancaster-pa', 'salt-lake-motorcycle-club-salt-lake-city-ut'].includes(club.slug)) return '';
  // The RidersInfo import derived a city from the club name. Only an
  // independently documented correction can establish a place here.
  if (club.place_id.startsWith('rc_') && !club.editorial?.changes.location && !club.editorial?.changes.description) return '';
  if (club.place_id.startsWith('ri_') && !club.editorial?.changes.location && !club.editorial?.changes.description) return '';
  return basicReviews.get(club.slug)?.withholdCity ? '' : club.City;
}

export function basicEntry(club: Club) {
  const { slug, name, stateName } = club;
  const review = basicReviews.get(slug);
  const sources = review?.sources?.filter(item => usableSource(item) && club.editorial?.evidence.some(
    source => source.url === item.url && source.checkedAt === item.checkedAt));
  return { slug, name, stateName, City: lookupCity(club),
    detail: review?.sources && sources?.length !== review.sources.length ? undefined : review?.detail, sources };
}
