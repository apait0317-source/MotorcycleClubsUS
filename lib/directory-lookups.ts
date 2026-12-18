import floridaReviews from '@/data/florida-lookup.json';
import floridaResources from '@/data/florida-resources.json';
import californiaReviews from '@/data/california-lookup.json';
import groups from '@/data/chapter-lookups.json';
import californiaResources from '@/data/california-resources.json';
import registry from '@/data/verified-chapters.json';
import { chapterOrgForId } from './chapter-orgs';
import { matchesName } from './public-clubs';
import { canOfferLink } from './link-review';
import type { Club } from './types';

export const resourceGroups = [
  { state: 'ca', resources: californiaResources },
  { state: 'fl', resources: floridaResources },
];

// An imported name can lead to coverage at a broader level. The imported
// city never establishes a new chapter, meeting place or profile.
export function directoryLookups(clubs: Club[]) {
  const bySlug = new Map(clubs.map(club => [club.slug, club]));
  const destinations = new Map<string, string>();
  const lookups: { state: string; label: string; href: string; names: string[] }[] = [];

  function add(slugs: string[], state: string, label: string, href: string, prefix = '') {
    const names = slugs.map(slug => {
      const club = bySlug.get(slug);
      if (!club || club.State !== state || !club.name.startsWith(prefix)
        || destinations.has(slug) || club.editorial?.changes.description || club.editorial?.listingStatus === 'excluded') {
        throw new Error('Invalid or already reviewed directory lookup ' + slug);
      }
      destinations.set(slug, href);
      return club.name;
    });
    lookups.push({ state, label, href, names: [...names, label] });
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
      add(resource.slugs, state, resource.name, `/state/${state}#resource-${resource.id}`);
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

  function search(query: string, state: string) {
    if (!query) return [];
    return lookups.filter(group => (!state || group.state === state)
      && group.names.some(name => matchesName(name, query)))
      .map(({ label, href }) => ({ label, href }));
  }
  return { destinations, search };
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
export function lookupCity(club: Club) {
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
