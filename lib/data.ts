import { cvmaListing, withCvmaRoster } from './cvma-roster';
import { canOfferLink } from './link-review';
import { directoryLookups, isUnconfirmedResult, lookupCity } from './directory-lookups';
import { basicLookup, cityKey, matchesName } from './public-clubs';
import { Club, State, City } from './types';
import clubsData from '@/data/clubs.json';
import approvedEnrichments from '@/data/club-enrichment.json';
import { applyApprovedEnrichments } from './enrichment';
import statesData from '@/data/states.json';
import citiesData from '@/data/cities.json';
import { CHAPTER_ORGS, chapterOrgForId } from './chapter-orgs';

import { canonicalClubRecords } from './canonical-clubs';
import { deriveDirectoryCities } from './club-geography';
import aliasData from '@/data/club-aliases.json';
import { validateClubAliases, resolveClubSlug, type ClubAlias } from './club-aliases';

export const clubs: Club[] = withCvmaRoster(applyApprovedEnrichments(canonicalClubRecords(clubsData as Club[]), approvedEnrichments));
const { destinations: lookupDestinations, search: searchDirectoryLookups, duplicateNames } = directoryLookups(clubs);
export { searchDirectoryLookups };
const aliasErrors = validateClubAliases(clubs, aliasData);
if (aliasErrors.length) throw new Error(`Invalid club aliases: ${aliasErrors.join('; ')}`);
export const clubAliases: ClubAlias[] = aliasData as ClubAlias[];
export const states: State[] = statesData as State[];
export const cities: City[] = deriveDirectoryCities(clubs.filter(club =>
  !club.place_id.startsWith('cvma_roster_') && !lookupDestinations.has(club.slug)
  && !clubAliases.some(alias => alias.aliasSlug === club.slug)), citiesData as City[]);

// Cities below this threshold redirect to their state and stay out of the sitemap.
export const MIN_CITY_CLUBS_FOR_INDEX = 2;

// Categories to EXCLUDE - these are NOT motorcycle clubs
const EXCLUDED_CATEGORIES = new Set([
  // Bars & Nightlife
  'Bar', 'Bar & grill', 'Nightclub', 'Dance club', 'Gay bar',
  'Lounge', 'Cocktail bar', 'Bar PMU', 'Sports bar', 'Dive bar',
  'Wine bar', 'Pub', 'Irish pub', 'Biker bar',

  // Food & Beverage
  'Restaurant', 'Café', 'Coffee shop', 'American restaurant',
  'Hamburger restaurant', 'Pizza restaurant', 'Fast food restaurant',

  // Schools & Training
  'Driving school', 'Motorcycle driving school', 'Training centre',
  'Motorcycle training school',

  // Fitness & Cycling (bicycles, not motorcycles)
  'Bicycle club', 'Fitness center', 'Gym', 'Cycling club',
  'Indoor cycling', 'Spinning',

  // Entertainment
  'Adult entertainment club', 'Amusement center', 'Entertainment center',
  'Event venue',

  // Racing venues (not clubs)
  'Racecourse', 'Off-road racing venue', 'Off roading area',
  'Race track', 'Motorsports venue', 'Car racing venue',

  // Retail & Services
  'Motorcycle dealer', 'Motorcycle shop', 'Motorcycle repair shop',
  'Harley-Davidson dealer', 'Motorcycle parts store',
  'Auto repair shop', 'Garage', 'Store', 'Clothing store',
  'Car dealer', 'Auto parts store', 'Corporate office',

  // Religious
  'Church', 'Place of worship', 'Religious organization',

  // Other non-club categories
  'Tour operator', 'Transportation service', 'Rental agency', 'Motorcycle rental agency',
  'Hotel', 'Motel', 'Campground', 'RV park',
  'Training center', 'Event planner', 'Event management company', 'Party planner',
  'Sports complex', 'Sports activity location', 'Sports school', 'Martial arts school',
  'Christian church', 'Church of the Nazarene', 'Religious institution', 'Religious destination',
  'Mechanic', 'Warehouse', 'Housing complex', 'Consultant', 'Professional services',
  'Home and construction', 'Automobile storage facility', 'Education center',
  'Fire station', 'Radio broadcaster', 'Scout hall', 'Auditorium', 'Art gallery',
  'Horse riding field', 'Outdoor activity organiser', 'Festival', 'Tourist attraction',
  'Playground', 'Park', 'Memorial park', 'Historical landmark', 'Rodeo', 'Veterinary care',
  'Adventure sports center',
]);

