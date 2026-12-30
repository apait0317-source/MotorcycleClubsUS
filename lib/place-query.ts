import { cityKey } from './public-clubs';
import { getAllStates, getIndexableClubs, getMotorcycleClubs } from './data';
import { chapterPlacesFor, isOrganizationQuery, lookupCity } from './directory-lookups';
import { getVerifiedChapterOrgs } from './verified-chapters';

// Split before matching names so a comma and a state never become part of
// the city substring. Without a comma, require a known city/state pair:
// a club name can also end in a word like "IN" or "ME".
const states = getAllStates();
const stateNames = new Map(states.flatMap(state =>
  [[state.code, state], [state.name.toLowerCase(), state]] as const));
const profileNames = new Set(getIndexableClubs().map(club => club.State + '/' + club.name.toLowerCase()));
const cityKeys = new Set([
  ...getMotorcycleClubs().filter(club => lookupCity(club)).map(club => club.State + '/' + cityKey(lookupCity(club))),
  ...getVerifiedChapterOrgs().flatMap(org => org.chapters.map(chapter => chapter.state + '/' + cityKey(chapter.city))),
]);

export function placeQuery(
  input: string, selected: string,
  areaMatch: (place: string, state: string) => boolean = () => false,
): { query: string; code: string; conflict?: string; nearby?: boolean; browse?: 'map' | 'list' } {
  const raw = input.trim().replace(/\s+/g, ' ');
  // A request for nearby groups needs a place from the rider, never an
  // inferred location. Keep literal club names such as Atlanta Motorcycle Club.
  if (/^(?:(?:(?:motorcycle|mc) )?clubs? |mcs? )?near me$/i.test(raw)) {
    return { query: '', code: selected, nearby: !selected };
  }
  const nearbyName = raw.replace(/ near me$/i, '');
  if (nearbyName !== raw) {
    const place = splitPlace(nearbyName, selected, areaMatch);
    return { ...place, nearby: !place.code };
  }
  if (/^(?:list of )?(?:us |u\.s\. )?(?:motorcycle|mc) clubs(?: map| by state| in (?:the )?(?:us|usa|united states))?$/i.test(raw)) {
    return { query: '', code: selected, browse: / map$/i.test(raw) ? 'map' : 'list' };
  }
  const mapPlace = raw.match(/^(.+) (?:motorcycle|mc) clubs map$/i)?.[1]
    ?? raw.match(/^(?:motorcycle|mc) clubs map (?:in )?(.+)$/i)?.[1]
    ?? raw.match(/^(?:motorcycle|mc) clubs (?:in|near) (.+) map$/i)?.[1];
  if (mapPlace) return { ...splitPlace(mapPlace, selected, areaMatch), browse: 'map' };
  const statePhrase = raw.replace(/ (?:motorcycle|mc) clubs$/i, '');
  // Allow “Chicago IL motorcycle clubs” without trimming an actual club name.
  if (raw !== statePhrase) {
    const place = splitPlace(statePhrase, selected, areaMatch);
    if ('conflict' in place || (place.code && (place.code !== selected || place.query !== statePhrase))
      || states.some(state => cityKeys.has(state.code + '/' + cityKey(statePhrase)))) {
      return place;
    }
  }
  const term = raw.replace(/^(?:list of )?(?:motorcycle|mc) clubs (?:in|near) /i, '');
  return splitPlace(term, selected, areaMatch);
}

function splitPlace(term: string, selected: string, areaMatch: (place: string, state: string) => boolean) {
  const lower = term.toLowerCase();
  // Reserve an unqualified “New York” for the state. The city has a
  // separate chapter label and club records filed under its boroughs.
  const chosen = states.find(state => state.code === selected);
  function location(state: (typeof states)[number], city: string) {
    if (chosen && chosen.code !== state.code) {
      return { query: term, code: selected, conflict: `The search specifies ${state.name}, but the filter selects ${chosen.name}. Choose the location in your search or clear the filters.` };
    }
    if (state.code === 'ny' && /^(?:nyc|new york)$/i.test(city)) city = 'New York City';
    return { query: city, code: selected || state.code };
  }
  if (/^(?:washington,?\s+)?d\.\s*c\.?$/i.test(term)) return location(stateNames.get('dc')!, '');
  if (/^(nyc|new york city)$/i.test(term)) return location(stateNames.get('ny')!, 'New York City');
  const knownPlace = (place: string, state: string) => (state === 'ny' && (place === 'new york' || place === 'nyc')) || cityKeys.has(state + '/' + cityKey(place))
    || (place.length >= 3 && areaMatch(place, state));
  const whole = stateNames.get(lower);
  if (whole && chosen && whole.code !== chosen.code && knownPlace(lower, chosen.code)) {
    return { query: term, code: selected };
  }
  if (whole) return location(whole, '');
  const comma = term.lastIndexOf(',');
  if (comma > 0) {
    const suffix = stateNames.get(lower.slice(comma + 1).trim());
    if (suffix) return location(suffix, term.slice(0, comma).trim());
  }
  // Club names may themselves contain commas. Require an exact local name
  // or a supported roster pairing before stripping an unpunctuated suffix.
  for (const [name, state] of stateNames) {
    if (!lower.endsWith(' ' + name)) continue;
    const local = term.slice(0, -name.length - 1);
    if (profileNames.has(state.code + '/' + local.toLowerCase())
      || chapterPlacesFor(local).some(place => place.state === state.code)) return location(state, local);
  }
  if (comma <= 0) {
    const beforeChapter = term.replace(/ chapters?$/i, '');
    for (const [name, state] of stateNames) {
      if (lower.startsWith(name + ' ') && isOrganizationQuery(term.slice(name.length + 1))) {
        return location(state, term.slice(name.length + 1));
      }
      if (beforeChapter !== term && beforeChapter.toLowerCase().endsWith(' ' + name)) {
        const org = beforeChapter.slice(0, -name.length - 1);
        if (isOrganizationQuery(org)) return location(state, org);
      }
      if (!lower.endsWith(' ' + name)) continue;
      const city = term.slice(0, -name.length - 1);
      const org = city.replace(/ in$/i, '');
      if (isOrganizationQuery(org) || /^(?:(?:cvma|combat veterans motorcycle association) )?(?:chapter )?\d+-\d+$/i.test(org)) {
        return location(state, org);
      }
      if (knownPlace(city.toLowerCase(), state.code)) return location(state, city);
    }
  }
  return { query: term, code: selected };
}
