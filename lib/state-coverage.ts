import { getAllStates, getListableClubsByState, isIndexableState } from './data';
import { toPublicComparisonRow } from './market-projection';
import { matchesVisit, VISIT_OPTIONS } from './market-discovery';
import { RIDING_ACTIVITIES } from './types';

// Only aggregate counts and public destinations cross into the interactive map.
export function coverageByState() {
  return getAllStates().map(state => {
    const { code, name } = state;
    const clubs = getListableClubsByState(code);
    const facts = clubs.map(club => toPublicComparisonRow(club)?.facts);
    const counts: Record<string, number> = { all: clubs.length };
    for (const topic of VISIT_OPTIONS) {
      counts['guest=' + topic] = facts.filter(row => matchesVisit(row, topic)).length;
    }
    for (const activity of RIDING_ACTIVITIES) {
      counts['activity=' + activity] = facts.filter(row => row?.activities?.includes(activity)).length;
    }
    const href = isIndexableState(state) ? '/state/' + code :
      clubs.length === 1 ? '#coverage-' + code : undefined;
    return { code, name, counts, href };
  });
}