// Check if a club is actually a motorcycle club (not a bar, school, etc.)
export function isMotorcycleClub(club: Club): boolean {
  if (lookupDestinations.has(club.slug) || isUnconfirmedResult(club)) return false;
  if (clubAliases.some(alias => alias.aliasSlug === club.slug)) return false;
  if (club.editorial?.listingStatus === 'excluded') return false;
  const category = club.main_category?.trim() || '';

  // If category is empty, include it (benefit of the doubt)
  if (!category) return true;

  // Check if the category is in the excluded list
  return !EXCLUDED_CATEGORIES.has(category);
}

// Get only valid motorcycle clubs
export function getMotorcycleClubs(): Club[] {
  return clubs.filter(isMotorcycleClub);
}

// ---------------------------------------------------------------------------
// Diagnostic detail scores remain separate from editorial publication. A
// profile also needs approved, source-attributed prose before promotion.
// ---------------------------------------------------------------------------

const AMA_TEMPLATE = /is an AMA-chartered motorcycle organization/i;

export function isTemplateDescription(description?: string): boolean {
  return AMA_TEMPLATE.test(description || '');
}

export function hasOriginalDescription(club: Club): boolean {
  const d = (club.description || '').trim();
  return d.length >= 60 && !isTemplateDescription(d);
}

export function hasStreetAddress(club: Club): boolean {
  return Boolean(club.address) && club.address.split(',').length > 2;
}

export function clubContentScore(club: Club): number {
  let score = 0;
  const d = (club.description || '').trim();
  if (hasOriginalDescription(club)) score += 2;
  else if (d && !isTemplateDescription(d)) score += 1;
  if (club.website) score += 1;
  if (club.phone) score += 1;
  if (hasStreetAddress(club)) score += 1;
  return score;
}

export const MIN_CLUB_SCORE_FOR_INDEX = 3;

export function hasSourceBackedDescription(club: Club): boolean {
  const review = club.editorial;
  const approved = review?.changes.description;
  return review?.listingStatus === 'confirmed-club'
    && Boolean(approved?.trim())
    && approved === club.description
    && review.evidence.some(source => source.fields.includes('description') && canOfferLink(source.url));
}

// A row taken from a national organization's own chapter list (see
// lib/chapter-orgs.ts). Each repeats one organization blurb with a new city, so
// it never gets an indexed page. Its organization's hub page lists it instead.
export function isChapterListing(club: Club): boolean {
  return chapterOrgForId(club.place_id) !== undefined;
}

// Listable: shown as a card on listing pages and linked internally.
export function isListableClub(club: Club): boolean {
  // Retire the full listing if its only direct contact has been withheld.
  // Keep the evidence and the correction entry for a future recheck.
  const contact = club.editorial?.changes.discovery?.contactUrl;
  const fallback = club.editorial?.changes.website;
  if (contact && !canOfferLink(contact) && !(fallback && canOfferLink(fallback)) && !club.editorial?.changes.phone) return false;
  return isMotorcycleClub(club) && !isChapterListing(club)
    && hasSourceBackedDescription(club) && clubContentScore(club) >= MIN_CLUB_SCORE_FOR_INDEX;
}

// Indexable club pages are exactly the listable ones.
export const isIndexableClub = isListableClub;

// Thin: a real club without enough reviewed public detail for promotion.
// Chapter listings are left out: a hub page covers them, so state and city
// pages do not repeat them as unlinked text.
export function isThinClub(club: Club): boolean {
  return isMotorcycleClub(club) && !isListableClub(club) && !isChapterListing(club);
}

// Where a club URL leads. Only a source-reviewed profile has a page of its
// own. A basic entry or a national chapter row would be a thin page that
// repeats one line of a lookup or organization hub, so its URL redirects
// to that anchored lookup or chapter entry.
export type ClubRoute =
  | { kind: 'profile' }
  | { kind: 'unavailable' }
  | { kind: 'redirect'; href: string }
  | { kind: 'not-found' };

export function clubRoute(club: Club): ClubRoute {
  // The new national roster anchors have never had a standalone URL.
  if (club.place_id.startsWith('cvma_roster_')) return { kind: 'not-found' };
  if (club.editorial?.listingStatus === 'excluded') return { kind: 'unavailable' };
  const directory = lookupDestinations.get(club.slug);
  if (directory) return { kind: 'redirect', href: directory };
  if (isIndexableClub(club)) return { kind: 'profile' };
  const org = chapterOrgForId(club.place_id);
  if (org && isMotorcycleClub(club)) return { kind: 'redirect', href: `/chapters/${org.slug}#${club.slug}` };
  if (isThinClub(club)) return { kind: 'redirect', href: basicLookup(club.State, club.slug) };
  // Bars, dealers, venues, and other non-club rows are listed nowhere.
  return { kind: 'not-found' };
}

export function getIndexableClubs(): Club[] {
  return clubs.filter(isIndexableClub);
}

export function getAllClubs(): Club[] {
  return clubs;
}

// Preserve original roster anchors, but show one result for a chapter
// supported by both its national directory and a reviewed local profile.
export function chapterProfile(chapter: Club): Club | undefined {
  if (chapter.slug === 'women-on-wheels-twin-rose-lady-riders-lancaster-pa') {
    const profile = getClubBySlug('twin-rose-lady-riders-mount-joy-pa');
    if (profile && isListableClub(profile) && profile.State === chapter.State && profile.citySlug === chapter.citySlug
      && profile.editorial?.evidence.some(source => source.url === 'https://womenonwheels.org/chapters/')) return profile;
  }
  const cvma = cvmaListing(chapter);
  if (!cvma) return;
  const local: Record<string, string> = {
    '15-1': 'combat-veterans-motorcycle-associationr-nc-chapter-15-1-fayetteville-nc',
    '20-13': 'combat-veterans-motorcycle-association-port-orange-fl',
    '25-8': 'combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga',
  };
  const target = local[cvma.number];
  const profile = target && getClubBySlug(target);
  if (profile && isListableClub(profile) && profile.State === chapter.State
    && profile.citySlug === chapter.citySlug && profile.name.match(/\b\d+-\d+\b/)?.[0] === cvma.number) return profile;
}

export function getChapterListings(orgSlug: string): Club[] {
  const org = CHAPTER_ORGS.find((o) => o.slug === orgSlug);
  if (!org) return [];
  return clubs
    .filter((club) => club.place_id.startsWith(org.idPrefix) && isMotorcycleClub(club))
    .sort((a, b) =>
      `${a.stateName}|${a.City}|${a.name}`.localeCompare(`${b.stateName}|${b.City}|${b.name}`));
}

export function getClubBySlug(slug: string): Club | undefined {
  const canonical = resolveClubSlug(slug, clubAliases);
  return clubs.find(club => club.slug === canonical);
}

export function getClubsByState(stateCode: string): Club[] {
  return clubs.filter(club => club.State === stateCode.toLowerCase());
}

export function getClubsByCity(stateCode: string, citySlug: string): Club[] {
  return clubs.filter(
    club => club.State === stateCode.toLowerCase() && club.citySlug === citySlug
  );
}

export function getAllStates(): State[] {
  return states;
}

export function getStateByCode(code: string): State | undefined {
  return states.find(state => state.code === code.toLowerCase());
}

export function getAllCities(): City[] {
  return cities;
}

// A state hub needs multiple reviewed profiles to offer a useful comparison.
// Sparse hubs stay reachable but leave the sitemap and promoted state grids.
export const MIN_STATE_CLUBS_FOR_INDEX = 2;

export function isIndexableState(state: State): boolean {
  return getListableClubsByState(state.code).length >= MIN_STATE_CLUBS_FOR_INDEX;
}

export function getIndexableStates(): State[] {
  return states.filter(isIndexableState);
}

export function getCitiesByState(stateCode: string): City[] {
  return cities.filter(city => city.state === stateCode.toLowerCase());
}

export function getCityBySlug(stateCode: string, citySlug: string): City | undefined {
  return cities.find(
    city => city.state === stateCode.toLowerCase() && city.slug === citySlug
  );
}

// Number of listable clubs in a city (the cards the city page renders).
export function getCityClubCount(city: City): number {
  return getClubsByCity(city.state, city.slug).filter(isListableClub).length;
}

export function getListableClubsByState(stateCode: string): Club[] {
  return getClubsByState(stateCode).filter(isListableClub);
}

// Old state and lookup bookmarks retain fragments even after a review or
// consolidation. Resolve aliases here to avoid re-entering a cached redirect.
export function getProfileFragments(stateCode: string): [string, string][] {
  const targets = new Set(getListableClubsByState(stateCode).map(club => club.slug));
  const fragments: [string, string][] = Array.from(targets, slug => [slug, slug]);
  for (const { aliasSlug, canonicalSlug } of clubAliases) {
    if (targets.has(canonicalSlug)) fragments.push([aliasSlug, canonicalSlug]);
  }
  return fragments;
}

// A cached 308 for the bare profile URL may point back to the old fragment.
// Keep the recovery URL distinct, and never redirect a basic lookup to itself.
export function getLegacyEntryTargets(stateCode: string, page: 'state' | 'lookup'): [string, string][] {
  const targets: [string, string][] = getProfileFragments(stateCode)
    .map(([slug, canonical]) => [slug, `/clubs/${canonical}?from=lookup`]);
  for (const { aliasSlug, canonicalSlug } of clubAliases) {
    const former = clubs.find(club => club.slug === aliasSlug);
    if (former?.State === stateCode && !targets.some(([slug]) => slug === aliasSlug)) {
      targets.push([aliasSlug, `/clubs/${canonicalSlug}?from=lookup`]);
    }
  }
  for (const club of clubs) {
    const directory = lookupDestinations.get(club.slug);
    if (directory && (club.State === stateCode || club.editorial?.expectedState === stateCode)) {
      targets.push([club.slug, directory]);
    }
    const local = page === 'state' && club.State === stateCode;
    const moved = club.editorial?.expectedState === stateCode && club.State !== stateCode;
    if (moved && isListableClub(club)) targets.push([club.slug, `/clubs/${club.slug}?from=lookup`]);
    if ((local || moved) && isThinClub(club)) targets.push([club.slug, basicLookup(club.State, club.slug)]);
  }
  return targets;
}

export function getThinClubsByState(stateCode: string): Club[] {
  return getClubsByState(stateCode).filter(isThinClub);
}

export function getListableClubsByCity(stateCode: string, citySlug: string): Club[] {
  return getClubsByCity(stateCode, citySlug).filter(isListableClub);
}

export function getThinClubsByCity(stateCode: string, citySlug: string): Club[] {
  return getClubsByCity(stateCode, citySlug).filter(isThinClub);
}

export function isIndexableCity(city: City): boolean {
  // Washington and the District of Columbia describe the same local directory.
  if (city.state === 'dc' && city.slug === 'washington') return false;
  return getCityClubCount(city) >= MIN_CITY_CLUBS_FOR_INDEX;
}

// A city page with fewer reviewed profiles repeats part of its state page.
export type CityRoute = { kind: 'page' } | { kind: 'redirect'; href: string };

export function cityRoute(city: City): CityRoute {
  return isIndexableCity(city) ? { kind: 'page' } : { kind: 'redirect', href: `/state/${city.state}` };
}

export function getIndexableCities(): City[] {
  return cities.filter(isIndexableCity);
}

export function getPopularCities(limit: number = 12): City[] {
  return [...cities]
    .map((city) => ({ ...city, clubCount: getCityClubCount(city) }))
    .sort((a, b) => b.clubCount - a.clubCount)
    .slice(0, limit);
}

// Same-city profiles first, then other reviewed profiles in the state. The
// state fill starts after this club's own position, so profiles in one state
// do not all link to the same few neighbors.
export function getRelatedClubs(club: Club, limit: number = 6): Club[] {
  const inState = getListableClubsByState(club.State);
  const others = inState.filter(c => c.slug !== club.slug);
  const sameCity = others.filter(c => c.citySlug === club.citySlug);
  const position = inState.findIndex(c => c.slug === club.slug);
  const rotated = [...inState.slice(position + 1), ...inState.slice(0, Math.max(position, 0))];
  const elsewhere = rotated.filter(c => c.slug !== club.slug && c.citySlug !== club.citySlug);
  return [...sameCity, ...elsewhere].slice(0, limit);
}

export function searchClubs(query: string, stateCode?: string): Club[] {
  const q = query.toLowerCase();
  const city = cityKey(q);
  const chapterNumber = q.match(/^(?:(?:cvma|combat veterans motorcycle association) )?(?:chapter )?(\d+-\d+)$/)?.[1];
  const association = /^(?:cvma|combat veterans motorcycle association)(?: chapters?)?$/.test(q);
  const state = (stateCode || '').toLowerCase();
  return clubs
    .filter(isMotorcycleClub) // Only search actual motorcycle clubs
    .filter(club => !state || club.State === state)
    .filter(club =>
      chapterNumber ? cvmaListing(club)?.number === chapterNumber :
      (association && club.place_id.startsWith('cvma_')) ||
      matchesName(club.name, q) || duplicateNames.get(club.slug)?.some(name => matchesName(name, q)) ||
      lookupCity(club).toLowerCase().includes(q) || cityKey(lookupCity(club)) === city ||
      club.stateName.toLowerCase().includes(q) ||
      club.editorial?.changes.location?.address?.toLowerCase().includes(q)
    );
}

// A stable selection for the home page. The data has no "added" date, so this
// is not a recency list and must not be labelled as one. It takes listable
// clubs from the end of the file in reverse order.
export function getExploreClubs(limit: number = 8): Club[] {
  return [...clubs].filter(isListableClub).reverse().slice(0, limit);
}

// Filter clubs to only those with images
export function filterClubsWithImages(clubsList: Club[], clubsWithImagesPlaceIds: Set<string>): Club[] {
  return clubsList.filter(club => clubsWithImagesPlaceIds.has(club.place_id));
}

// ---------------------------------------------------------------------------
// Aggregates used for on-page copy. Every number shown to visitors comes from
// the data file, never from a hardcoded string.
// ---------------------------------------------------------------------------

export interface SiteStats {
  clubCount: number;
  stateCount: number;
  cityCount: number;
  veteranClubCount: number;
  womensClubCount: number;
}

export function getSiteStats(): SiteStats {
  const list = getMotorcycleClubs();
  const cityKeys = new Set(list.filter(c => lookupCity(c)).map((c) => `${c.State}/${c.citySlug}`));
  return {
    clubCount: list.length,
    stateCount: new Set(list.map((c) => c.State)).size,
    cityCount: cityKeys.size,
    veteranClubCount: list.filter((c) => /veteran|combat/i.test(c.main_category || '')).length,
    womensClubCount: list.filter((c) => /women/i.test(c.main_category || '')).length,
  };
}

export type ClubGroup =
  | 'Veteran clubs'
  | "Women's clubs"
  | 'Off-road and dual-sport'
  | 'Sport and racing'
  | 'Touring and brand clubs'
  | 'Charity, recovery, and ministry'
  | 'Rider rights groups'
  | 'Traditional MCs and riding clubs';

export function classifyClub(club: Club): ClubGroup {
  const cat = (club.main_category || '').toLowerCase();
  const name = club.name.toLowerCase();
  if (/veteran|combat|law enforcement/.test(cat) || /veteran|cvma|leatherneck|legion rider/.test(name)) return 'Veteran clubs';
  if (/women/.test(cat) || /women|ladies/.test(name)) return "Women's clubs";
  if (/off-road|enduro|trail|dirt/.test(cat) || /enduro|trail rider|dirt/.test(name)) return 'Off-road and dual-sport';
  if (/sport|racing/.test(cat)) return 'Sport and racing';
  if (/touring|bmw|harley owners|gold ?wing|indian|motoring/.test(cat) || /hog|h\.o\.g|gold ?wing|bmw|imrg/.test(name)) return 'Touring and brand clubs';
  if (/charity|recovery|ministry|sober|christian/.test(cat) || /ministry|sober|christian|faith/.test(name)) return 'Charity, recovery, and ministry';
  if (/rights|abate|association \/ organization/.test(cat) || /abate|motorcycle rights/.test(name)) return 'Rider rights groups';
  return 'Traditional MCs and riding clubs';
}

export interface StateSummary {
  clubCount: number;
  cityCount: number;
  topCities: { name: string; slug: string; state: string; clubCount: number }[];
  groups: { group: ClubGroup; count: number }[];
  withWebsite: number;
  withPhone: number;
}

export function getStateSummary(stateCode: string): StateSummary {
  // Chapter-list rows are on their organization's hub, not on the state page.
  const list = getClubsByState(stateCode).filter(isMotorcycleClub).filter((club) => !isChapterListing(club));
  const byCity = new Map<string, { name: string; slug: string; state: string; clubCount: number }>();
  for (const club of list) {
    if (!lookupCity(club)) continue;
    const key = club.citySlug;
    const entry = byCity.get(key) || { name: club.City, slug: club.citySlug, state: club.State, clubCount: 0 };
    entry.clubCount += 1;
    byCity.set(key, entry);
  }
  const groupCounts = new Map<ClubGroup, number>();
  for (const club of list) {
    const g = classifyClub(club);
    groupCounts.set(g, (groupCounts.get(g) || 0) + 1);
  }
  return {
    clubCount: list.length,
    cityCount: byCity.size,
    topCities: [...byCity.values()].sort((a, b) => b.clubCount - a.clubCount).slice(0, 5),
    groups: [...groupCounts.entries()].map(([group, count]) => ({ group, count })).sort((a, b) => b.count - a.count),
    withWebsite: list.filter((c) => c.website).length,
    withPhone: list.filter((c) => c.phone).length,
  };
}

// Evaluate the full detail gate only after all data helpers are initialized.
for (const alias of clubAliases) {
  const target = getClubBySlug(alias.canonicalSlug);
  if (!target || !isIndexableClub(target)) throw new Error(`Alias target is not publishable: ${alias.canonicalSlug}`);
}
